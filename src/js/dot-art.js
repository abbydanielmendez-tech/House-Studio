/* HOUSE-STUDIO · EL MONO DE PUNTOS (banner «House Studio»)
   "Diseño que se siente": la pieza se puede tocar. El mono está impreso con unos cuatro mil puntos, como una
   trama de serigrafía, y cada punto cuelga de su lugar con un resorte:
     · el cursor (o el dedo) los aparta y los arrastra un poco; al irse, vuelven solos
     · un clic o un toque suelta una onda que los empuja hacia afuera
     · la primera vez que se ve, el mono se llena de abajo hacia arriba, como el vaso que sostiene
     · si nadie lo toca, a los pocos segundos una onda sale de la pajilla: una sola vez, para mostrar que se mueve

   De dónde sale todo: data.js → banners → dots (mapa en blanco y negro del mono, src/images/mono-puntos.png) y
   paper (el papel sin el mono, src/images/wanted-fondo.png). Las dos salieron del arte original, wanted.png.
   Si algo falla, se queda la imagen original, que está debajo.

   Rendimiento: WebGL dibuja todos los puntos en una sola llamada (uno por uno, en un lienzo 2D, costaba 15 ms por
   fotograma). Solo trabaja mientras algo se mueve; en reposo, fuera de pantalla o con la pestaña oculta no
   trabaja. Con "reducir movimiento" del sistema los puntos se imprimen quietos, aunque el portafolio fije data-motion="on". */
