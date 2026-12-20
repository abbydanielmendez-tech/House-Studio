// PIE: el mono asomado en la O sigue el cursor. 45 miradas renderizadas (9 × 5) en una sola hoja.
HS.modulo('.pie__ventana', v => {
    const { $, fino, calma, limitar, mientras, alVer } = HS, lienzo = $('canvas', v), c = lienzo.getContext('2d'), COL = 9, FIL = 5; let hoja = null, dentro = false, antes = '', espera = 0; const m = { x: 0, y: 0 };
    const pinta = () => { if (!hoja) return; const a = Math.round((m.x * .5 + .5) * (COL - 1)), b = Math.round((m.y * .5 + .5) * (FIL - 1)), k = a + '-' + b; if (k === antes) return; antes = k; const w = hoja.width / COL, h = hoja.height / FIL; c.drawImage(hoja, a * w, b * h, w, h, 0, 0, lienzo.width, lienzo.height); };
    alVer(v, () => { const i = new Image(); i.src = fino ? v.dataset.hoja : v.dataset.hojaChica; i.decode().then(() => { hoja = i; pinta(); v.classList.add('lista'); }).catch(() => {}); }, '0px 0px 120% 0px');
    mientras(v, s => { dentro = s; }); const op = { duration: calma ? 0 : .5, ease: 'power3', onUpdate: pinta }, x = gsap.quickTo(m, 'x', op), y = gsap.quickTo(m, 'y', op);
    const mira = e => { if (!dentro) return; const r = v.getBoundingClientRect(); x(limitar((e.clientX - r.left - r.width / 2) / (innerWidth * .42), -1, 1)); y(limitar((e.clientY - r.top - r.height / 2) / (innerHeight * .5), -1, 1)); espera = performance.now() + 2600; };
    addEventListener('pointermove', mira, { passive: true }); addEventListener('pointerdown', mira, { passive: true });
    // Sin puntero, mira alrededor de vez en cuando.
    if (!calma) setInterval(() => { if (!dentro || performance.now() < espera) return; x((Math.random() * 1.6 - .8)); y(Math.random() * 1.1 - .5); }, 1900);
});
