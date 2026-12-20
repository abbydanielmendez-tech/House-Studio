// PREGUNTAS: los globos caen a su lugar y se pueden agarrar y lanzar: un resorte los trae de vuelta. Tocar uno escribe su respuesta.
// En pantallas chicas queda la lista desplegable.
HS.modulo('.preguntas', caja => {
    const { $, $$, fino, calma, crear, alVer, mientras, limitar } = HS, zona = $('.globos', caja), datos = $$('details', zona), p = $('.preguntas__resp', caja), firma = $('.firma', p), caret = $('.preguntas__caret', p);
    // Texto que se escribe: la versión completa queda para lectores de pantalla desde el primer momento.
    const visible = $('span', p), entero = crear('oculto', '', 'span'); p.removeAttribute('aria-live'); entero.setAttribute('aria-live', 'polite'); visible.setAttribute('aria-hidden', 'true'); p.prepend(entero); const inicial = visible.textContent; let letra = null;
    const firmar = () => { firma.style.setProperty('--x', `${caret.offsetLeft}px`); firma.style.setProperty('--yy', `${caret.offsetTop + caret.offsetHeight}px`); };
    const escribir = t => { entero.textContent = t; letra?.kill(); if (calma) { visible.textContent = t; return firmar(); } const s = { n: 0 }; letra = gsap.to(s, { n: t.length, duration: limitar(t.length / 85, .5, 1.9), ease: 'none', onUpdate: () => { const x = t.slice(0, Math.round(s.n)); if (visible.textContent !== x) { visible.textContent = x; firmar(); } } }); };
    if (!calma) visible.textContent = ''; alVer(p, () => escribir(inicial));
    if (!fino || innerWidth <= 860) { datos[0].open = true; return; }

    // Lugar de cada globo: fracción del espacio libre a lo ancho; a lo alto, un renglón parejo.
    const LUGAR = [.28, .86, .1, .82, 0, .74], RIGIDEZ = 95, FRENO = 12.5;
    caja.classList.add('con-globos'); let W = 0, H = 0, vivo = false, dentro = false, agarrado = null, quieto = 0, u = 0;
    const cuerpos = datos.map((d, i) => { const b = crear('globo', $('summary', d).textContent, 'button'); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.style.cssText = d.style.cssText; zona.append(b); return { b, i, texto: $('p', d).textContent, x: 0, y: 0, vx: 0, vy: 0, a: 0, espera: 0 }; });
    const medir = () => { W = zona.clientWidth; H = zona.clientHeight; const alto = cuerpos[0].b.offsetHeight, paso = Math.min(alto * 1.72, (H - alto) / (cuerpos.length - 1)); cuerpos.forEach((c, i) => { c.w = c.b.offsetWidth; c.h = alto; c.ax = LUGAR[i % 6] * Math.max(0, W - c.w); c.ay = i * paso; }); quieto = 0; };
    const pinta = () => cuerpos.forEach(c => { c.b.style.transform = `translate(${c.x}px,${c.y}px) rotate(${c.a}rad)`; });
    const paso = dt => {
        for (const c of cuerpos) {
            if (agarrado?.c === c) { const g = agarrado; c.vx = (g.x - c.x) / dt * .5; c.vy = (g.y - c.y) / dt * .5; c.x = g.x; c.y = g.y; }
            else { if (c.espera > 0) { c.espera -= dt; continue; } c.vx += ((c.ax - c.x) * RIGIDEZ - c.vx * FRENO) * dt; c.vy += ((c.ay - c.y) * RIGIDEZ - c.vy * FRENO) * dt; c.x += c.vx * dt; c.y += c.vy * dt; }
            c.a += (limitar(c.vx / 5200, -.16, .16) - c.a) * Math.min(1, dt * 11);      // se inclina hacia donde va
        }
        // Al pasar uno por encima, los demás se corren.
        if (agarrado) for (const c of cuerpos) { const g = agarrado.c; if (c === g) continue; const dx = c.x + c.w / 2 - g.x - g.w / 2, dy = c.y + c.h / 2 - g.y - g.h / 2, cx = (c.w + g.w) / 2 - Math.abs(dx), cy = c.h * 1.12 - Math.abs(dy); if (cx > 0 && cy > 0) c.vy += Math.sign(dy || 1) * cy * 130 * dt; }
    };
    const tic = (t, ms) => { if (!dentro || !vivo || quieto > 30) return; const dt = Math.min(ms, 34) / 2000; paso(dt); paso(dt); const e = cuerpos.reduce((s, c) => Math.max(s, Math.hypot(c.vx, c.vy), Math.hypot(c.ax - c.x, c.ay - c.y) * 8), 0); quieto = e < 3 && !agarrado ? quieto + 1 : 0; pinta(); };
    HS.escena({ medir: () => { medir(); if (calma && vivo) { cuerpos.forEach(c => { c.x = c.ax; c.y = c.ay; }); pinta(); } } });
    const arranca = () => { medir(); vivo = true; cuerpos.forEach((c, i) => { c.x = calma ? c.ax : W * .5 - c.w / 2 + (c.ax - W * .5 + c.w / 2) * .35; c.y = calma ? c.ay : -c.h * 2.4 - i * 22; c.espera = (cuerpos.length - 1 - i) * .075; c.b.style.opacity = 1; }); pinta(); };
    document.fonts.ready.then(() => alVer(zona, arranca, '0px 0px -32% 0px')); mientras(zona, v => { dentro = v; }); gsap.ticker.add(tic);

    const elegir = c => { const ya = c.b.getAttribute('aria-pressed') === 'true'; cuerpos.forEach(o => o.b.setAttribute('aria-pressed', o === c && !ya)); escribir(ya ? inicial : c.texto); };
    cuerpos.forEach(c => {
        let movido = false, x = 0, y = 0, hist = [];
        c.b.addEventListener('pointerdown', e => { if (e.button || calma || agarrado) return; const r = zona.getBoundingClientRect(); c.b.setPointerCapture(e.pointerId); agarrado = { c, id: e.pointerId, ox: e.clientX - r.left - c.x, oy: e.clientY - r.top - c.y, x: c.x, y: c.y }; x = e.clientX; y = e.clientY; movido = false; quieto = 0; c.espera = 0; hist = [[performance.now(), x, y]]; c.b.style.zIndex = 5 + ++u; c.b.classList.add('agarrado'); });
        c.b.addEventListener('pointermove', e => { if (agarrado?.id !== e.pointerId || agarrado.c !== c) return; const r = zona.getBoundingClientRect(); agarrado.x = e.clientX - r.left - agarrado.ox; agarrado.y = e.clientY - r.top - agarrado.oy; hist.push([performance.now(), e.clientX, e.clientY]); if (hist.length > 6) hist.shift(); if (Math.hypot(e.clientX - x, e.clientY - y) > 6) movido = true; });
        const fin = () => { if (agarrado?.c !== c) return; agarrado = null; quieto = 0; c.b.classList.remove('agarrado'); const [a] = hist, b = hist.at(-1), dt = (performance.now() - a[0]) / 1000 || 1, q = 2600; c.vx = limitar((b[1] - a[1]) / dt, -q, q); c.vy = limitar((b[2] - a[2]) / dt, -q, q); };
        ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => c.b.addEventListener(n, fin));
        c.b.addEventListener('click', () => { if (movido) { movido = false; return; } elegir(c); });
    });
});
