/** Comprobaciones de dist/ sin depender de servicios externos: recursos, enlaces, textos obligatorios y arranque de cada módulo. */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import sharp from 'sharp';
import { JSDOM, VirtualConsole } from 'jsdom';

const PAGINAS=['index.html','proyectos/index.html','proyectos/auren/index.html','arreglo-web/index.html'];
const leer=f=>fs.readFile(path.join('dist',f),'utf8');
const existe=async(f,quien)=>fs.access(path.join('dist',f)).catch(()=>assert.fail(`Falta ${f} (lo pide ${quien})`));
const caja={window:{}}; vm.runInNewContext(await fs.readFile('src/js/data.js','utf8'),caja); const datos=caja.window.STUDIO;
const [css,cssOferta,js]=await Promise.all([leer('css/app.min.css'),leer('css/arreglo-web.min.css'),leer('js/app.min.js')]);

// 1. Cada página: cabecera completa, crédito, recursos que existen y enlaces que llegan a algún lado.
const paginas=new Map();
for (const p of PAGINAS) { const html=await leer(p); paginas.set(p,{html,d:new JSDOM(html,{url:`https://house.test/${p.replace('index.html','')}`}).window.document}); }
const pedidos=new Map(), pide=(ref,p,base=path.posix.dirname(p))=>{ if (!ref||/^(https?:|data:|#|tel:|mailto:)/.test(ref)) return; pedidos.set(path.posix.normalize(path.posix.join(base,ref.split(/[?#]/)[0])),p); };
for (const [p,{html,d}] of paginas) {
    assert(!/__[A-Z_]+__|<!--parte:|<!--(mundos|lista-mundos|voces|voces-pestanas|piezas|fichas|marcas)-->/.test(html),`${p}: quedó una marca sin reemplazar`);
    assert.equal(d.documentElement.lang,'es'); assert.equal(d.querySelectorAll('h1').length,1,`${p}: debe haber un solo h1`);
    for (const s of ['title','meta[name="description"]','link[rel="canonical"]','meta[property="og:title"]','meta[property="og:image"]']) assert(d.querySelector(s),`${p}: falta ${s}`);
    assert(d.body.textContent.includes('Generado por House Studio'),`${p}: falta el crédito del estudio`);
    assert.equal(d.querySelectorAll('link[rel="stylesheet"]').length,1); assert(d.querySelectorAll('script[src]').length<=1);
    const ids=[...d.querySelectorAll('[id]')].map(e=>e.id); assert.equal(new Set(ids).size,ids.length,`${p}: hay un id repetido: ${ids.find((x,i)=>ids.indexOf(x)!==i)}`);
    for (const i of d.querySelectorAll('img')) { assert(i.hasAttribute('alt'),`${p}: imagen sin alt: ${i.src}`); assert(i.hasAttribute('width')&&i.hasAttribute('height'),`${p}: imagen sin medidas: ${i.src}`); }
    for (const u of d.querySelectorAll('use')) assert(d.querySelector(u.getAttribute('href')),`${p}: trazo inexistente ${u.getAttribute('href')}`);
    for (const e of d.querySelectorAll('[src],link[href]:not([rel="canonical"]),[poster],[data-foto]')) for (const a of ['src','href','poster','data-foto']) pide(e.getAttribute(a),p);
    for (const e of d.querySelectorAll('[srcset]')) for (const s of e.getAttribute('srcset').split(',')) pide(s.trim().split(/\s+/)[0],p);
    for (const e of d.querySelectorAll('[style*="url("]')) pide(/url\(([^)]+)\)/.exec(e.getAttribute('style'))[1],p,'css');   // las variables se resuelven desde la hoja
    pide(new URL(d.querySelector('meta[property="og:image"]').content).pathname.slice(1),p,'.');
    for (const a of d.querySelectorAll('a[href]')) {
        const u=new URL(a.getAttribute('href'),d.location.href);
        if (a.target==='_blank') assert(/noopener/.test(a.rel),`${p}: enlace externo sin noopener: ${a.href}`);
        if (u.hostname==='wa.me') assert.equal(u.pathname,'/50662395171',`${p}: otro número de WhatsApp`);
        if (u.hostname!=='house.test') continue;
        const destino=`${u.pathname.slice(1)}${u.pathname.endsWith('/')?'index.html':''}`; assert(paginas.has(destino),`${p}: enlace roto ${a.getAttribute('href')}`);
        if (u.hash) assert(paginas.get(destino).d.getElementById(decodeURIComponent(u.hash.slice(1))),`${p}: ancla rota ${a.getAttribute('href')}`);
    }
}
for (const [hoja,texto] of [['app',css],['arreglo-web',cssOferta]]) for (const [,ref] of texto.matchAll(/url\("?([^")]+)"?\)/g)) pide(ref,`${hoja}.min.css`,'css');
for (const [f,quien] of pedidos) await existe(f,quien);

// 2. Contenido: todo lo del catálogo está en la página, y nada de más.
const inicio=paginas.get('index.html').d, indice=paginas.get('proyectos/index.html').d, oferta=paginas.get('arreglo-web/index.html').d;
assert.equal(inicio.querySelectorAll('.mundo').length,datos.mundos.length); assert.equal(inicio.querySelectorAll('.portada__lista button').length,datos.mundos.length);
assert.equal(inicio.querySelectorAll('.voz').length,datos.voces.length); for (const t of inicio.querySelectorAll('[role="tab"]')) assert(inicio.getElementById(t.getAttribute('aria-controls')),'Pestaña sin panel');
assert.equal(inicio.querySelectorAll('.piezas__lista li').length,datos.piezas.length+1);
assert.equal(indice.querySelectorAll('.fila').length,datos.projects.length); assert.equal(indice.querySelectorAll('.marca-caso').length,datos.brands.length);
for (const p of datos.projects) { const f=indice.getElementById(p.id); assert(f,`Falta la ficha de ${p.title}`); assert.equal(f.querySelectorAll('a[href]').length,(p.url?1:0)+(p.url&&p.caso?1:0),`Enlace de la ficha: ${p.id}`); if (p.caso) assert(paginas.has(`${p.caso}index.html`),`La ficha de ${p.id} lleva a una página que no existe`); assert.equal(f.querySelectorAll('dl > div').length,p.story.length); }
for (const b of datos.brands) {
    const caso=indice.getElementById(`marca-${b.id}`); assert.equal(caso.querySelectorAll('figure').length,b.pieces.length);
    for (const p of b.pieces) assert(caso.textContent.includes(p.title),`Falta la pieza ${p.title}`);
    for (const m of b.mascots||[]) assert(caso.querySelector(`img[alt="${m.name}"]`),`Falta el personaje ${m.name}`);
}
// La página de AUREN: sus consultas van a la API publicada y sus capturas del panel existen.
const caso=paginas.get('proyectos/auren/index.html').d, consola=caso.querySelector('[data-consola]');
assert(/^https:\/\/[^/]+\/api\/v1$/.test(consola.dataset.api),'La consola no apunta a una API https'); assert.equal(consola.querySelectorAll('button[data-ruta^="/"]').length,6);
assert.equal(caso.querySelectorAll('.compra__paso').length,5); assert.equal(caso.querySelectorAll('.caso-panel .tira figure img').length,6);
assert.equal(caso.querySelector('.cifras').textContent.match(/\d+/g)[2],caso.querySelector('.terminal').textContent.match(/ℹ tests (\d+)/)[1],'Las cifras y la salida de las pruebas no cuentan lo mismo');
assert.equal(oferta.querySelectorAll('script[src]').length,0); assert.equal(oferta.querySelectorAll('.plan').length,3);
for (const a of oferta.querySelectorAll('a[href*="wa.me"]')) assert(new URL(a.href).searchParams.get('text'),'WhatsApp sin mensaje en la oferta');
// Los precios dicen lo mismo en las dos páginas.
const precios=d=>[...new Set(d.body.textContent.match(/₡\d+\.\d{3}/g))]; for (const x of precios(inicio)) assert(precios(oferta).includes(x),`El precio ${x} no está en la oferta`);

// 3. Estilo: una sola tipografía, sin cursivas heredadas ni transiciones a ciegas.
for (const c of [css,cssOferta]) { assert(c.includes('Mona Sans')); assert(!/Lemon Milk|Georgia|Courier/.test(c),'Quedó una tipografía vieja'); assert(!/transition:\s*all/.test(c),'Hay un transition: all'); assert(/prefers-reduced-motion/.test(c),'Falta la versión con movimiento reducido'); }

// 4. Los módulos arrancan sin errores y responden, en inicio y en proyectos.
for (const p of ['index.html','proyectos/index.html','proyectos/auren/index.html']) {
    const errores=[], consola=new VirtualConsole(); consola.on('error',(...a)=>errores.push(a.join(' '))); consola.on('jsdomError',e=>{ if (!/Not implemented/.test(e.message)) errores.push(e.message); });
    const dom=new JSDOM(paginas.get(p).html,{url:`https://house.test/${p.replace('index.html','')}`,runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:consola}), w=dom.window, d=w.document;
    w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}});
    w.ResizeObserver=w.IntersectionObserver=class {observe(){} unobserve(){} disconnect(){}};
    w.HTMLImageElement.prototype.decode=async()=>{}; w.HTMLMediaElement.prototype.play=async()=>{}; w.HTMLMediaElement.prototype.pause=()=>{}; w.Element.prototype.scrollTo=()=>{}; w.scrollTo=()=>{};
    Object.defineProperty(d,'fonts',{value:{ready:Promise.resolve(),load:async()=>[]}});
    w.eval(js); await new Promise(r=>setTimeout(r,60)); assert.deepEqual(errores,[],`${p}: errores al arrancar`);
    const boton=d.querySelector('.cab__menu'); boton.click(); assert.equal(boton.getAttribute('aria-expanded'),'true'); assert(!d.querySelector('#menu').hidden);
    d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true})); assert.equal(boton.getAttribute('aria-expanded'),'false','Escape no cerró el menú');
    if (p==='index.html') {
        const tabs=[...d.querySelectorAll('[role="tab"]')]; tabs[2].click(); assert.equal(tabs[2].getAttribute('aria-selected'),'true'); assert.equal(tabs[0].getAttribute('aria-selected'),'false'); assert(d.querySelectorAll('.voz')[2].classList.contains('ver'));
        d.querySelector('[data-ir="-1"]').click(); assert.equal(tabs[1].getAttribute('aria-selected'),'true','La flecha no cambió de voz');
    }
    w.close();
}

// 5. Imágenes: mismas medidas y transparencia que el original.
const informe=JSON.parse(await fs.readFile('reports/build.json','utf8'));
await Promise.all(informe.images.map(async i=>{
    const [a,b]=await Promise.all([sharp(i.source).metadata(),sharp(i.output).metadata()]);
    assert.equal(b.format,'webp'); assert.equal(b.width,a.width); assert.equal(b.height,a.height);
    if (a.hasAlpha && !(await sharp(i.source).stats()).isOpaque) { assert(b.hasAlpha,`Transparencia perdida: ${i.source}`); const [x,y]=await Promise.all([i.source,i.output].map(f=>sharp(f).extractChannel('alpha').raw().toBuffer())); assert(x.equals(y),`Alfa modificada: ${i.source}`); }
}));
console.log(`OK: ${PAGINAS.length} páginas, ${datos.projects.length} proyectos, ${datos.brands.length} marcas, ${pedidos.size} recursos y ${informe.imageCount} imágenes verificadas.`);
