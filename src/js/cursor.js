// CURSOR: sigue al puntero sin retraso y anuncia la acción. Solo con ratón.
if (HS.fino) {
    const { crear, $, esquinas } = HS;
    const cursor = crear('cursor', '<span class="cursor__mira"><span class="marcas"></span></span><span class="cursor__aro"></span><span class="cursor__txt"></span>');
    cursor.setAttribute('aria-hidden', 'true'); document.body.append(cursor); document.documentElement.classList.add('con-cursor');
    $('.marcas', cursor).innerHTML = '<i></i><i></i><i></i><i></i>';
    const txt = $('.cursor__txt', cursor); let bajo = null, x = 0, y = 0;
    const leer = t => {
        if (!t || t === bajo) return; bajo = t;
        const dice = t.closest('[data-cursor]'), tipo = t.closest('[data-cursor-tipo]')?.dataset.cursorTipo, mundo = t.closest('.mundo');
        const claro = t.closest('.boton') ? false : mundo ? mundo.dataset.tema === 'oscuro' : !!t.closest('.claro') && !t.closest('.crece, .precio:hover, .paso__marco') || !!t.closest('.globo, .voces__pestanas [aria-selected="true"], .voz--oscura, .fila summary:hover');
        cursor.classList.toggle('toca', !!t.closest('a, button, summary, .globo')); cursor.classList.toggle('marco', tipo === 'marco'); cursor.classList.toggle('nada', tipo === 'nada'); cursor.classList.toggle('dice', !!dice);
        if (dice) txt.textContent = dice.dataset.cursor;
        const b = t.closest('.boton'); cursor.dataset.sobre = claro || (b && getComputedStyle(b).backgroundColor === 'rgb(238, 237, 232)') ? 'claro' : 'oscuro';
    };
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; cursor.style.transform = `translate(${x}px,${y}px)`; cursor.classList.add('ver'); leer(e.target); }, { passive: true });
    // Al hacer scroll cambia lo que hay debajo aunque el ratón no se mueva.
    let tic = 0; addEventListener('scroll', () => { tic ||= setTimeout(() => { tic = 0; bajo = null; if (cursor.classList.contains('ver')) leer(document.elementFromPoint(x, y)); }, 120); }, { passive: true });
    addEventListener('pointerover', () => { bajo = null; }, { passive: true }); document.documentElement.addEventListener('pointerleave', () => cursor.classList.remove('ver'));
    HS.cursor = { relee: () => { bajo = null; leer(document.elementFromPoint(x, y)); } };
}
