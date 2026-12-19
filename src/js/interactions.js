/* HOUSE-STUDIO · INTERACCIONES
   Efecto imán en los botones principales e inclinación de la tarjeta del hero. Solo con mouse (no con toque) y
   respetando "reducir movimiento" salvo que el portafolio fije data-motion="on".
   Los dos siguen al cursor con un resorte (js/motion.js): llegan con un poco de inercia, como algo que pesa. */
(() => {
    'use strict';
    const root = document.documentElement;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const calm = () => reduce.matches && root.dataset.motion !== 'on';
    const { Spring } = window.HSPhysics;

    // Un par de resortes (x, y) que dibujan mientras se mueven y se duermen al llegar.
    function follow(paint, { duration = .45, bounce = .2, eps = .02 } = {}) {
        const x = new Spring(0, duration, bounce), y = new Spring(0, duration, bounce);
        let raf = 0, previous = 0;
        const frame = now => {
            const dt = Math.min(.05, (now - previous) / 1000 || .016); previous = now;
            x.step(dt); y.step(dt);
            const done = x.settled(eps) && y.settled(eps);
            if (done) { x.snap(x.t); y.snap(y.t); }
            paint(x.v, y.v);
            raf = done ? 0 : requestAnimationFrame(frame);
        };
        const to = (tx, ty) => { x.t = tx; y.t = ty; if (!raf) { previous = performance.now(); raf = requestAnimationFrame(frame); } };
        return { to, x, y };
    }

    /* Imán: el botón se acerca al cursor. Escribe `translate`, que se suma al `scale` de la pulsación. */
    document.querySelectorAll('.nav-contact, .hero-cta, .hero-cta-arrow, .theme-toggle').forEach(el => {
        const pull = follow((x, y) => { el.style.translate = x || y ? `${x.toFixed(2)}px ${y.toFixed(2)}px` : ''; });
        el.addEventListener('pointermove', event => {
            if (event.pointerType !== 'mouse' || calm()) return;
            const r = el.getBoundingClientRect();   // se descuenta lo que ya se movió: el centro es el de reposo
            const dx = (event.clientX - (r.left - pull.x.v + r.width / 2)) / r.width;
            const dy = (event.clientY - (r.top - pull.y.v + r.height / 2)) / r.height;
            pull.to(dx * 14, dy * 10);
        });
        el.addEventListener('pointerleave', () => pull.to(0, 0));
    });

    /* Tarjeta de proyectos del hero: se inclina hacia el cursor. */
    const card = document.querySelector('.hero-card'), inner = card?.querySelector('.hero-card__inner');
    if (inner) {
        const tilt = follow((x, y) => {
            inner.style.transform = x || y ? `perspective(600px) rotateX(${(-y).toFixed(2)}deg) rotateY(${x.toFixed(2)}deg)` : '';
        }, { duration: .6, bounce: .25 });
        card.addEventListener('pointermove', event => {
            if (event.pointerType !== 'mouse' || calm()) return;
            const r = card.getBoundingClientRect();
            tilt.to(((event.clientX - r.left) / r.width - .5) * 11, ((event.clientY - r.top) / r.height - .5) * 9);
        });
        card.addEventListener('pointerleave', () => tilt.to(0, 0));
    }
})();
