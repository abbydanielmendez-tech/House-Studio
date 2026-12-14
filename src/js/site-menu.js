/* HOUSE-STUDIO · MENÚ DESPLEGABLE DE LA CABECERA (estilo hamburguesa)
   Es la versión en JavaScript nativo del componente "StaggeredDropDown" (React + Motion). Este archivo solo decide el
   ESTADO (abierto / cerrado); todo el movimiento —el panel que se despliega, las opciones que entran una tras otra,
   los iconos que crecen y la hamburguesa que se vuelve X— son transiciones CSS (scss/components/_site-header.scss). Así el JS es mínimo y la animación corre en el compositor.

   Qué hace:
   · Botón "Menú" → alterna .is-open en .site-menu y aria-expanded en el botón.
   · Se cierra al: elegir un enlace, tocar fuera del menú, pulsar Escape (y devuelve el foco al botón) o al salir el foco
     del menú con el teclado.
   · Ajusta --n (cantidad de opciones) para que el cierre escalonado dure lo justo, aunque agregues o quites opciones.

   Accesibilidad: patrón de "disclosure" (botón + lista de enlaces). El panel cerrado queda visibility: hidden, así que
   sus enlaces no reciben foco ni los lee un lector de pantalla hasta que se abre. */
(() => {
    'use strict';
    const root = document.querySelector('[data-site-menu]');
    if (!root) return;
    const button = root.querySelector('.menu-button');
    const panel = root.querySelector('.menu-panel');
    if (!button || !panel) return;

    // El cierre escalonado depende de cuántas opciones hay.
    root.style.setProperty('--n', String(panel.querySelectorAll('.menu-item').length));

    const isOpen = () => root.classList.contains('is-open');
    function set(open) {
        root.classList.toggle('is-open', open);
        button.setAttribute('aria-expanded', String(open));
    }

    button.addEventListener('click', () => set(!isOpen()));
    // Elegir una opción: se cierra (el enlace navega o se desplaza a su sección por su cuenta).
    panel.addEventListener('click', event => { if (event.target.closest('a')) set(false); });
    // Tocar fuera del menú lo cierra.
    document.addEventListener('pointerdown', event => { if (isOpen() && !root.contains(event.target)) set(false); });
    // Escape cierra y devuelve el foco al botón.
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && isOpen()) { set(false); button.focus(); }
    });
    // Si el foco sale del menú (Tab hacia otro elemento), se cierra.
    root.addEventListener('focusout', event => {
        if (isOpen() && event.relatedTarget && !root.contains(event.relatedTarget)) set(false);
    });

    /* CABECERA FIJA (estilos en layers/_editorial.scss)
       · .is-solid: pasado el hero, la cabecera toma el fondo del tema para leerse sobre cualquier sección.
       · .is-hidden: al bajar se esconde para dar espacio al contenido; al subir (o con el menú abierto) vuelve.
       Un solo listener pasivo y un requestAnimationFrame por fotograma: no bloquea el scroll. */
    const header = root.closest('header.nav');
    const hero = document.querySelector('#inicio');
    if (header) {
        let lastY = scrollY, ticking = false;
        const update = () => {
            ticking = false;
            const y = scrollY, limit = (hero?.offsetHeight || 600) - 80;
            header.classList.toggle('is-solid', y > limit);
            const goingDown = y > lastY + 4, goingUp = y < lastY - 4;
            if (goingDown && y > limit + 120 && !isOpen()) header.classList.add('is-hidden');
            else if (goingUp || y <= limit) header.classList.remove('is-hidden');
            if (goingDown || goingUp) lastY = y;
        };
        addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
        update();
    }

    /* SECCIÓN ACTUAL: la opción del menú que lleva a la sección en pantalla queda marcada (aria-current). */
    const links = [...panel.querySelectorAll('a[href^="#"]')];
    const sections = links.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
    if ('IntersectionObserver' in window && sections.length) {
        const seen = new Map();
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => seen.set(entry.target, entry.isIntersecting));
            const current = sections.find(section => seen.get(section));
            links.forEach(link => {
                if (current && link.getAttribute('href') === `#${current.id}`) link.setAttribute('aria-current', 'true');
                else link.removeAttribute('aria-current');
            });
        }, { rootMargin: '-45% 0px -50% 0px' });   // cuenta la sección que cruza la mitad de la pantalla
        sections.forEach(section => observer.observe(section));
    }
})();
