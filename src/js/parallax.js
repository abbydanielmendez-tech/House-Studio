/* HOUSE-STUDIO · PARALLAX POR CAPAS
   Un solo motor mueve todas las capas del sitio. Se configura desde el HTML, sin tocar este archivo:

     <section data-parallax-scene>            una escena: mide su recorrido por la pantalla
       <div data-parallax="back"></div>       una capa: su profundidad está en DEPTHS (abajo)
       <div data-parallax="front" data-parallax-y="-40" data-parallax-cursor="10" data-parallax-tilt="2"></div>
     </section>

     data-parallax-scene="top"   la escena empieza en reposo arriba de la página (el hero)
     data-parallax-y             recorrido vertical en px, en lugar del de su profundidad
                                 (positivo = se queda atrás, lejos · negativo = se adelanta, cerca)
     data-parallax-small         recorrido vertical en pantallas de hasta 900 px, donde las columnas se apilan
                                 (evita que una capa se monte sobre la de al lado; 0 = quieta)
     data-parallax-cursor        px que se mueve de un borde al otro de la pantalla siguiendo el cursor (0 = no reacciona)
     data-parallax-tilt          grados de inclinación con el cursor (necesita `perspective` en el contenedor)

   Escribe las propiedades CSS `translate` y `rotate`, que se SUMAN al `transform` de anime.js y de los hovers.
   No pongas una capa en un elemento que ya use `translate` (.scroll-reveal, botones con imán): usá un hijo.

   Rendimiento: las posiciones se miden una vez (no en cada scroll), solo trabajan las escenas cercanas a la
   pantalla (IntersectionObserver) y el bucle de requestAnimationFrame se detiene cuando todo llegó a su lugar.
   "Reducir movimiento" del sistema apaga el parallax siempre, aunque el portafolio fije data-motion="on". */
