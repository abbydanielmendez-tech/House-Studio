// AUREN POR DENTRO: el plano entra en el orden de una visita y la consola consulta la API publicada de verdad.
HS.modulo('[data-mapa]', plano => HS.alVer(plano, () => plano.classList.add('ver')));

HS.modulo('[data-consola]', caja => {
    const { $, $$, alVer } = HS, API = caja.dataset.api, botones = $$('[data-ruta]', caja);
    const estado = $('.consola__estado', caja), linea = $('.consola__linea', caja), meta = $('.consola__meta', caja), json = $('.consola__json', caja), abrir = $('.consola__abrir', caja);
    const NOMBRES = { 200: 'OK', 304: 'Not Modified', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 429: 'Too Many Requests', 500: 'Internal Server Error', 502: 'Bad Gateway', 503: 'Service Unavailable' };
    const marca = (e, texto) => { estado.dataset.estado = e; estado.lastElementChild.textContent = texto; };
    const peso = n => n < 1024 ? `${n} B` : `${(n / 1024).toFixed(1).replace('.', ',')} kB`;
    let despierto = false, actual = null;

    // El JSON se colorea pieza por pieza como texto: lo que llega del servidor nunca se lee como HTML.
    const pinta = texto => {
        const f = document.createDocumentFragment(); let i = 0;
        for (const m of texto.matchAll(/("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g)) {
            if (m.index > i) f.append(texto.slice(i, m.index));
            const s = document.createElement('span'); s.className = m[1] ? (m[2] ? 'k' : 't') : m[3] ? 'b' : 'n'; s.textContent = m[1] ?? m[0]; f.append(s);
            if (m[2]) f.append(m[2]); i = m.index + m[0].length;
        }
        f.append(texto.slice(i)); json.replaceChildren(f); json.scrollTop = 0;
        json.classList.remove('llega'); json.offsetWidth; json.classList.add('llega');
    };

    // Una consulta a la vez: la nueva cancela la anterior. Sin cookies, como cualquier visita desde otro sitio.
    const consultar = async boton => {
        const url = API + boton.dataset.ruta, t0 = performance.now(), control = new AbortController();
        actual?.abort(); actual = control;
        botones.forEach(b => b.setAttribute('aria-pressed', b === boton));
        linea.textContent = `GET ${url}`; abrir.href = url; json.replaceChildren(); delete meta.dataset.codigo; meta.textContent = 'Esperando respuesta…';
        let agotado = false; const tope = setTimeout(() => { agotado = true; control.abort(); }, 75000);
        const reloj = setInterval(() => { const s = Math.round((performance.now() - t0) / 1000); if (s >= 2) { marca('espera', 'Despertando'); meta.textContent = `El servidor gratuito se está despertando… ${s} s`; } }, 1000);
        try {
            const r = await fetch(url, { credentials: 'omit', signal: control.signal, headers: { Accept: 'application/json' } }), texto = await r.text(), ms = Math.round(performance.now() - t0);
            if (actual !== control) return;
            let bonito = texto; try { bonito = JSON.stringify(JSON.parse(texto), null, 2); } catch {}
            const quedan = /\br=(\d+)/.exec(r.headers.get('ratelimit') ?? '')?.[1], solicitud = r.headers.get('x-solicitud');
            despierto = true; marca('bien', 'En línea');
            meta.dataset.codigo = r.ok ? 'bien' : 'aviso';
            meta.textContent = [`${r.status} ${NOMBRES[r.status] ?? ''}`.trim(), `${ms} ms`, peso(new Blob([texto]).size), quedan && `te quedan ${quedan} consultas este minuto`, solicitud && `solicitud ${solicitud.slice(0, 8)}`].filter(Boolean).join(' · ');
            pinta(bonito);
        } catch {
            if (actual !== control) return;
            marca('mal', 'Sin respuesta'); meta.dataset.codigo = 'mal';
            meta.textContent = `${agotado ? 'El servidor no respondió en 75 segundos.' : 'No se pudo conectar con el servidor.'} Probá de nuevo o abrí la respuesta en otra pestaña.`;
        } finally { clearTimeout(tope); clearInterval(reloj); }
    };
    botones.forEach(b => b.addEventListener('click', () => consultar(b)));

    // Al acercarse a la consola se despierta el servidor, para que la primera consulta no espere tanto.
    alVer(caja, () => {
        if (despierto) return; marca('espera', 'Despertando');
        fetch(`${API}/salud`, { credentials: 'omit' }).then(r => { if (r.ok) { despierto = true; if (estado.dataset.estado === 'espera') marca('bien', 'En línea'); } }, () => { if (!despierto && estado.dataset.estado === 'espera') marca('nada', 'Dormido'); });
    }, '0px 0px 60% 0px');
});
