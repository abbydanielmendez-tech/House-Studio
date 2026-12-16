/* HOUSE-STUDIO · INTERACCIONES
   Efecto imán en los botones principales. Solo actúa con mouse (no con toque) y respeta
   "reducir movimiento" salvo que el portafolio fije data-motion="on". */
(() => {
    'use strict';
    const root = document.documentElement;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const calm = () => reduce.matches && root.dataset.motion !== 'on';

    /* Efecto imán: el botón se desplaza hacia el cursor (propiedad CSS translate) */
    const MAGNETIC = '.nav-contact, .hero-cta, .hero-cta-arrow, .theme-toggle';
    document.querySelectorAll(MAGNETIC).forEach(el => {
        el.addEventListener('pointermove', event => {
            if (event.pointerType !== 'mouse' || calm()) return;
            const r = el.getBoundingClientRect();
            const dx = (event.clientX - (r.left + r.width / 2)) / r.width;
            const dy = (event.clientY - (r.top + r.height / 2)) / r.height;
            el.style.setProperty('--mx', `${(dx * 14).toFixed(1)}px`);
            el.style.setProperty('--my', `${(dy * 10).toFixed(1)}px`);
        });
        el.addEventListener('pointerleave', () => {
            el.style.removeProperty('--mx'); el.style.removeProperty('--my');
        });
    });
})();
