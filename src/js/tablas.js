// TABLAS: servicios y fichas. La franja entra por el lado del cursor y la foto lo sigue con inercia.
HS.modulo('[data-tabla]', () => {
    const { $, $$, fino, calma, crear, ir, arriba } = HS, filas = $$('[data-tabla] [data-foto]');
    if (fino) {
        const flota = crear('flota', '<div class="flota__caja"></div><div class="marcas"><i></i><i></i><i></i><i></i></div>'), caja = flota.firstChild; flota.setAttribute('aria-hidden', 'true'); document.body.append(flota);
        const op = { duration: calma ? 0 : .55, ease: 'power3' }, x = gsap.quickTo(flota, 'x', op), y = gsap.quickTo(flota, 'y', op); let fuera = true;
        const foto = src => { if (caja.lastChild?.getAttribute?.('src') === src) return; const i = new Image(); i.src = src; i.alt = ''; caja.append(i); const entra = () => { i.offsetWidth; i.classList.add('ver'); }; i.decode().then(entra, entra); setTimeout(() => { while (caja.children.length > 3) caja.firstChild.remove(); }, 450); };
        filas.forEach(f => {
            f.addEventListener('pointerenter', e => { const r = f.getBoundingClientRect(); f.style.setProperty('--desde', e.clientY < r.top + r.height / 2 ? '0%' : '100%'); if (fuera) { gsap.set(flota, { x: e.clientX + 40, y: e.clientY }); fuera = false; } foto(f.dataset.foto); flota.classList.add('ver'); });
            f.addEventListener('pointerleave', e => { const r = f.getBoundingClientRect(); f.style.setProperty('--desde', e.clientY < r.top + r.height / 2 ? '0%' : '100%'); });
            f.addEventListener('pointermove', e => { const w = flota.offsetWidth / 2; x(Math.min(innerWidth - w - 24, e.clientX + 40)); y(e.clientY); }, { passive: true });
        });
        $$('[data-tabla]').forEach(t => t.addEventListener('pointerleave', () => { flota.classList.remove('ver'); fuera = true; }));
        addEventListener('scroll', () => { if (!fuera && !$('[data-tabla] [data-foto]:hover')) { flota.classList.remove('ver'); fuera = true; } }, { passive: true });
    }
    else $$('[data-tabla] li').forEach((li, n) => {
        const a = $('a', li), mas = crear('tabla__mas', `<div><img src="${a.dataset.foto}" alt="" loading="lazy" width="800" height="500"><a href="${a.getAttribute('href')}"${a.target ? ' target="_blank" rel="noopener noreferrer"' : ''}>${/^https/.test(a.href) && a.target ? 'Abrir' : 'Ver'} ${$('span', a).textContent.replace('La página que ya tenés', 'el arreglo de páginas').replace('Tours y cabinas', 'los precios')} <svg aria-hidden="true"><use href="#flecha"/></svg></a></div>`);
        mas.style.cssText = a.style.cssText; li.append(mas); a.setAttribute('role', 'button'); const abre = v => { li.classList.toggle('abierta', v); a.setAttribute('aria-expanded', v); }; abre(n === 3);
        a.addEventListener('click', e => { e.preventDefault(); const v = !li.classList.contains('abierta'); $$('.abierta', li.parentElement).forEach(o => { o.classList.remove('abierta'); $('a', o).setAttribute('aria-expanded', false); }); abre(v); });
    });
    // Fichas de /proyectos/: abren y cierran desde donde estén; con teclado, al instante.
    const abrir = (d, v, ya) => {
        const mas = $('.fila__mas', d), alto = d.open ? mas.offsetHeight : 0; d.anim?.cancel(); d.abierta = v; if (v) d.open = true; $('summary', d).setAttribute('aria-expanded', v);
        if (ya || calma) { d.open = v; return; }
        d.anim = mas.animate([{ height: `${alto}px` }, { height: v ? `${mas.scrollHeight}px` : '0px' }], { duration: v ? 460 : 300, easing: 'cubic-bezier(.32,.72,0,1)' }); d.anim.onfinish = () => { d.open = d.abierta; };
    };
    const fichas = $$('.fila details'); fichas.forEach(d => { d.abierta = d.open; $('summary', d).addEventListener('click', e => { e.preventDefault(); abrir(d, !d.abierta, e.detail === 0); }); });
    const destino = () => { const d = location.hash && $(`.fila${CSS.escape ? '#' + CSS.escape(decodeURIComponent(location.hash.slice(1))) : location.hash} details`); if (d) { abrir(d, true, true); requestAnimationFrame(() => ir(arriba(d.parentElement) - 90, true)); } };
    if (fichas.length) { destino(); addEventListener('hashchange', destino); }
});
// Tiras de piezas: con ratón se arrastran; al soltar siguen con su impulso.
HS.$$('.tira').forEach(t => {
    if (!HS.fino) return; let x = 0, de = 0, v = 0, id = null, u = 0, inercia;
    t.addEventListener('pointerdown', e => { if (e.button) return; inercia?.kill(); id = e.pointerId; x = u = e.clientX; de = t.scrollLeft; v = 0; t.setPointerCapture(id); t.classList.add('agarrada'); });
    t.addEventListener('pointermove', e => { if (e.pointerId !== id) return; t.scrollLeft = de + x - e.clientX; v = v * .6 + (u - e.clientX) * .4; u = e.clientX; });
    const suelta = e => { if (e.pointerId !== id) return; id = null; t.classList.remove('agarrada'); if (!HS.calma && Math.abs(v) > 1) inercia = gsap.to(t, { scrollLeft: `+=${v * 16}`, duration: .9, ease: 'power3.out' }); };
    t.addEventListener('pointerup', suelta); t.addEventListener('pointercancel', suelta);
});
