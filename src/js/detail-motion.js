/* HOUSE-STUDIO · MOVIMIENTO DE LA FICHA
   La portada que tocás ES la imagen de la ficha: al abrir viaja desde el carrusel hasta su lugar en la ventana y al
   cerrar vuelve a su tarjeta. Así se entiende de dónde salió y adónde fue.

   · El estado cambia en el clic: la ventana ya está abierta (o cerrada) desde el primer momento y esto solo lo muestra.
   · Se puede interrumpir: cerrar a mitad de camino hace que la imagen dé la vuelta desde donde esté.
   · La imagen viajera es una copia en un popover (queda por encima de la ventana) y solo anima transform y clip-path.
   · Sin viaje —teclado, "reducir movimiento", portada fuera de pantalla o navegador sin popover— la ventana aparece con
     su transición normal (layers/_editorial.scss).

   Uso (lo llama script.js): HSDetail.open(portada, mostrar) · HSDetail.close(portada, ocultar) · HSDetail.swap(cambiar) */
(() => {
    'use strict';
    const dialog = document.querySelector('#detail-dialog'), content = document.querySelector('#dialog-content');
    if (!dialog || !content) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const able = typeof dialog.animate === 'function';
    const moves = () => able && !reduce.matches && !window.HSPhysics.byKeyboard();
    const EASE = 'cubic-bezier(.32, .72, 0, 1)', EASE_OUT = 'cubic-bezier(.23, 1, .32, 1)';
    const OPEN = 440, CLOSE = 340;
    let flight = null;   // { el, img, figure, cover, height, anims }

    // La copia se prepara al pasar el cursor o al apoyar el dedo: cuando llega el clic ya está decodificada y el primer
    // fotograma no se traba.
    let warm = null;
    function prepare(cover) {
        const src = cover?.querySelector('img')?.currentSrc;
        if (!src || warm?.src === src) return;
        warm = new Image(); warm.alt = ''; warm.src = src; warm.decode?.().catch(() => {});
    }
    ['pointerover', 'pointerdown'].forEach(type => document.addEventListener(type, event => prepare(event.target.closest?.('.project-cover')), { passive: true }));

    const seen = (rect, top = 0, bottom = innerHeight) => {
        const visible = Math.min(rect.bottom, bottom) - Math.max(rect.top, top);
        return rect.width > 0 && visible > rect.height * .35 && rect.right > 0 && rect.left < innerWidth;
    };
    // Los dos extremos del viaje, medidos desde el lugar de la imagen en la ficha.
    function poses(card) {
        const { place, height } = flight, scale = card.width / place.width;
        return {
            card: { transform: `translate(${card.left - place.left}px, ${card.top - place.top}px) scale(${scale})`, clipPath: `inset(0px 0px ${Math.max(0, height - card.height / scale)}px 0px round ${6 / scale}px)` },
            sheet: { transform: 'translate(0px, 0px) scale(1)', clipPath: `inset(0px 0px ${height - place.height}px 0px round 6px)` },
        };
    }
    function take(cover, figure) {
        const place = figure.getBoundingClientRect(), card = cover.getBoundingClientRect();
        const picture = cover.querySelector('img');
        if (!picture || !place.width) return false;
        const el = document.createElement('div');
        el.className = 'detail-flight'; el.setAttribute('aria-hidden', 'true'); el.popover = 'manual';
        const height = Math.max(place.height, place.width * card.height / card.width);
        Object.assign(el.style, { left: `${place.left}px`, top: `${place.top}px`, width: `${place.width}px`, height: `${height}px` });
        prepare(cover);
        const img = warm || picture.cloneNode(); warm = null;
        el.append(img); document.body.append(el); el.showPopover();
        flight = { el, img, figure, cover, place, height, anims: [] };
        figure.style.visibility = 'hidden'; cover.style.opacity = '0';
        return true;
    }
    function fly(to) {
        const ends = poses(flight.cover.getBoundingClientRect()), fresh = !flight.anims.length;
        const now = getComputedStyle(flight.el), nowImg = getComputedStyle(flight.img);
        const start = fresh ? ends[to === 'sheet' ? 'card' : 'sheet'] : { transform: now.transform, clipPath: now.clipPath };
        const zoom = { card: { transform: 'scale(1.1)' }, sheet: { transform: 'scale(1)' } };   // la portada lleva un 10 % de margen (parallax)
        const startImg = fresh ? zoom[to === 'sheet' ? 'card' : 'sheet'] : { transform: nowImg.transform };
        const timing = { duration: to === 'sheet' ? OPEN : CLOSE, easing: EASE, fill: 'both' };
        const old = flight.anims;
        flight.anims = [flight.el.animate([start, ends[to]], timing), flight.img.animate([startImg, zoom[to]], timing)];
        old.forEach(anim => anim.cancel());
        flight.anims[0].onfinish = land;
    }
    function land() {
        if (!flight) return;
        const { el, figure, cover, anims } = flight; flight = null;
        figure.style.visibility = ''; cover.style.opacity = '';
        anims.forEach(anim => anim.cancel()); el.remove();
    }

    function open(cover, show) {
        const returning = flight && flight.cover === cover && moves();   // se volvió a tocar la misma tarjeta mientras regresaba
        if (flight && !returning) land();
        const travels = Boolean(returning || (cover && moves() && 'popover' in HTMLElement.prototype && seen(cover.getBoundingClientRect())));
        dialog.toggleAttribute('data-flight', travels);
        show();
        const figure = content.querySelector('.cs-figure');
        if (!travels || !figure) { land(); return; }
        if (returning) {
            const was = getComputedStyle(flight.el), pose = { transform: was.transform, clipPath: was.clipPath };
            flight.figure.style.visibility = ''; flight.figure = figure; figure.style.visibility = 'hidden';
            flight.el.hidePopover(); flight.el.showPopover();   // la ventana recién abierta no debe taparla
            flight.anims.forEach(anim => anim.cancel());
            flight.anims = [flight.el.animate([pose, pose], { duration: 1, fill: 'both' }), flight.img.animate([{}, {}], 1)];
            fly('sheet');
        } else if (take(cover, figure)) fly('sheet');
    }
    function close(cover, hide) {
        const figure = content.querySelector('.cs-figure');
        let travels = moves();
        if (travels && !flight) {
            const pane = dialog.getBoundingClientRect();
            travels = Boolean(cover && figure && 'popover' in HTMLElement.prototype && seen(cover.getBoundingClientRect())
                && seen(figure.getBoundingClientRect(), pane.top, pane.bottom) && take(cover, figure));
        }
        if (!travels) land();
        dialog.toggleAttribute('data-flight', travels);
        hide();
        if (travels) fly('card');
    }

    /* "Siguiente proyecto": avanzar lleva el contenido hacia la izquierda. El anterior sale en una copia y el nuevo ya
       está puesto y se puede usar mientras entra. */
    let ghost = null, entering = null;
    function swap(change) {
        land();
        ghost?.remove(); ghost = null;
        if (!moves()) { change(); return; }
        const now = getComputedStyle(content), pose = { opacity: now.opacity, transform: now.transform };
        const copy = content.cloneNode(true), offset = dialog.scrollTop;
        copy.removeAttribute('id'); copy.classList.add('detail-copy'); copy.style.marginTop = `${-offset}px`;
        ghost = document.createElement('div'); ghost.className = 'detail-ghost'; ghost.inert = true; ghost.setAttribute('aria-hidden', 'true');
        ghost.style.height = `${dialog.clientHeight}px`; ghost.append(copy);
        entering?.cancel();
        change();
        dialog.append(ghost);
        const leaving = ghost;
        leaving.animate([pose, { opacity: 0, transform: 'translateX(-36px)' }], { duration: 180, easing: EASE_OUT, fill: 'both' }).onfinish = () => { leaving.remove(); if (ghost === leaving) ghost = null; };
        entering = content.animate([{ opacity: 0, transform: 'translateX(36px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: EASE_OUT });
    }

    // Escape y el gesto "atrás" cierran sin pasar por close(): no queda nada a medias.
    dialog.addEventListener('cancel', () => { land(); ghost?.remove(); ghost = null; dialog.removeAttribute('data-flight'); });
    window.HSDetail = { open, close, swap };
})();
