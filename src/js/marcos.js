// MARCOS: la frase que se enciende, la foto que crece y el carrete.
HS.modulo('[data-palabras]', h => {
    const { $$, escena, arriba, limitar, calma } = HS; h.setAttribute('aria-label', h.textContent);
    h.innerHTML = h.textContent.trim().split(/\s+/).map(p => `<span aria-hidden="true">${p}</span>`).join(' ');
    const ps = $$('span', h), antes = []; let top = 0, alto = 0;
    if (calma) return ps.forEach(p => { p.style.opacity = 1; });
    escena({ medir: () => { top = arriba(h); alto = h.offsetHeight; }, pintar: (y, vh) => { const p = limitar((y + vh * .82 - top) / (alto + vh * .28)) * (ps.length + 3); ps.forEach((s, i) => { const o = .16 + .84 * limitar((p - i) / 3); if (antes[i] !== o) s.style.opacity = antes[i] = o; }); } });
});
HS.modulo('.crece', caja => {
    const { $, escena, arriba, limitar, mezcla, suave, esquinas, crear, calma, chico } = HS, foto = $('.crece__foto', caja), capa = crear('marcas'); if (calma) return; caja.append(capa);
    const abraza = esquinas(capa); let top = 0, alto = 1, ancho = 1, izq = 0, aire = 30;
    escena({ medir: () => { top = arriba(caja); alto = foto.offsetHeight; ancho = foto.offsetWidth; izq = foto.offsetLeft; aire = chico() ? 8 : 15; }, pintar: (y, vh) => { if (y < top - vh * 1.1 || y > top + alto + 200) return; const s = mezcla(.84, 1, suave(limitar((y + vh - top) / (vh * .8)))), w = ancho * s, h = alto * s; foto.style.transform = `scale(${s})`; abraza(izq + (ancho - w) / 2 - aire, (alto - h) / 2 - aire, w + 2 * aire, h + 2 * aire); } });
});
HS.modulo('.carrete', caja => {
    const { $, escena, arriba, limitar, mezcla, suave, calma, mientras, chico } = HS, marco = $('.carrete__marco', caja), video = $('video', caja), boton = $('.carrete__boton', caja), icono = $('use', boton), [ahora] = caja.querySelectorAll('.carrete__tiempo span'), barra = $('.carrete__tiempo b', caja), texto = $('span', boton);
    let top = 0, alto = 1, dentro = false, parado = calma;
    if (!calma) escena({ medir: () => { top = arriba(caja); alto = marco.offsetHeight; }, pintar: (y, vh) => { if (top - y > vh * 1.1 || top + alto < y) return; marco.style.transform = `scale(${mezcla(chico() ? .86 : .74, 1, suave(limitar((y + vh - top) / (vh * .86))))})`; } });
    const estado = () => { const va = !video.paused; caja.classList.toggle('andando', va); icono.setAttribute('href', va ? '#i-pausa' : '#i-ver'); texto.textContent = va ? 'Pausar' : 'Ver carrete'; marco.dataset.cursor = va ? 'Pausar' : 'Reproducir'; HS.cursor?.relee(); };
    const andar = () => { if (dentro && !parado) video.play().catch(() => { parado = true; estado(); }); else video.pause(); };
    marco.addEventListener('click', () => { parado = !video.paused; dentro = true; andar(); });
    ['play', 'pause'].forEach(e => video.addEventListener(e, estado)); mientras(marco, v => { dentro = v; andar(); }, '-20% 0px'); estado();
    gsap.ticker.add(() => { if (video.paused) return; const t = video.currentTime, d = video.duration || 12; barra.style.transform = `scaleX(${t / d})`; const s = `0:${String(Math.floor(t)).padStart(2, '0')}`; if (ahora.textContent !== s) ahora.textContent = s; });
});
