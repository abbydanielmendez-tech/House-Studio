// VOCES: pestañas. La voz nueva barre a la anterior; se puede cambiar a mitad de camino.
HS.modulo('.voces', caja => {
    const { $$, calma } = HS, tabs = $$('[role="tab"]', caja), voces = $$('.voz', caja); let actual = 0, z = 1;
    HS.alVer(caja, () => voces.forEach(v => { const i = v.querySelector('img'); i.loading = 'eager'; i.decode?.().catch(() => {}); }), '0px 0px 120% 0px');
    const tono = () => caja.classList.toggle('oscura', voces[actual].classList.contains('voz--oscura')); voces.forEach((v, i) => { v.inert = i !== 0; }); tono();
    const poner = (n, { ya, sentido } = {}) => {
        n = (n + voces.length) % voces.length; if (n === actual) return; const dir = sentido || Math.sign(n - actual); actual = n; const v = voces[n];
        tabs.forEach((t, i) => { t.setAttribute('aria-selected', i === n); t.tabIndex = i === n ? 0 : -1; }); voces.forEach((o, i) => { o.inert = i !== n; });
        const t = tabs[n], l = t.parentElement; if (l.scrollWidth > l.clientWidth) l.scrollTo({ left: t.offsetLeft - (l.clientWidth - t.offsetWidth) / 2, behavior: ya || calma ? 'instant' : 'smooth' });
        const limpia = () => voces.forEach((o, i) => { o.classList.toggle('ver', i === actual); o.classList.remove('entra'); o.style.clipPath = ''; });
        v.style.zIndex = ++z; v.classList.remove('entra', 'ver'); tono(); if (ya || calma) return limpia();
        v.style.clipPath = dir > 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)'; v.offsetWidth; v.classList.add('entra'); v.style.clipPath = 'inset(0 0 0 0)';
        v.ontransitionend = e => { if (e.target === v && actual === n) limpia(); };
    };
    tabs.forEach((t, i) => t.addEventListener('click', e => poner(i, { ya: e.detail === 0 })));
    caja.querySelector('[role="tablist"]').addEventListener('keydown', e => { const n = { ArrowRight: actual + 1, ArrowLeft: actual - 1, Home: 0, End: voces.length - 1 }[e.key]; if (n === undefined) return; e.preventDefault(); poner(n, { ya: true }); tabs[actual].focus(); });
    $$('[data-ir]', caja).forEach(b => b.addEventListener('click', e => poner(actual + +b.dataset.ir, { ya: e.detail === 0, sentido: +b.dataset.ir })));
    // Con el dedo: deslizar cambia de voz.
    let x = null, y = 0; caja.addEventListener('touchstart', e => { if (e.target.closest('.voces__pestanas') || e.touches.length > 1) return; x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
    caja.addEventListener('touchend', e => { if (x === null) return; const a = e.changedTouches[0].clientX - x, b = e.changedTouches[0].clientY - y; x = null; if (Math.abs(a) > 46 && Math.abs(a) > Math.abs(b) * 1.4) poner(actual + (a < 0 ? 1 : -1), { sentido: a < 0 ? 1 : -1 }); }, { passive: true });
});
