/* HOUSE-STUDIO · CARRUSEL DE PROYECTOS
   Adaptación a JavaScript puro del "Swipe Carousel" (React + Framer Motion):
     · se arrastra con mouse o dedo: mientras se arrastra, el carril sigue al puntero exactamente (1:1)
     · al soltar sigue con la velocidad de la mano: un gesto corto y rápido alcanza para pasar, y uno fuerte pasa varios
     · en el primero y el último opone resistencia en vez de frenar en seco, y se puede atrapar mientras se mueve
     · movimiento con resorte (js/motion.js): rebota apenas cuando se lanza con la mano y nada cuando se usa un botón
     · el proyecto activo se agranda (0.95) y los vecinos se achican (0.85), según lo lejos que estén del centro
     · puntos de navegación, flechas, teclado (← → Inicio Fin) y avance automático cada 10 s
     · degradados en los bordes
   Las tarjetas las genera script.js (renderProjects) dentro de #projects; este módulo se
   reconstruye solo cuando cambian (filtros). El avance automático se pausa con el mouse encima,
   con el foco dentro, fuera de pantalla, con la pestaña oculta y mientras se arrastra. */
(() => {
    'use strict';
    const track = document.querySelector('#projects');
    const wrap = track?.closest('.projects-carousel');
    const controls = document.querySelector('#projects-controls');
    if (!track || !wrap || !controls) return;

    const root = document.documentElement;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const calm = () => reduce.matches && root.dataset.motion !== 'on';   // el portafolio fija data-motion="on"
    const { Spring, byKeyboard } = window.HSPhysics;
    const AUTO_DELAY = 10000;
    const FLICK = 110;          // px/s a partir de los que soltar cuenta como un lanzamiento, sin importar la distancia
    const PULL = .25;           // sin velocidad, parte del recorrido que hay que arrastrar para pasar
    const MOMENTUM = .16;       // segundos de inercia con los que se calcula hasta dónde llega
    const MOST = 3;             // proyectos que puede pasar un solo lanzamiento
    const TIME = .42, TIME_AUTO = .8, TIME_THROW = .5, THROW_BOUNCE = .16;
    const SCALE_ACTIVE = .95, SCALE_IDLE = .85, FADE_IDLE = .5;

    let slides = [], covers = [], nears = [], dots = [], idx = 0, width = 1, slideWidth = 1, gap = 24;
    const x = new Spring(0, TIME);
    let raf = 0, previous = 0, dragging = false, caught = false, suppressClick = false, hovering = false, focusing = false;
    let visible = true, autoTimer = 0;

    // Controles: flechas + puntos + región de estado para lectores de pantalla.
    const arrow = (direction, label) => {
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'carousel-arrow'; button.dataset.dir = direction; button.setAttribute('aria-label', label);
        button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${direction < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`;
        return button;
    };
    const prevButton = arrow(-1, 'Proyecto anterior'), nextButton = arrow(1, 'Proyecto siguiente');
    const dotsBox = document.createElement('div'); dotsBox.className = 'carousel-dots';
    const status = document.createElement('p'); status.className = 'sr-only'; status.setAttribute('aria-live', 'polite');
    // Enlace "Siguiente: …": dice qué viene sin depender de los puntos (el número "01 / 11" va en la ficha del proyecto).
    const upNext = document.createElement('button'); upNext.type = 'button'; upNext.className = 'carousel-next';
    controls.append(prevButton, dotsBox, nextButton, status);
    controls.after(upNext);
    upNext.addEventListener('click', () => goTo(idx + 1, true));

    const targetX = index => (width - slideWidth) / 2 - index * (slideWidth + gap);
    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

    function layout() {
        width = wrap.clientWidth || 1;
        slideWidth = Math.min(1040, width * (width < 700 ? .86 : .72));
        gap = width < 700 ? 14 : 28;
        wrap.style.setProperty('--slide-w', `${slideWidth.toFixed(1)}px`);
        wrap.style.setProperty('--slide-gap', `${gap}px`);
        x.snap(targetX(idx));
        paint();
    }
    const PEEK = 4.8;   // % del ancho de la captura
    function paint() {
        track.style.transform = `translate3d(${x.v.toFixed(2)}px, 0, 0)`;
        const step = slideWidth + gap;
        slides.forEach((slide, i) => {
            const d = clamp((x.v + i * step + slideWidth / 2 - width / 2) / step, -1, 1);
            // Tamaño y opacidad salen de la misma posición que el carril: con la mano o solos, siempre van juntos.
            const near = (1 - Math.abs(d)).toFixed(4);
            if (nears[i] === near) return;
            nears[i] = near;
            slide.style.transform = `scale(${(SCALE_IDLE + (SCALE_ACTIVE - SCALE_IDLE) * near).toFixed(4)})`;
            slide.style.opacity = (FADE_IDLE + (1 - FADE_IDLE) * near).toFixed(3);
            // Parallax dentro del marco: la captura se mueve más lento que su tarjeta, como vista por una ventana.
            // El margen lo da `scale` en components/_parallax.scss; PEEK no debe pasar de la mitad de ese margen.
            const img = covers[i];
            if (!img) return;
            const shift = reduce.matches ? '' : `${(-d * PEEK).toFixed(2)}% 0`;
            if (img.style.translate !== shift) img.style.translate = shift;
        });
    }
    function frame(time) {
        raf = 0;
        const dt = Math.min(.05, (time - previous) / 1000 || .016); previous = time;
        let moving = false;
        if (!dragging && !caught) { x.step(dt); if (!x.settled(.05)) moving = true; else x.snap(x.t); }
        paint();
        if (moving) raf = requestAnimationFrame(frame);   // se detiene solo cuando todo se asentó
    }
    const kick = () => { if (!raf) { previous = performance.now(); raf = requestAnimationFrame(frame); } };

    // Solo el proyecto activo es alcanzable con Tab y leído por lectores de pantalla.
    function markActive() {
        slides.forEach((slide, i) => {
            const active = i === idx;
            slide.classList.toggle('is-active', active);
            slide.setAttribute('aria-hidden', String(!active));
            slide.querySelectorAll('a, button').forEach(element => {
                if (active) element.removeAttribute('tabindex'); else element.setAttribute('tabindex', '-1');
            });
        });
        dots.forEach((dot, i) => { if (i === idx) dot.setAttribute('aria-current', 'true'); else dot.removeAttribute('aria-current'); });
        prevButton.disabled = idx === 0; nextButton.disabled = idx === slides.length - 1;
        const following = slides[idx + 1];
        upNext.hidden = !following;
        if (following) upNext.innerHTML = `Siguiente: <strong>${following.dataset.title || ''}</strong> →`;
        // El color propio del proyecto tiñe muy suavemente el fondo del carrusel (layers/_editorial).
        wrap.style.setProperty('--project-color', slides[idx]?.dataset.color || 'transparent');
    }
    function goTo(index, byUser = false, thrown = false) {
        if (!slides.length) return;
        idx = clamp(index, 0, slides.length - 1);
        x.tune(thrown ? TIME_THROW : byUser ? TIME : TIME_AUTO, thrown ? THROW_BOUNCE : 0);   // el rebote es de la mano: un botón no empuja nada
        if (byUser && byKeyboard()) x.snap(targetX(idx)); else x.t = targetX(idx);
        markActive();
        if (byUser) {
            const title = slides[idx].querySelector('h3')?.textContent || '';
            status.textContent = `Proyecto ${idx + 1} de ${slides.length}: ${title}`;
            scheduleAuto();
        }
        kick();
    }

    // Se reconstruye cuando script.js vuelve a dibujar las tarjetas (filtros).
    function rebuild() {
        slides = [...track.querySelectorAll(':scope > .project')];
        covers = slides.map(slide => slide.querySelector('.project-cover > img'));
        nears = [];
        slides.forEach((slide, i) => {
            slide.setAttribute('role', 'group'); slide.setAttribute('aria-roledescription', 'diapositiva');
            slide.setAttribute('aria-label', `${i + 1} de ${slides.length}`);
            slide.querySelectorAll('img').forEach(img => { img.draggable = false; });
        });
        dotsBox.replaceChildren(...slides.map((slide, i) => {
            const dot = document.createElement('button');
            dot.type = 'button'; dot.className = 'carousel-dot';
            dot.setAttribute('aria-label', `Ir al proyecto ${i + 1}: ${slide.querySelector('h3')?.textContent || ''}`);
            dot.addEventListener('click', () => goTo(i, true));
            return dot;
        }));
        dots = [...dotsBox.children];
        idx = 0; width = wrap.clientWidth || 1;
        layout(); markActive(); scheduleAuto();
    }
    new MutationObserver(rebuild).observe(track, { childList: true });

    /* Arrastre (mouse y toque). El navegador sigue encargándose del scroll vertical (touch-action: pan-y). */
    let drag = null;
    // Goma: pasado el borde, cuanto más se tira menos avanza.
    const resist = over => (1 - 1 / (over * .55 / width + 1)) * width;
    function stretch(value) {
        const first = targetX(0), last = targetX(slides.length - 1);
        return value > first ? first + resist(value - first) : value < last ? last - resist(last - value) : value;
    }
    // Velocidad de la mano en los últimos 100 ms (px/s). Si se detuvo antes de soltar, es cero.
    function speed(now) {
        const recent = drag.trail.filter(point => now - point.t < 100);
        if (recent.length < 2) return 0;
        const a = recent[0], b = recent[recent.length - 1];
        return b.t > a.t ? clamp((b.x - a.x) / (b.t - a.t) * 1000, -5000, 5000) : 0;
    }
    track.addEventListener('pointerdown', event => {
        if (event.button !== 0 || !slides.length || drag) return;   // un segundo dedo no cuenta
        drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false, base: 0, trail: [] };
        caught = !x.settled(1); if (caught) x.vel = 0;   // si venía moviéndose, se queda en la mano
    });
    track.addEventListener('pointermove', event => {
        if (!drag || event.pointerId !== drag.id) return;
        const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
        if (!drag.moved) {
            if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return;
            drag.moved = true; dragging = true; drag.base = x.v - dx;   // arranca donde está: sin el brinco del umbral
            track.classList.add('is-dragging'); track.setPointerCapture?.(event.pointerId);
        }
        drag.trail.push({ t: event.timeStamp, x: event.clientX }); if (drag.trail.length > 24) drag.trail.shift();
        x.v = stretch(drag.base + dx); x.vel = 0; kick();
    });
    function endDrag(event, allowSwitch) {
        if (!drag || event.pointerId !== drag.id) return;
        const moved = drag.moved, velocity = moved && allowSwitch ? speed(event.timeStamp) : 0;
        drag = null; caught = false;
        if (!moved) { kick(); return; }   // solo se tocó: si venía moviéndose, termina su camino
        dragging = false; track.classList.remove('is-dragging'); track.releasePointerCapture?.(event.pointerId);
        suppressClick = true; setTimeout(() => { suppressClick = false; }, 0);   // el clic que sigue al arrastre no cuenta
        const step = slideWidth + gap, pulled = x.v - targetX(idx), fast = Math.abs(velocity) > FLICK;
        const back = fast && Math.sign(velocity) !== Math.sign(pulled);   // se arrepintió: lo devolvió antes de soltar
        let jump = back ? 0 : Math.round(-(pulled + velocity * MOMENTUM) / step);
        if (!jump && !back && (fast || Math.abs(pulled) > step * PULL)) jump = -Math.sign(pulled);
        x.vel = velocity;
        goTo(idx + (allowSwitch ? clamp(jump, -MOST, MOST) : 0), true, true);
    }
    track.addEventListener('pointerup', event => endDrag(event, true));
    track.addEventListener('pointercancel', event => endDrag(event, false));

    // Clic: tras arrastrar se ignora; sobre un proyecto vecino, lo lleva al centro en vez de abrirlo.
    track.addEventListener('click', event => {
        if (suppressClick) { event.preventDefault(); event.stopPropagation(); return; }
        const slide = event.target.closest('.project');
        const index = slides.indexOf(slide);
        if (index >= 0 && index !== idx) { event.preventDefault(); event.stopPropagation(); goTo(index, true); }
    }, true);

    prevButton.addEventListener('click', () => goTo(idx - 1, true));
    nextButton.addEventListener('click', () => goTo(idx + 1, true));
    wrap.addEventListener('keydown', event => {
        const keys = { ArrowLeft: idx - 1, ArrowRight: idx + 1, Home: 0, End: slides.length - 1 };
        if (!(event.key in keys) || event.target.closest('input, textarea, select')) return;
        event.preventDefault(); goTo(keys[event.key], true);
    });

    /* Avance automático cada 10 s con pausas razonables. */
    function scheduleAuto() {
        clearTimeout(autoTimer);
        if (calm() || slides.length < 2) return;
        autoTimer = setTimeout(() => {
            if (!drag && !hovering && !focusing && visible && !document.hidden && !document.querySelector('dialog[open]')) goTo(idx === slides.length - 1 ? 0 : idx + 1);
            scheduleAuto();
        }, AUTO_DELAY);
    }
    wrap.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') hovering = true; });
    wrap.addEventListener('pointerleave', () => { hovering = false; scheduleAuto(); });
    wrap.addEventListener('focusin', () => { focusing = true; });
    wrap.addEventListener('focusout', () => { focusing = false; scheduleAuto(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }).observe(wrap);
    if ('ResizeObserver' in window) new ResizeObserver(layout).observe(wrap);
    addEventListener('resize', layout, { passive: true });

    /* Cursor del carrusel: un aro sigue al mouse con un leve retraso (interpolación por fotograma) e indica
       "ARRASTRA" o, sobre la portada activa, "VER PROYECTO". Se oculta sobre enlaces y botones (ahí manda la
       acción del elemento), con movimiento reducido y en pantallas táctiles. Estilos en layers/_editorial. */
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
        const cursor = document.createElement('div');
        cursor.className = 'drag-cursor'; cursor.setAttribute('aria-hidden', 'true');
        cursor.innerHTML = '<span class="dc-drag">ARRASTRA</span><span class="dc-view">VER<br>PROYECTO</span>';
        document.body.append(cursor);
        let tx = 0, ty = 0, cx = 0, cy = 0, cursorRaf = 0, active = false;
        const FOLLOW = 15;   // rapidez (más alto = más pegado al mouse); igual en pantallas de 60 y de 120 Hz
        let last = 0;
        const follow = now => {
            const part = 1 - Math.exp(-Math.min(.05, (now - last) / 1000 || .016) * FOLLOW); last = now;
            cx += (tx - cx) * part; cy += (ty - cy) * part;
            cursor.style.translate = `${cx.toFixed(1)}px ${cy.toFixed(1)}px`;
            cursorRaf = (active || Math.abs(tx - cx) + Math.abs(ty - cy) > .3) ? requestAnimationFrame(follow) : 0;
        };
        track.addEventListener('pointermove', event => {
            if (event.pointerType !== 'mouse') return;
            tx = event.clientX; ty = event.clientY;
            if (!active) { cx = tx; cy = ty; }   // al entrar aparece donde está el mouse, sin viajar desde otro lado
            const overAction = event.target.closest('a, button:not(.project-cover)');
            active = !overAction && !calm();
            cursor.classList.toggle('is-on', active);
            cursor.classList.toggle('is-view', !!event.target.closest('.project.is-active .project-cover'));
            if (!cursorRaf) { last = performance.now(); cursorRaf = requestAnimationFrame(follow); }
        });
        track.addEventListener('pointerleave', () => { active = false; cursor.classList.remove('is-on', 'is-down', 'is-view'); });
        track.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
        addEventListener('pointerup', () => cursor.classList.remove('is-down'));
    }

    // La ficha pasa de proyecto con la ventana abierta: el carrusel la acompaña por detrás, sin moverse a la vista.
    window.HSCarousel = {
        show(id) {
            const index = slides.findIndex(slide => slide.querySelector('.project-cover')?.dataset.project === id);
            if (index < 0) return;
            idx = index; x.snap(targetX(idx)); markActive(); paint(); scheduleAuto();
        },
    };
    rebuild();
})();
