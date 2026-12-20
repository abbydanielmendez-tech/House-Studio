// PIEZAS: la lista cambia la foto; la lupa la muestra al doble.
HS.modulo('.piezas__grid', caja => {
    const { $, $$, fino, calma, limitar } = HS, foto = $('.piezas__foto', caja), lupa = $('.lupa', caja), base = $('img', foto), filas = $$('.piezas__lista a', caja), fotos = new Map([[filas[0].dataset.foto, base]]); let img = base;
    const poner = a => { const src = a.dataset.foto; let i = fotos.get(src); if (!i) { i = new Image(); i.alt = ''; i.src = src; foto.insertBefore(i, $('.marcas', foto)); fotos.set(src, i); } filas.forEach(f => f.classList.toggle('ver', f === a)); if (i === img) return; const antes = img; img = i; const entra = () => { if (img !== i) return; $$('img', foto).forEach(o => { o.classList.toggle('ver', o === i); }); }; i.complete ? (i.offsetWidth, entra()) : i.decode().then(entra, () => { img = antes; }); };
    filas.forEach(a => { if (fino) a.addEventListener('pointerenter', () => poner(a)); a.addEventListener('focus', () => poner(a)); });
    if (!fino) return;
    // La lupa copia el encuadre de la foto (cover) y lo agranda alrededor del puntero.
    const AUMENTO = 2.1, s = { x: 0, y: 0 }; let r = null, mueve;
    const pinta = () => { const L = lupa.offsetWidth, k = Math.max(r.width / img.naturalWidth, r.height / img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k, x = limitar(s.x, 0, r.width), y = limitar(s.y, 0, r.height), ox = (w - r.width) / 2, oy = (h - r.height) / 2; const url = `url("${img.currentSrc || img.src}")`; if (lupa.style.backgroundImage !== url) lupa.style.backgroundImage = url; lupa.style.backgroundSize = `${w * AUMENTO}px ${h * AUMENTO}px`; lupa.style.backgroundPosition = `${L / 2 - (x + ox) * AUMENTO}px ${L / 2 - (y + oy) * AUMENTO}px`; lupa.style.transform = `translate(${x - L / 2}px,${y - L / 2}px)`; };
    foto.addEventListener('pointerenter', e => { r = foto.getBoundingClientRect(); s.x = e.clientX - r.left; s.y = e.clientY - r.top; pinta(); lupa.classList.add('ver'); });
    foto.addEventListener('pointermove', e => { r = foto.getBoundingClientRect(); mueve?.kill(); mueve = gsap.to(s, { x: e.clientX - r.left, y: e.clientY - r.top, duration: calma ? 0 : .22, ease: 'power2', onUpdate: pinta }); });
    foto.addEventListener('pointerleave', () => lupa.classList.remove('ver'));
});
