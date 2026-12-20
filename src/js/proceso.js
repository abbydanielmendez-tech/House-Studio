// PROCESO: en cada cuadro se puede marcar un área; el cuadro siguiente se acerca a ella mientras se arrastra.
HS.modulo('.proceso', caja => {
    const { $, $$, fino, calma, limitar, alVer, crear } = HS;
    const INICIO = [[.24, .3, .56], [.16, .34, .56], [.2, .3, .52]], NOMBRE = ['Abby', 'Vos', 'Abby', 'Vos'], COLOR = ['--rojo', '--ambar', '--lila', '--azul'];
    const pasos = $$('.paso__marco', caja).map((marco, i) => {
        const img = $('img', marco), foto = crear('paso__foto'); marco.prepend(foto); foto.append(img);
        const p = { marco, img, foto, i, a: null };
        // El último cuadro ya no se recorta: solo queda el cursor, de visita.
        if (i === 3) { const f = crear('firma firma--suelta', `<svg aria-hidden="true"><use href="#mano"/></svg><span>${NOMBRE[3]}</span>`, 'b'); f.setAttribute('aria-hidden', 'true'); f.style.setProperty('--f', `var(${COLOR[3]})`); marco.append(f); if (!calma) HS.mientras(marco, s => { p.paseo ||= gsap.timeline({ repeat: -1, defaults: { duration: 1.6, ease: 'power2.inOut' } }).to(f, { x: 46, y: -38 }, '+=1.4').to(f, { x: -34, y: 22 }, '+=1.9').to(f, { x: 0, y: 0 }, '+=1.2'); s ? p.paseo.play() : p.paseo.pause(); }); return p; }
        p.area = crear('area', `<i></i><i></i><i></i><i></i><b class="firma"><svg aria-hidden="true"><use href="#mano"/></svg><span>${NOMBRE[i]}</span></b>`); p.area.setAttribute('aria-hidden', 'true'); p.area.style.setProperty('--f', `var(${COLOR[i]})`); marco.append(p.area); return p;
    });
    const dibuja = p => { const { x, y, w } = p.a, r = p.marco; Object.assign(p.area.style, { transform: `translate(${x * r.clientWidth}px,${y * r.clientHeight}px)`, width: `${w * 100}%`, height: `${w * 100}%` }); };
    const acerca = p => { const s = pasos[p.i + 1]; if (!s.copia) { s.copia = crear('paso__copia'); Object.assign(s.copia.style, { width: '100%', height: '100%' }); const c = p.img.cloneNode(); c.alt = ''; c.removeAttribute('loading'); if (c.dataset.grande) c.src = c.dataset.grande; s.copia.append(c); s.foto.append(s.copia); } const { x, y, w } = p.a; s.copia.style.transform = `scale(${1 / w}) translate(${-x * 100}%,${-y * 100}%)`; };
    const primeros = pasos.slice(0, 3); primeros.forEach((p, i) => { const [x, y, w] = INICIO[i]; p.a = { x, y, w }; });
    // Las marcas se dibujan solas una vez, en cadena: cada una explica de dónde sale el cuadro siguiente.
    if (!calma) { primeros.forEach(p => { p.fin = { ...p.a }; p.a.w = .02; p.area.style.opacity = 0; }); alVer(caja.querySelector('.pasos'), () => primeros.forEach((p, i) => { p.intro = gsap.to(p.a, { w: p.fin.w, duration: .9, delay: .25 + i * .32, ease: 'power3.inOut', onStart: () => { p.area.style.opacity = 1; }, onUpdate: () => dibuja(p) }); }), '0px 0px -30% 0px'); }
    const fila = $('.pasos', caja);
    HS.escena({ medir: () => { primeros.forEach(dibuja); fila.scrollWidth > fila.clientWidth + 2 ? fila.tabIndex = 0 : fila.removeAttribute('tabindex'); } });
    if (!fino) return;
    primeros.forEach(p => {
        let id = null, ox = 0, oy = 0, r; const m = p.marco; m.dataset.cursor = 'Arrastrá';
        m.addEventListener('pointerdown', e => { if (e.button || id !== null) return; e.preventDefault(); id = e.pointerId; m.setPointerCapture(id); r = m.getBoundingClientRect(); ox = (e.clientX - r.left) / r.width; oy = (e.clientY - r.top) / r.height; });
        m.addEventListener('pointermove', e => {
            if (e.pointerId !== id) return; const dx = (e.clientX - r.left) / r.width - ox, dy = (e.clientY - r.top) / r.height - oy; if (Math.hypot(dx, dy) < .015) return;
            p.intro?.kill(); p.area.style.opacity = 1; const tope = Math.min(dx < 0 ? ox : 1 - ox, dy < 0 ? oy : 1 - oy), w = limitar(Math.max(Math.abs(dx), Math.abs(dy)), Math.min(.12, tope), tope);
            p.a = { x: dx < 0 ? ox - w : ox, y: dy < 0 ? oy - w : oy, w }; $('.firma span', p.area).textContent = 'Vos'; dibuja(p); acerca(p);
        });
        const fin = e => { if (e.pointerId === id) id = null; }; m.addEventListener('pointerup', fin); m.addEventListener('pointercancel', fin);
    });
});
