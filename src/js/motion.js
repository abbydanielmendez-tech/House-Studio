/* HOUSE-STUDIO · BASE DE MOVIMIENTO
   Dos piezas pequeñas que comparten el carrusel, los botones con imán, la ficha y el mono de puntos:

   · HSPhysics.Spring  un resorte que conserva su velocidad. Si cambia de destino a mitad de camino, sigue desde
                       donde está y a la velocidad que llevaba: por eso nada "salta" al interrumpirlo.
                       Se afina con dos números: duration (segundos que se siente) y bounce (0 = sin rebote).
   · <html data-input> dice con qué se usó la página por última vez: "pointer" o "keyboard". Lo que se abre o
                       cambia con el teclado es instantáneo (ver components/_press.scss): quien usa teclado va
                       rápido y la animación solo le estorba. */
(() => {
    'use strict';
    const root = document.documentElement;

    class Spring {
        constructor(value = 0, duration = .5, bounce = 0) { this.v = this.t = value; this.vel = 0; this.tune(duration, bounce); }
        tune(duration, bounce = 0) {
            const speed = 2 * Math.PI / duration;
            this.stiffness = speed * speed; this.damping = 2 * speed * (1 - bounce);
            return this;
        }
        // Subpasos pequeños: estable aunque un fotograma llegue tarde.
        step(dt) {
            const steps = Math.max(1, Math.ceil(dt / .004)), h = dt / steps;
            for (let i = 0; i < steps; i++) {
                this.vel += (this.stiffness * (this.t - this.v) - this.damping * this.vel) * h;
                this.v += this.vel * h;
            }
        }
        settled(eps) { return Math.abs(this.t - this.v) < eps && Math.abs(this.vel) < eps * 10; }
        snap(value) { this.v = this.t = value; this.vel = 0; }
    }

    const use = kind => { if (root.dataset.input !== kind) root.dataset.input = kind; };
    addEventListener('keydown', event => {
        if (!['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) use('keyboard');
    }, true);
    addEventListener('pointerdown', () => use('pointer'), true);

    window.HSPhysics = { Spring, byKeyboard: () => root.dataset.input === 'keyboard' };
})();
