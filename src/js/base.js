// BASE: lo que comparten todas las escenas. Un solo reloj (GSAP), un solo scroll suave (Lenis) y una sola medición.
'use strict';
window.HS = (() => {
    const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
    const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fino = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const chico = () => innerWidth <= 860 || innerHeight > innerWidth;
    const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const mezcla = (a, b, t) => a + (b - a) * t;
    const suave = t => t * t * (3 - 2 * t);

    // Scroll suave solo con ratón: en pantallas táctiles manda el dedo.
    const lenis = !calma && fino ? new Lenis({ lerp: .115, anchors: true }) : null;
    gsap.ticker.lagSmoothing(0);
    if (lenis) gsap.ticker.add(t => lenis.raf(t * 1000));
    const ir = (y, ya) => lenis && !ya ? lenis.scrollTo(y, { duration: limitar(Math.abs(y - scrollY) / 2600, .9, 2.6), easing: t => 1 - Math.pow(1 - t, 3.2) }) : scrollTo({ top: y, behavior: ya || calma ? 'instant' : 'smooth' });

    // Escenas: medir() al cambiar el tamaño; pintar() solo en los cuadros en que el scroll cambió.
    const escenas = []; let y = -1, vh = innerHeight, sucio = true, espera = 0;
    const medir = () => { espera = 0; vh = innerHeight; for (const s of escenas) s.medir?.(innerWidth, vh); sucio = true; };
    const pedir = () => { espera ||= requestAnimationFrame(medir); };
    const escena = s => { escenas.push(s); s.medir?.(innerWidth, innerHeight); sucio = true; return s; };
    gsap.ticker.add(() => { const n = scrollY; if (n === y && !sucio) return; const d = y < 0 ? 0 : n - y; y = n; sucio = false; for (const s of escenas) s.pintar?.(y, vh, d); });
    addEventListener('resize', pedir); new ResizeObserver(pedir).observe(document.body);
    const arriba = el => el.getBoundingClientRect().top + scrollY;

    // Al entrar en pantalla, una sola vez.
    const alVer = (el, fn, margen = '0px 0px -14% 0px') => { const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); fn(el); } }), { rootMargin: margen }); o.observe(el); };
    // Visible o no, cada vez que cambia: para pausar lo que no se ve.
    const mientras = (el, fn, margen = '0px') => new IntersectionObserver(es => fn(es.at(-1).isIntersecting), { rootMargin: margen }).observe(el);

    // Marcas de corte: cuatro esquinas que abrazan una caja.
    const esquinas = el => { el.innerHTML = '<i></i><i></i><i></i><i></i>'; const [a, b, c, d] = el.children; return (x, y, w, h) => { a.style.transform = `translate(${x}px,${y}px)`; b.style.transform = `translate(${x + w}px,${y}px) scaleX(-1)`; c.style.transform = `translate(${x + w}px,${y + h}px) scale(-1)`; d.style.transform = `translate(${x}px,${y + h}px) scaleY(-1)`; }; };
    $$('.marcas').forEach(esquinas);
    const crear = (clase, html = '', tipo = 'div') => { const e = document.createElement(tipo); e.className = clase; e.innerHTML = html; return e; };

    const modulo = (s, fn) => { const el = $(s); if (!el) return; try { fn(el); } catch (e) { console.error(`House Studio · ${s}`, e); } };

    // Títulos que suben: cada renglón escrito en el HTML tiene su propia máscara.
    $$('[data-sube]').forEach(t => { t.innerHTML = t.innerHTML.split(/<br\s*\/?>/).map(l => `<span class="renglon"><span>${l.trim()}</span></span>`).join(' '); alVer(t, () => t.classList.add('ver')); });

    return { $, $$, calma, fino, chico, limitar, mezcla, suave, lenis, ir, escena, arriba, alVer, mientras, esquinas, crear, modulo };
})();
