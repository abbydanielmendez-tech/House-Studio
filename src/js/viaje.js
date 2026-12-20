// VIAJE: carga, portada, entrada por la O y los cinco mundos. Una escena fija dibujada según el scroll.
HS.modulo('.viaje', viaje => {
    const { $, $$, calma, fino, chico, limitar, mezcla, suave, escena, arriba, ir, esquinas, crear } = HS, raiz = document.documentElement;
    const fija = $('.escena', viaje), mundos = $$('.mundo', viaje), uno = mundos[0], foto = $('.mundo__foto', uno), marca = $('.marca', viaje), grupo = $('.marca__g', viaje), corte = $('#marca-corte rect', viaje);
    const portada = $('.portada', viaje), boton = $('.portada__o', viaje), lista = $$('.portada__lista button', viaje), capa = $('.marcas--escena', viaje), abrazar = esquinas(capa), cab = $('.cab');

    // La O dentro de la palabra-marca, en unidades del dibujo (1000 de ancho).
    const O = { x: 354.63, y: 178.64, rx: 106.91, ry: 134.34, ex: 159.43, ey: 178.64 }, ALTO = 353;
    // Punto de cada imagen que se ve dentro de la O: [horizontal, vertical].
    const FOCO = { lumus: [[.45, .39], [.48, .41]], qburguer: [[.5, .4], [.5, .31]], carmencita: [[.49, .42], [.5, .46]], moonflower: [[.49, .4], [.5, .33]], auren: [[.56, .42], [.62, .45]] };
    // Recorrido en pantallas: entrar por la O, pausa, y por cada mundo una llegada y una pausa.
    const ENTRA = .85, PAUSA = .35, LLEGA = .75, PASO = PAUSA + LLEGA, TOTAL = ENTRA + PAUSA + PASO * (mundos.length - 1);
    const ids = mundos.map(m => m.id.replace('mundo-', ''));
    let W = 0, H = 0, top = 0, largo = 1, k0 = 1, x0 = 0, y0 = 0, K = 8, v = false, margen = 33, activo = -2, dx = 0, dy = 0, z = 0, parrafos = [];

    const medir = w => {
        W = fija.clientWidth; H = fija.clientHeight; top = arriba(viaje); largo = viaje.offsetHeight - H; margen = parseFloat(getComputedStyle(cab).paddingLeft) || 16;
        v = chico(); const ancho = Math.min(W - 2 * margen - (v ? 0 : 62), H * (v ? .4 : .58) / .353); k0 = ancho / 1000;
        x0 = margen; y0 = H - ALTO * k0 - (v ? 84 : margen);
        K = Math.hypot(W / 2 / (O.rx * k0), H / 2 / (O.ry * k0)) * 1.06;
        Object.assign(boton.style, { width: `${2 * O.ex * k0}px`, height: `${2 * O.ey * k0}px`, transform: `translate(${x0 + (O.x - O.ex) * k0}px,${y0 + (O.y - O.ey) * k0}px)` });
        const base = fija.getBoundingClientRect(); parrafos = fichas.map(f => { const r = $('p', f).getBoundingClientRect(); return [r.left - base.left, r.top - base.top, r.right - base.left, r.bottom - base.top]; });
        $$('.asomo', foto).forEach(a => { const f = FOCO[a.dataset.id][+v], foco = FOCO[ids[0]][+v]; a.style.transform = `translate(${(foco[0] - f[0]) * 100}%,${(foco[1] - f[1]) * 100}%)`; });
    };

    // Los nombres van en una capa propia, sobre los mundos: ruedan al cambiar de uno a otro.
    const capaFichas = crear('fichas'), fichas = mundos.map(m => { const f = $('.ficha', m); f.dataset.tema = m.dataset.tema; capaFichas.append(f); return f; }); fija.insertBefore(capaFichas, capa);

    const tapables = [...portada.children].filter(e => e.tagName !== 'H1');      // el título sigue ahí para quien escucha la página
    const pone = (el, v) => { if (el.style.visibility !== v) el.style.visibility = v; };
    const vistas = mundos.map(() => ({ a: 0, va: false }));      // cuánto se descubrió cada miniatura
    const descubrir = (i, si) => { const m = vistas[i]; if (m.va === si) return; m.va = si; gsap.to(m, { a: si ? 1 : 0, duration: calma ? 0 : si ? .7 : .25, delay: si ? .15 : 0, ease: 'power3.out', overwrite: true, onUpdate: () => { sucio = true; } }); };
    let sucio = false; gsap.ticker.add(() => { if (sucio) { sucio = false; pintar(scrollY); } });
    const activa = i => {
        if (i === activo) return; activo = i; mundos.forEach((m, n) => { m.classList.toggle('activo', n === i); fichas[n].classList.toggle('activa', n === i); fichas[n].classList.toggle('antes', n < i); if (n) descubrir(n, i >= 0 && n <= i + 1); });
        cab.dataset.tema = i < 0 ? 'claro' : mundos[i].dataset.tema; capa.classList.toggle('ver', i >= 0 && i < mundos.length - 1); capa.style.color = i >= 0 && mundos[i].dataset.tema === 'oscuro' ? '#000' : ''; HS.cursor?.relee();
    };
    // Encuadra una imagen de pantalla completa dentro de una caja: siempre la cubre y busca su punto de interés.
    const encuadrar = (el, x, y, w, h, f, zoom) => { const s = Math.max(w / W, h / H) * zoom, tx = limitar(x + w / 2 - f[0] * W * s, x + w - W * s, x), ty = limitar(y + h / 2 - f[1] * H * s, y + h - H * s, y); el.style.transform = `translate(${tx}px,${ty}px) scale(${s})`; };

    const pintar = y => {
        const u = (y - top) / largo * TOTAL; if (u > TOTAL + 1.2) return;
        z = limitar(u / ENTRA);
        // 1. La palabra crece y la O se lleva la mirada al centro.
        const e = calma ? 0 : Math.pow(z, 1.25), k = Math.pow(K, e), p = calma ? 0 : suave(Math.min(1, z * 1.12)), s = k0 * k;
        const cx = mezcla(x0 + O.x * k0, W / 2, p), cy = mezcla(y0 + O.y * k0, H / 2, p);
        cab.classList.toggle('cruza', !calma && z > .07 && z < .95);
        if (z < 1) {
            pone(marca, 'visible'); grupo.setAttribute('transform', `translate(${cx - O.x * s} ${cy - O.y * s}) scale(${s})`);
            const abierta = calma && z >= .5, rx = O.rx * s + 4, ry = O.ry * s + 4, a = abierta ? 0 : Math.max(0, cx - rx), b = abierta ? 0 : Math.max(0, cy - ry), c = abierta ? W : Math.min(W, cx + rx), d = abierta ? H : Math.min(H, cy + ry), f = FOCO[ids[0]][+v], juego = abierta ? 0 : 1 - e;
            uno.style.clipPath = abierta ? 'none' : `ellipse(${(O.rx + O.ex) / 2 * s}px ${(O.ry + O.ey) / 2 * s}px at ${cx}px ${cy}px)`;
            encuadrar(foto, a - 2, b - 2, c - a + 4, d - b + 4, [f[0] + dx * juego, f[1] + dy * juego], 1 + .1 * juego);
            // Con movimiento reducido no hay zoom: la palabra se va y el mundo aparece.
            if (calma) { marca.style.opacity = limitar(1 - z * 2.4); uno.style.opacity = limitar(Math.abs(z - .5) * 4); }
        } else { pone(marca, 'hidden'); uno.style.clipPath = foto.style.transform = 'none'; uno.style.opacity = 1; }
        portada.style.opacity = limitar(1 - z * 5); tapables.forEach(e => pone(e, z > .2 ? 'hidden' : 'visible')); boton.style.pointerEvents = z > .05 ? 'none' : '';
        // 2. Cada mundo llega desde su miniatura, abajo a la derecha, y cubre al anterior.
        let cual = z >= .97 ? 0 : -1, cubierto = 0; const ts = mundos.map((m, i) => i ? limitar((u - ENTRA - PAUSA - (i - 1) * PASO) / LLEGA) : 1);
        ts.forEach((t, i) => { if (i && t >= .84) cual = i; if (t >= 1) cubierto = i; });
        // El texto chico se retira cuando la imagen que llega lo alcanza: su halo es del color del mundo anterior.
        let cede = false; const toca = (i, x, yy, w, h) => { const r = parrafos[i]; return r && x < r[2] && x + w > r[0] && yy < r[3] && yy + h > r[1]; };
        for (let i = 1; i < mundos.length; i++) {
            const t = ts[i], m = mundos[i], se = vistas[i].a, listo = i >= cubierto && (se > 0 || t > 0); pone(m, listo ? 'visible' : 'hidden'); if (!listo) continue;
            const im = $('.mundo__foto', m), q = suave(t); if (t >= 1) { m.style.clipPath = im.style.transform = 'none'; m.style.opacity = 1; continue; }
            if (calma) { m.style.clipPath = im.style.transform = 'none'; m.style.opacity = t; if (i === cual + 1 && t > .15) cede = true; continue; }
            const w0 = v ? W * .43 : W * .19, h0 = v ? w0 * .62 : H * .19, w = mezcla(w0, W, q), h = mezcla(h0, H, q), x = mezcla(W - margen - w0, 0, q), yy = mezcla(H - (v ? 222 : margen) - h0, 0, q), tapa = h * (1 - Math.max(se, limitar(t * 8)));
            m.style.clipPath = `inset(${yy + tapa}px ${W - x - w}px ${H - yy - h}px ${x}px)`; encuadrar(im, x, yy, w, h, FOCO[ids[i]][+v], mezcla(1.12, 1, q));
            if (i === cual + 1 && t > 0 && cual >= 0 && toca(cual, x, yy, w, h)) cede = true;
            if (i === cual + 1 || t > 0) abrazar(x - 9, yy - 9, w + 18, h + 18);
        }
        pone(uno, cubierto > 0 ? 'hidden' : 'visible'); activa(cual); fichas.forEach((f, n) => f.classList.toggle('cede', cede && n === cual));
    };
    const esc = escena({ medir, pintar });

    // Ir a un mundo: desde la lista, la O o la miniatura.
    const lugar = i => top + largo * (i ? ENTRA + PAUSA + (i - 1) * PASO + LLEGA + .06 : ENTRA + .06) / TOTAL;
    const viajar = (i, e) => { const teclado = e.detail === 0; ir(lugar(i), teclado); if (teclado) setTimeout(() => $('.mundo__enlace', mundos[i])?.focus({ preventScroll: true }), 120); };
    boton.addEventListener('click', e => viajar(0, e)); lista.forEach((b, i) => b.addEventListener('click', e => viajar(i, e)));
    mundos.forEach((m, i) => { if (!i) return; const f = $('.mundo__foto', m); f.dataset.cursor = 'Siguiente'; f.addEventListener('click', () => viajar(i, { detail: 1 })); });

    // Al pasar por la lista, la O muestra ese mundo. Las imágenes se piden después de la carga.
    const asomos = [null]; const asomar = i => { lista.forEach((b, n) => b.classList.toggle('ver', n === i)); asomos.forEach((a, n) => a?.classList.toggle('ver', n === i)); };
    const traer = () => { if (asomos.length > 1) return; mundos.forEach((m, i) => { if (!i) return; const a = new Image(); a.className = 'asomo'; a.dataset.id = ids[i]; a.alt = ''; a.decoding = 'async'; a.src = $('img', m).getAttribute(chico() ? 'data-no' : 'src') || `assets/mundos/${ids[i]}-v-720.webp`; asomos[i] = a; foto.append(a); }); esc.medir(); };
    if (fino) { lista.forEach((b, i) => b.addEventListener('pointerenter', () => asomar(i))); $('.portada__lista').addEventListener('pointerleave', () => asomar(0)); }
    lista.forEach((b, i) => b.addEventListener('focus', () => asomar(i)));
    if (fino && !calma) { const m = { x: 0, y: 0 }; const a = gsap.quickTo(m, 'x', { duration: .9, ease: 'power3', onUpdate: () => { dx = m.x; dy = m.y; if (z < .4) pintar(scrollY); } }), b = gsap.quickTo(m, 'y', { duration: .9, ease: 'power3' }); fija.addEventListener('pointermove', e => { if (z > .3) return; a((e.clientX / W - .5) * .05); b((e.clientY / H - .5) * .05); }, { passive: true }); }

    // Carga: avanza con lo que de verdad se descarga. Corta, y más corta si ya se vio en esta visita.
    const llenar = p => corte.setAttribute('width', 20 + 1000 * p);
    const visto = (() => { try { const v = sessionStorage.getItem('hs-visto'); sessionStorage.setItem('hs-visto', 1); return v; } catch { return null; } })();
    const libre = () => ('requestIdleCallback' in window ? requestIdleCallback(traer, { timeout: 2500 }) : setTimeout(traer, 800));
    if (calma || scrollY > 60 || location.hash) return document.readyState === 'complete' ? libre() : addEventListener('load', libre);
    raiz.classList.add('cargando'); llenar(0); const aviso = crear('carga', '<span>0</span><i></i>'); aviso.setAttribute('aria-hidden', 'true'); document.body.append(aviso);
    const num = aviso.firstChild, linea = aviso.lastChild, primera = $('img', uno), piezas = [primera.decode().catch(() => 0), document.fonts.load('500 20px "Mona Sans"').catch(() => 0), new Promise(r => setTimeout(r, 150))];
    let hechas = 0, n = 0, vuelta = 0; const desde = performance.now(), minimo = visto ? 420 : 1500, maximo = 4200; piezas.forEach(q => q.then(() => hechas++)); if (!visto) traer();
    const tic = () => {
        const t = performance.now() - desde, real = t > maximo ? 1 : hechas / piezas.length, meta = Math.min(suave(limitar(t / minimo)), mezcla(.3, 1, real)); n += (meta - n) * .22; if (meta === 1 && n > .985) n = 1;
        num.textContent = Math.round(n * 100); linea.style.transform = `scaleX(${n})`; llenar(n);
        if (!visto && t > 260 && t - vuelta > 210 && n < .9) { vuelta = t; const ya = asomos.map((a, i) => i).filter(i => i && asomos[i]?.complete && asomos[i].naturalWidth), q = [0, ...ya], a = q[Math.floor(t / 210) % q.length]; asomos.forEach((b, i) => b && (b.style.transition = 'none', b.classList.toggle('ver', i === a))); }
        if (n < 1) return; gsap.ticker.remove(tic); asomos.forEach(b => b && (b.style.transition = '', b.classList.remove('ver'))); raiz.classList.remove('cargando'); aviso.classList.add('lista'); setTimeout(() => aviso.remove(), 400); libre();
    };
    gsap.ticker.add(tic);
});