(() => {
    'use strict';
    const canvas = document.querySelector('.film-dots');
    if (!canvas || !('IntersectionObserver' in window) || !('ResizeObserver' in window)) return;
    const piece = canvas.closest('.film-piece'), frame = piece.querySelector('.film-art'), stage = piece.closest('.film-stage');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');

    const INK = [.941, .925, .102];              // el amarillo del arte original (#f0ec1a)
    const COLUMNS = 88, SMALLEST = 4.3;          // puntos a lo ancho · separación mínima en px (teléfonos)
    const REACH = .2, PUSH = 6800, DRAG = 5.5;   // alcance del cursor (parte del ancho), fuerza con que aparta y con que arrastra
    const WAVE_SPEED = 760;                      // px por segundo
    const PIXELS = 2.4e6;                        // tope de píxeles del lienzo

    let map = null, count = 0, dots = null, gl = null, sheetData = null;
    let width = 0, height = 0, ratio = 1, box = { x: 0, y: 0, size: 1 };
    let raf = 0, previous = 0, clock = 0, filling = false, filled = false, seen = false, touched = false, hintTimer = 0;
    const hand = { on: false, x: 0, y: 0, vx: 0, vy: 0, t: 0 };
    let waves = [];

    /* 0. Pincel: un punto redondo de borde suave por cada dato (x, y, radio, opacidad). */
    function brush() {
        gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
        if (!gl) return false;
        const program = gl.createProgram();
        for (const [type, code] of [
            [gl.VERTEX_SHADER, 'attribute vec4 dot;uniform vec3 view;varying vec2 look;varying float side;void main(){look=vec2(dot.z*view.z,dot.w);side=look.x*2.+2.;gl_PointSize=side;gl_Position=vec4(dot.x/view.x*2.-1.,1.-dot.y/view.y*2.,0.,1.);}'],
            [gl.FRAGMENT_SHADER, 'precision mediump float;uniform vec3 ink;varying vec2 look;varying float side;void main(){float a=clamp(look.x-distance(gl_PointCoord,vec2(.5))*side+.5,0.,1.)*look.y;gl_FragColor=vec4(ink*a,a);}'],
        ]) { const shader = gl.createShader(type); gl.shaderSource(shader, code); gl.compileShader(shader); gl.attachShader(program, shader); }
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        const dot = gl.getAttribLocation(program, 'dot');
        gl.enableVertexAttribArray(dot); gl.vertexAttribPointer(dot, 4, gl.FLOAT, false, 0, 0);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.uniform3fv(gl.getUniformLocation(program, 'ink'), INK);
        brush.view = gl.getUniformLocation(program, 'view');
        return true;
    }

    /* 1. Trama: lee el mapa y crea un punto por celda, más grande cuanto más "tinta" hay debajo. */
    function build() {
        const w = frame.clientWidth, h = frame.clientHeight;
        if (!map || !w || !h) return;
        const bleed = Math.round(Math.min(140, w * .3));   // margen alrededor del marco: los puntos pueden salirse
        width = w + bleed * 2; height = h + bleed * 2;
        ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(PIXELS / (width * height)));
        canvas.style.inset = `${-bleed}px`;
        canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);

        const size = Math.round(Math.min(w, h) * .92);
        box = { x: bleed + (w - size) / 2, y: bleed + (h - size) * .6, size };
        const sheet = document.createElement('canvas'); sheet.width = sheet.height = size;
        const pen = sheet.getContext('2d', { willReadFrequently: true });
        pen.drawImage(map, 0, 0, size, size);
        const ink = pen.getImageData(0, 0, size, size).data;

        const gap = Math.max(SMALLEST, size / COLUMNS), row = gap * .866, half = Math.max(1, Math.round(gap / 2));
        const found = [];
        for (let j = 0, y = row / 2; y < size; j++, y += row) {
            for (let x = (j % 2 ? gap : gap / 2); x < size; x += gap) {
                let sum = 0, n = 0;
                for (let b = -half; b <= half; b += 2) for (let a = -half; a <= half; a += 2) {
                    const px = Math.round(x + a), py = Math.round(y + b);
                    if (px >= 0 && py >= 0 && px < size && py < size) sum += ink[(py * size + px) * 4];
                    n++;
                }
                const cover = sum / n / 255;
                if (cover > .1) found.push(x, y, Math.sqrt(cover) * gap * .56);
            }
        }
        count = found.length / 3;
        const make = () => new Float32Array(count);
        dots = { hx: make(), hy: make(), x: make(), y: make(), vx: make(), vy: make(), k: make(), c: make(), wait: make() };
        sheetData = new Float32Array(count * 4);
        for (let i = 0; i < count; i++) {
            dots.hx[i] = dots.x[i] = box.x + found[i * 3]; dots.hy[i] = dots.y[i] = box.y + found[i * 3 + 1];
            sheetData[i * 4 + 2] = found[i * 3 + 2];
            // Cada punto tiene su propio resorte: nunca vuelven todos a la vez.
            const speed = 2 * Math.PI / (.5 + Math.random() * .22);
            dots.k[i] = speed * speed; dots.c[i] = 2 * speed * (.74 + Math.random() * .12);
        }

        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform3f(brush.view, width, height, ratio);
        gl.bufferData(gl.ARRAY_BUFFER, sheetData, gl.DYNAMIC_DRAW);
        // Si todavía no se vio, se dibuja transparente: la tarjeta gráfica se prepara ahora y no cuando empieza a llenarse.
        if (seen || reduce.matches) draw(); else gl.drawArrays(gl.POINTS, 0, count);
    }

    /* 2. Física: resorte a su lugar + empuje del cursor + ondas. */
    function advance(dt) {
        const { hx, hy, x, y, vx, vy, k, c, wait } = dots;
        const reach = Math.max(58, box.size * REACH), reach2 = reach * reach;
        const fade = Math.exp(-dt * 9); hand.vx *= fade; hand.vy *= fade;   // sin mover la mano, deja de arrastrar
        let energy = 0;
        for (const wave of waves) { wave.from = wave.r; wave.r += WAVE_SPEED * dt; }
        for (let i = 0; i < count; i++) {
            if (filling && clock < wait[i]) { energy = 1e9; continue; }
            let ax = (hx[i] - x[i]) * k[i] - vx[i] * c[i], ay = (hy[i] - y[i]) * k[i] - vy[i] * c[i];
            if (hand.on) {
                const dx = x[i] - hand.x, dy = y[i] - hand.y, d2 = dx * dx + dy * dy;
                if (d2 < reach2) {
                    const d = Math.sqrt(d2) || 1, near = 1 - d / reach, force = near * near * PUSH / d;
                    ax += dx * force + hand.vx * near * DRAG; ay += dy * force + hand.vy * near * DRAG;
                }
            }
            for (const wave of waves) {
                const dx = hx[i] - wave.x, dy = hy[i] - wave.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
                if (d > wave.from && d <= wave.r) { const kick = wave.power * Math.max(0, 1 - d / wave.end) / d; vx[i] += dx * kick; vy[i] += dy * kick; }
            }
            vx[i] += ax * dt; vy[i] += ay * dt; x[i] += vx[i] * dt; y[i] += vy[i] * dt;
            energy = Math.max(energy, Math.abs(vx[i]) + Math.abs(vy[i]));
        }
        waves = waves.filter(wave => wave.r < wave.end);
        return energy;
    }
    function draw() {
        const { x, y, wait } = dots;
        for (let i = 0, j = 0; i < count; i++, j += 4) {
            sheetData[j] = x[i]; sheetData[j + 1] = y[i];
            sheetData[j + 3] = filling ? Math.max(0, Math.min(1, (clock - wait[i]) / .18)) : 1;
        }
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, sheetData);
        gl.drawArrays(gl.POINTS, 0, count);
    }
    function tick(now) {
        raf = 0;
        const dt = Math.min(.034, (now - previous) / 1000 || .016); previous = now; clock += dt;
        let energy = 0;
        const steps = dt > .018 ? 2 : 1;
        for (let s = 0; s < steps; s++) energy = advance(dt / steps);
        if (filling && clock > 1.1) { filling = false; filled = true; scheduleHint(); }
        draw();
        // En reposo el ciclo se apaga: la imagen queda impresa en el lienzo y no cuesta nada.
        if (onScreen && !document.hidden && (energy > 1.2 || waves.length)) raf = requestAnimationFrame(tick);
    }
    let onScreen = false;
    const wake = () => { if (!raf && dots && onScreen && !document.hidden && !reduce.matches) { previous = performance.now(); raf = requestAnimationFrame(tick); } };

    /* 3. Entrada: se llena desde abajo. Una sola vez. */
    function fill() {
        seen = true;
        if (reduce.matches) { filled = true; draw(); return; }
        clock = 0; filling = true;
        for (let i = 0; i < count; i++) {
            const level = 1 - (dots.hy[i] - box.y) / box.size;   // 0 = abajo · 1 = arriba
            dots.wait[i] = level * .42 + Math.random() * .12;
            dots.x[i] = dots.hx[i] + (Math.random() - .5) * 46; dots.y[i] = dots.hy[i] + 46 + Math.random() * 80;
            dots.vx[i] = dots.vy[i] = 0;
        }
        wake();
    }
    const ripple = (x, y, power) => { if (waves.length < 5) waves.push({ x, y, r: 0, from: 0, end: box.size * 1.15, power }); wake(); };
    function scheduleHint() {
        clearTimeout(hintTimer);
        hintTimer = setTimeout(() => { if (!touched && onScreen && !document.hidden) ripple(box.x + box.size * .34, box.y + box.size * .5, 190); }, 2600);
    }

    /* 4. La mano. Se escucha en toda la columna; touch-action: pan-y deja libre el desplazamiento de la página. */
    function place(event) {
        const r = canvas.getBoundingClientRect();
        return { x: (event.clientX - r.left) / r.width * width, y: (event.clientY - r.top) / r.height * height };
    }
    function touch() { if (!touched) { touched = true; clearTimeout(hintTimer); piece.classList.add('is-touched'); } }
    stage.addEventListener('pointermove', event => {
        if (!dots || reduce.matches || (hand.id !== undefined && hand.id !== event.pointerId)) return;
        const at = place(event), dt = Math.max(.008, (event.timeStamp - hand.t) / 1000);
        if (hand.on && dt < .1) { hand.vx += ((at.x - hand.x) / dt - hand.vx) * .5; hand.vy += ((at.y - hand.y) / dt - hand.vy) * .5; }
        hand.x = at.x; hand.y = at.y; hand.t = event.timeStamp; hand.on = true;
        if (filled && at.x > box.x && at.x < box.x + box.size && at.y > box.y && at.y < box.y + box.size) touch();
        wake();
    }, { passive: true });
    stage.addEventListener('pointerdown', event => {
        if (!dots || reduce.matches || event.button !== 0 || hand.id !== undefined) return;
        hand.id = event.pointerId;
        const at = place(event); hand.x = at.x; hand.y = at.y; hand.t = event.timeStamp; hand.on = event.pointerType === 'mouse';
        ripple(at.x, at.y, 620); touch();
    });
    const release = event => { if (hand.id === event.pointerId) hand.id = undefined; if (event.type !== 'pointerup' || event.pointerType !== 'mouse') { hand.on = false; hand.vx = hand.vy = 0; } wake(); };
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(type => stage.addEventListener(type, release));

    /* 5. Carga y visibilidad: las imágenes se piden al acercarse; el mono se llena cuando ya se ve buena parte. */
    const load = src => new Promise((resolve, reject) => { const img = new Image(); img.onload = () => resolve(img); img.onerror = reject; img.src = src; });
    const near = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        near.disconnect();
        const paper = frame.querySelector('.film-blank');
        Promise.all([load(canvas.dataset.src), load(paper.dataset.src)]).then(([dotsMap, blank]) => {
            if (!brush()) return;
            map = dotsMap; paper.src = blank.src;
            piece.classList.add('has-dots');   // antes de medir: oculto no tiene tamaño
            build();
            if (!count) { piece.classList.remove('has-dots'); return; }
            // Si el sistema le quita la tarjeta gráfica, vuelve la imagen original.
            canvas.addEventListener('webglcontextlost', () => { dots = null; cancelAnimationFrame(raf); piece.classList.remove('has-dots'); });
            new ResizeObserver(() => { if (dots) { filling = false; filled = filled || seen; build(); } }).observe(frame);
            new IntersectionObserver(entries => {
                const last = entries[entries.length - 1];
                onScreen = last.isIntersecting;
                if (!dots) return;
                if (!seen && last.intersectionRatio > .3) fill(); else if (onScreen) wake();
            }, { threshold: [0, .3] }).observe(frame);
        }).catch(() => {});   // sin mapa o sin papel: queda la imagen original
    }, { rootMargin: '900px 0px' });
    near.observe(stage);
    document.addEventListener('visibilitychange', wake);
    reduce.addEventListener?.('change', () => { if (dots) { filling = false; for (const [a, h] of [['x', 'hx'], ['y', 'hy']]) dots[a].set(dots[h]); dots.vx.fill(0); dots.vy.fill(0); draw(); } });
})();