(() => {
    'use strict';
    /* Profundidades, de lejos a cerca. y = recorrido con el scroll · cursor = respuesta al mouse (px) */
    const DEPTHS = {
        back:  { y: 380, cursor: 44 },   // 1. fondos: casi quietos
        deep:  { y: 220, cursor: 70 },   // 2. luz y decoración
        mid:   { y: 110, cursor: 80 },   // 3. imágenes y composiciones
        near:  { y: -130, cursor: 90 },   // 4. primer plano
        front: { y: -300, cursor: 110 },   // 5. capa interactiva: la más cercana
    };
    const FOLLOW_SCROLL = 8, FOLLOW_CURSOR = 4.5;   // rapidez del seguimiento (más alto = más pegado)
    const PHONE = .7, TABLET = .85;                  // cuánta profundidad se conserva en cada pantalla

    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const phone = matchMedia('(max-width: 700px)');
    const tablet = matchMedia('(max-width: 1100px)');
    const stacked = matchMedia('(max-width: 900px)');
    const mouse = matchMedia('(hover: hover) and (pointer: fine)');
    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
    const number = (value, fallback) => (value === undefined || value === '' || Number.isNaN(Number(value)) ? fallback : Number(value));

    let scenes = [], live = null;   // live: AbortController de los listeners mientras el sistema está encendido
    let observer = null, resizer = null, raf = 0, measureRaf = 0, previous = 0;
    let viewport = 1, amount = 1, small = false, cursorOn = false;
    let mx = 0, my = 0, tx = 0, ty = 0;   // cursor suavizado y destino, de -0.5 a 0.5

    // Posición en la página sin transformaciones: las animaciones de entrada no alteran la medida.
    function pageTop(element) {
        let top = 0;
        for (let node = element; node; node = node.offsetParent) top += node.offsetTop;
        return top;
    }
    function measure() {
        measureRaf = 0;
        viewport = innerHeight || 1;
        amount = phone.matches ? PHONE : tablet.matches ? TABLET : 1;
        small = stacked.matches;
        cursorOn = mouse.matches && !phone.matches;
        if (!cursorOn) tx = ty = 0;
        scenes.forEach(scene => { scene.top = pageTop(scene.el); scene.height = scene.el.offsetHeight || 1; });
        kick();
    }
    const queueMeasure = () => { if (!measureRaf) measureRaf = requestAnimationFrame(measure); };

    // Recorrido de la escena: -1 entra por abajo · 0 centrada (reposo) · 1 sale por arriba.
    function progress(scene) {
        if (scene.fromTop) return clamp((scrollY - scene.top) / scene.height, 0, 1);
        return clamp((scrollY + viewport / 2 - scene.top - scene.height / 2) / ((viewport + scene.height) / 2), -1, 1);
    }
    function paint(scene) {
        for (const layer of scene.layers) {
            const x = cursorOn || mx ? -mx * layer.cursor * amount : 0;
            const y = scene.p * (small ? layer.small : layer.y) * amount - my * layer.cursor * .7 * amount;
            const key = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
            if (key === layer.key) continue;
            layer.key = key; layer.el.style.translate = key;
            if (layer.tilt) {   // eje perpendicular al cursor: la pieza "mira" hacia el mouse
                const angle = Math.hypot(mx, my) * Math.SQRT2 * layer.tilt * amount;
                layer.el.style.rotate = angle < .02 ? 'none' : `${(-my).toFixed(3)} ${mx.toFixed(3)} 0 ${angle.toFixed(2)}deg`;
            }
        }
    }
    function frame(now) {
        raf = 0;
        const dt = Math.min(.05, (now - previous) / 1000 || .016); previous = now;
        const follow = 1 - Math.exp(-dt * FOLLOW_SCROLL), drift = 1 - Math.exp(-dt * FOLLOW_CURSOR);
        mx += (tx - mx) * drift; my += (ty - my) * drift;
        let moving = Math.abs(tx - mx) + Math.abs(ty - my) > .0006;
        if (!moving) { mx = tx; my = ty; }
        for (const scene of scenes) {
            if (!scene.active) continue;
            const target = progress(scene);
            scene.p += (target - scene.p) * follow;
            if (Math.abs(target - scene.p) > .0006) moving = true; else scene.p = target;
            paint(scene);
        }
        if (moving) raf = requestAnimationFrame(frame);
    }
    function kick() {
        if (raf || !live || !scenes.some(scene => scene.active)) return;
        previous = performance.now(); raf = requestAnimationFrame(frame);
    }

    function collect() {
        return [...document.querySelectorAll('[data-parallax-scene]')].map(el => ({
            el, fromTop: el.dataset.parallaxScene === 'top', top: 0, height: 1, p: 0, active: false,
            layers: [...el.querySelectorAll('[data-parallax]')]
                .filter(layer => layer.closest('[data-parallax-scene]') === el)
                .map(layer => {
                    const depth = DEPTHS[layer.dataset.parallax] || DEPTHS.mid;
                    const y = number(layer.dataset.parallaxY, depth.y);
                    return { el: layer, key: '', y, small: number(layer.dataset.parallaxSmall, y), cursor: number(layer.dataset.parallaxCursor, depth.cursor), tilt: number(layer.dataset.parallaxTilt, 0) };
                }),
        })).filter(scene => scene.layers.length);
    }
    function start() {
        if (live || reduce.matches || !('IntersectionObserver' in window)) return;
        scenes = collect();
        if (!scenes.length) return;
        live = new AbortController();
        const passive = { passive: true, signal: live.signal };
        measure();
        observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                const scene = scenes.find(item => item.el === entry.target);
                if (!scene) return;
                if (entry.isIntersecting && !scene.active) scene.p = progress(scene);   // todavía fuera de la vista: toma su lugar sin animar
                scene.active = entry.isIntersecting;
                scene.el.classList.toggle('is-parallax-live', scene.active);           // will-change solo mientras hace falta
            });
            kick();
        }, { rootMargin: '12% 0px' });
        scenes.forEach(scene => observer.observe(scene.el));
        addEventListener('scroll', kick, passive);
        addEventListener('resize', queueMeasure, passive);
        addEventListener('pointermove', event => {
            if (!cursorOn || event.pointerType !== 'mouse' || event.target.closest?.('dialog')) return;
            tx = event.clientX / innerWidth - .5; ty = event.clientY / viewport - .5; kick();
        }, passive);
        document.documentElement.addEventListener('pointerleave', () => { tx = ty = 0; kick(); }, passive);
        // El alto de la página cambia al cargar imágenes, filtrar proyectos o abrir una pestaña de marca.
        if ('ResizeObserver' in window) { resizer = new ResizeObserver(queueMeasure); resizer.observe(document.body); }
    }
    // Apaga todo: quita listeners, observadores y los estilos escritos. Las capas vuelven a su lugar.
    function destroy() {
        if (!live) return;
        live.abort(); live = null;
        observer?.disconnect(); resizer?.disconnect(); observer = resizer = null;
        cancelAnimationFrame(raf); cancelAnimationFrame(measureRaf); raf = measureRaf = 0;
        mx = my = tx = ty = 0;
        scenes.forEach(scene => {
            scene.el.classList.remove('is-parallax-live');
            scene.layers.forEach(layer => { layer.el.style.translate = ''; layer.el.style.rotate = ''; });
        });
        scenes = [];
    }
    const refresh = () => { destroy(); start(); };   // por si se agregan escenas o capas nuevas
    reduce.addEventListener?.('change', refresh);
    window.HSParallax = { refresh, destroy, depths: DEPTHS };
    start();
})();
