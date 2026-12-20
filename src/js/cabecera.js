// CABECERA: arriba acompaña a la escena; después se esconde al bajar y vuelve al subir como píldora. Incluye el menú de celular.
HS.modulo('.cab', cab => {
    const { $, $$, fino, escena, arriba, lenis, calma } = HS, raiz = document.documentElement, viaje = $('.viaje');
    let limite = 0, zona = 'alto', reloj = 0, acumulado = 0;
    const oculta = v => cab.classList.toggle('fuera', v);
    const cambia = nueva => { zona = nueva; oculta(true); clearTimeout(reloj); reloj = setTimeout(() => { cab.classList.toggle('compacta', zona === 'bajo'); if (zona === 'alto') oculta(false); }, 200); };
    escena({
        medir: (w, h) => { limite = viaje ? arriba(viaje) + viaje.offsetHeight - h * .9 : 30; },
        pintar: (y, h, d) => {
            if ((y > limite) !== (zona === 'bajo')) return cambia(y > limite ? 'bajo' : 'alto');
            if (zona === 'alto' || !d) return;
            acumulado = Math.sign(d) === Math.sign(acumulado) ? acumulado + d : d;      // hace falta un gesto claro, no un temblor
            if (acumulado < -24) oculta(false); else if (acumulado > 12) oculta(true);
        },
    });
    cab.addEventListener('focusin', () => oculta(false));

    // El ojo del logo mira al cursor.
    const ojo = $('.ojo', cab);
    if (fino && !calma) { const x = gsap.quickTo(ojo, 'x', { duration: .35, ease: 'power3' }), y = gsap.quickTo(ojo, 'y', { duration: .35, ease: 'power3' }); addEventListener('pointermove', e => { const r = cab.getBoundingClientRect(), a = Math.atan2(e.clientY - r.top - 36, e.clientX - r.left - 60); x(Math.cos(a) * 2.6); y(Math.sin(a) * 3.8); }, { passive: true }); }

    // Menú de celular. El estado cambia al tocar; la animación solo lo muestra.
    const boton = $('.cab__menu', cab), menu = $('#menu'); let cierre = 0;
    const abrir = v => {
        clearTimeout(cierre); boton.setAttribute('aria-expanded', v); boton.setAttribute('aria-label', v ? 'Cerrar el menú' : 'Abrir el menú');
        $$('main, .pie').forEach(e => { e.inert = v; }); v ? lenis?.stop() : lenis?.start(); document.body.style.overflow = v ? 'hidden' : '';
        if (v) { menu.hidden = false; menu.offsetWidth; } else cierre = setTimeout(() => { menu.hidden = true; }, 220);
        raiz.classList.toggle('con-menu', v);
    };
    boton.addEventListener('click', () => abrir(boton.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', e => { if (e.target.closest('a')) abrir(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden && raiz.classList.contains('con-menu')) { abrir(false); boton.focus(); } });
    matchMedia('(min-width: 861px)').addEventListener('change', e => { if (e.matches) abrir(false); });
});
