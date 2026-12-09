/* HOUSE-STUDIO · VISTAZO A LOS PROYECTOS (scroll con revelado)
   Adaptación a JavaScript puro del efecto "smooth scroll hero" (originalmente React + Framer Motion
   + Lenis). Entre el hero y el catálogo:
     · una imagen central fija (sticky) que se revela y hace zoom-out mientras bajás
     · cuatro capturas de proyectos que suben a distinta velocidad (parallax) y se desvanecen
   (La salida del hero con el scroll la calcula hero.js.)
   Las imágenes salen de STUDIO.projects (las mismas del catálogo). Los valores se suavizan con
   inercia (lerp) para dar la sensación de Lenis SIN secuestrar el scroll nativo. */
(() => {
    'use strict';
    const section = document.querySelector('#showcase');
    if (!section) return;
    const projects = (window.STUDIO?.projects || []).filter(project => project.image && /^(https?:\/\/|assets\/)/i.test(project.image));
    if (projects.length < 2) { section.hidden = true; return; }

    const center = section.querySelector('.showcase-center');
    const centerImg = center.querySelector('img');
    const itemsBox = section.querySelector('.showcase-items');
    const root = document.documentElement;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const calm = reduce.matches && root.dataset.motion !== 'on';   // el portafolio fija data-motion="on"
    const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

    // Imagen central + 4 capturas. start/end = recorrido vertical en px (como en el original).
    const [first, ...rest] = projects;
    centerImg.src = first.image; centerImg.alt = `Captura de ${first.title}`;
    const LAYOUT = [
        { cls: 'is-a', start: -200, end: 200 }, { cls: 'is-b', start: 200, end: -250 },
        { cls: 'is-c', start: -200, end: 200 }, { cls: 'is-d', start: 0, end: -500 },
    ];
    const items = rest.slice(0, LAYOUT.length).map((project, index) => {
        const link = document.createElement('a');
        link.className = `showcase-item ${LAYOUT[index].cls}`; link.href = '#proyectos';
        link.setAttribute('aria-label', `Ver proyectos: ${project.title}`);
        const img = document.createElement('img');
        img.src = project.image; img.alt = `Captura de ${project.title}`; img.loading = 'lazy'; img.decoding = 'async';
        const caption = document.createElement('span'); caption.textContent = project.title;
        link.append(img, caption); itemsBox.append(link);
        return { link, img, ...LAYOUT[index], v: 0 };
    });

    if (calm) { section.classList.add('is-static'); return; }   // sin animación: imágenes en su sitio

    // Estado suavizado: p = revelado, out = desvanecido final, title = texto central.
    const state = { p: 0, out: 0, title: 0 };
    let raf = 0, previous = 0, lastY = -1;

    // Medidas en coordenadas de documento: se calculan al cargar y al cambiar el tamaño, no en
    // cada fotograma (así el scroll no fuerza ningún cálculo de layout).
    let sectionTop = 0, sectionHeight = 0;
    function measure() {
        sectionTop = section.getBoundingClientRect().top + scrollY; sectionHeight = section.offsetHeight;
        items.forEach(item => { const rect = item.link.getBoundingClientRect(); item.top = rect.top + scrollY; item.height = rect.height; });
    }
    function targets() {
        const vh = innerHeight, top = sectionTop - scrollY;
        const range = Math.max(1, sectionHeight - vh);          // scroll mientras el escenario está fijo
        const p = clamp(-top / range);
        const goal = { p, out: clamp((-top - range) / (vh * .55)) };
        goal.title = clamp((p - .45) / .25) * (1 - goal.out);
        const k = innerWidth < 700 ? .55 : 1;                   // recorridos más cortos en móvil
        items.forEach(item => {
            const from = vh - item.start * k, to = -item.end * k - item.height;
            item.goal = clamp((from - (item.top - scrollY)) / (from - to));
        });
        return goal;
    }
    function frame(time) {
        raf = 0;
        const dt = Math.min(.1, (time - previous) / 1000 || .016); previous = time;
        const goal = targets(), ease = 1 - Math.exp(-dt * 9);
        let moving = scrollY !== lastY; lastY = scrollY;
        for (const key of Object.keys(state)) {
            const diff = goal[key] - state[key];
            if (Math.abs(diff) > .0007) { state[key] += diff * ease; moving = true; } else state[key] = goal[key];
        }
        const k = innerWidth < 700 ? .55 : 1;
        items.forEach(item => {
            const diff = item.goal - item.v;
            if (Math.abs(diff) > .0007) { item.v += diff * ease; moving = true; } else item.v = item.goal;
            const y = (item.start + (item.end - item.start) * item.v) * k;
            const fade = clamp((item.v - .75) / .25);
            item.img.style.transform = `translateY(${y.toFixed(1)}px) scale(${(1 - .15 * fade).toFixed(3)})`;
            item.img.style.opacity = (1 - fade).toFixed(3);
        });
        const p = state.p;
        center.style.clipPath = `inset(${(25 * (1 - p)).toFixed(2)}% round ${(18 * (1 - p)).toFixed(1)}px)`;
        center.style.opacity = (1 - state.out).toFixed(3);
        centerImg.style.transform = `scale(${(1.7 - .7 * p).toFixed(4)})`;
        section.style.setProperty('--title', state.title.toFixed(3));
        if (moving) raf = requestAnimationFrame(frame);   // se detiene solo cuando todo se asentó
    }
    const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
    addEventListener('scroll', wake, { passive: true });
    const remeasure = () => { measure(); wake(); };
    addEventListener('resize', remeasure, { passive: true });
    addEventListener('load', remeasure, { once: true });
    if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe(section);
    measure(); wake();
})();
