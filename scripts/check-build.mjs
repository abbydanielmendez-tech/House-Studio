/** Comprobaciones de compilación y comportamiento sin depender de servicios externos. */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { JSDOM } from 'jsdom';

const html=await fs.readFile('dist/index.html','utf8');
const js=await fs.readFile('dist/js/app.min.js','utf8');
const css=await fs.readFile('dist/css/app.min.css','utf8');
assert(!html.includes('__ASSET_VERSION__'),'Falta versionar el HTML');
const dom=new JSDOM(html,{url:'https://house.test',runScripts:'outside-only',pretendToBeVisual:true});
const w=dom.window,d=w.document;
w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}});
w.ResizeObserver=class {observe(){} disconnect(){}};
w.IntersectionObserver=class {observe(){} unobserve(){} disconnect(){}};
w.requestAnimationFrame=()=>1;w.cancelAnimationFrame=()=>{};
w.Range.prototype.getBoundingClientRect=()=>({right:500});
w.HTMLCanvasElement.prototype.getContext=()=>({setTransform(){},clearRect(){},beginPath(){},moveTo(){},quadraticCurveTo(){},fill(){},stroke(){},fillRect(){},arc(){},ellipse(){},createRadialGradient(){return {addColorStop(){}}}});
w.HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','');};
w.HTMLDialogElement.prototype.close=function(){this.removeAttribute('open');};
w.eval(js);
assert.equal(d.querySelector('h1').textContent,'PORTAFOLIO');
assert.equal(d.querySelectorAll('#projects .project').length,w.STUDIO.projects.length);
assert.equal(d.querySelectorAll('.brand-case').length,w.STUDIO.brands.length);
assert.equal(d.querySelectorAll('.ambient-mascot').length,0);
assert(!html.includes('__SITE_URL__'),'Quedó un __SITE_URL__ sin reemplazar');
assert(d.querySelector('meta[property="og:title"]'),'Faltan las etiquetas para compartir');
// Footer: enlaces "flip" con dos capas de letras (una letra por carácter) y nombre accesible; WhatsApp usa el número del sitio.
const flips=[...d.querySelectorAll('.footer-links .flip-link')];
assert.equal(flips.length,4);
for(const link of flips){
 const text=link.getAttribute('aria-label');assert(text);
 assert.equal(link.querySelectorAll('.flip-layer').length,2);
 for(const layer of link.querySelectorAll('.flip-layer')){assert.equal(layer.getAttribute('aria-hidden'),'true');assert.equal(layer.children.length,[...text].length);}
}
assert.equal(new URL(flips[0].href).hostname,'wa.me');
assert(d.querySelector('.footer-meta #year'),'Falta el año del pie');
// Menú desplegable de la cabecera: cerrado al inicio; el botón lo abre y cierra; elegir una opción lo cierra.
const menu=d.querySelector('[data-site-menu]'),menuButton=menu.querySelector('.menu-button');
assert.equal(menu.querySelectorAll('.menu-item a').length,4);
assert.equal(menuButton.getAttribute('aria-expanded'),'false');
menuButton.click();assert(menu.classList.contains('is-open'));assert.equal(menuButton.getAttribute('aria-expanded'),'true');
menu.querySelector('.menu-item a').click();assert(!menu.classList.contains('is-open'));
menuButton.click();menuButton.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));assert(!menu.classList.contains('is-open'));
assert(!d.querySelector('.nav-pill'),'Quedó la barra antigua');
assert.equal(d.querySelector('a[href="#proyectos"] sup').textContent,String(w.STUDIO.projects.length).padStart(2,'0'));
assert.equal(d.documentElement.dataset.theme,'dark');
d.querySelector('#theme-toggle').click();assert.equal(d.documentElement.dataset.theme,'light');
// Filtros de proyectos: al elegir una categoría quedan menos (o igual) tarjetas; "Todos" las devuelve todas.
const filterButtons=[...d.querySelectorAll('#project-filters [data-filter]')];
assert(filterButtons.length>=2);
const projectTotal=d.querySelectorAll('#projects .project').length;
filterButtons[1].click();const projectFiltered=d.querySelectorAll('#projects .project').length;assert(projectFiltered>0&&projectFiltered<=projectTotal);
filterButtons[0].click();assert.equal(d.querySelectorAll('#projects .project').length,projectTotal);
// Secciones retiradas: no deben quedar rastros en el HTML publicado.
for(const id of ['house-gallery','gallery','film-two','contacto','precios']) assert(!d.getElementById(id),`Quedó la sección #${id}`);
assert.equal(new URL(d.querySelector('.nav-contact').href).hostname,'wa.me');
// Ningún enlace interno puede apuntar a una sección que no existe.
for(const link of d.querySelectorAll('a[href^="#"]')){const id=link.getAttribute('href').slice(1);if(id)assert(d.getElementById(id),`Enlace roto: #${id}`);}
d.querySelector('[data-project]').click();assert(d.querySelector('#detail-dialog').open);
d.querySelector('.dialog-close').click();
// Casos de marca: cada botón que amplía una pieza (o un pastel) abre el visor.
for(const button of d.querySelectorAll('#brand-cases [data-brand]')) {
 button.click();assert(d.querySelector('#detail-dialog').open);d.querySelector('.dialog-close').click();
}
// Pestañas verticales: una pestaña y una diapositiva por pieza; al elegir otra cambian pestaña, diapositiva y botón "Ampliar".
for(const brand of w.STUDIO.brands) {
 const root=d.querySelector(`#marca-${brand.id} .vtabs`);
 const tabs=[...root.querySelectorAll('.vtab')],slides=[...root.querySelectorAll('.vslide')];
 assert.equal(tabs.length,brand.pieces.length);assert.equal(slides.length,brand.pieces.length);
 assert.equal(tabs[0].getAttribute('aria-selected'),'true');assert(slides[0].classList.contains('is-active'));
 tabs[1].click();
 assert.equal(tabs[1].getAttribute('aria-selected'),'true');assert.equal(tabs[0].getAttribute('aria-selected'),'false');
 assert(slides[1].classList.contains('is-active'));assert(slides[0].classList.contains('is-leaving'));
 assert.equal(root.querySelector('.vexpand').dataset.piece,brand.pieces[1].id);
 root.querySelector('.vprev').click();assert(slides[0].classList.contains('is-active'));
}
// Toda ruta local renderizada y cada recurso estático del HTML debe existir.
for(const el of d.querySelectorAll('img[src],script[src],link[href]')) {
 const ref=el.getAttribute('src')||el.getAttribute('href');
 if(/^(https?:|#)/.test(ref))continue;
 await fs.access(path.join('dist',ref.split('?')[0]));
}
assert.equal(d.querySelectorAll('link[rel="stylesheet"]').length,1);
assert.equal(d.querySelectorAll('script[src]').length,1);
// Página de oferta: enlazada desde el menú, sin scripts externos, con recursos existentes y WhatsApp con mensaje.
assert(d.querySelector('.menu-item a[href="arreglo-web/"]'),'Falta el enlace a la oferta en el menú');
const offerHtml=await fs.readFile('dist/arreglo-web/index.html','utf8');
assert(!/__ASSET_VERSION__|__SITE_URL__/.test(offerHtml),'Quedó una marca sin reemplazar en la oferta');
const offer=new JSDOM(offerHtml).window.document;
assert.equal(offer.querySelectorAll('script[src]').length,0);
assert.equal(offer.querySelectorAll('.plan').length,3);
for(const el of offer.querySelectorAll('img[src],link[href]')) await fs.access(path.join('dist/arreglo-web',(el.getAttribute('src')||el.getAttribute('href')).split('?')[0]));
for(const link of offer.querySelectorAll('a[href*="wa.me"]')) assert(new URL(link.href).searchParams.get('text'),'WhatsApp sin mensaje');
for(const link of offer.querySelectorAll('a[href^="#"]')) assert(offer.querySelector(link.getAttribute('href')),'Ancla rota en la oferta');
for(const link of offer.querySelectorAll('a[href^="../#"]')) assert(d.querySelector(link.getAttribute('href').slice(3)),'Ancla rota hacia el portafolio');
// Parallax: escenas con capas de profundidad conocida; ninguna capa usa un elemento que ya anima `translate`.
const scenes=[...d.querySelectorAll('[data-parallax-scene]')],depths=Object.keys(w.HSParallax.depths);
assert.equal(scenes.length,5+w.STUDIO.brands.length,'Cambió la cantidad de escenas de parallax');
for(const scene of scenes) assert(scene.querySelector('[data-parallax]'),'Escena de parallax sin capas');
for(const layer of d.querySelectorAll('[data-parallax]')) {
 assert(depths.includes(layer.dataset.parallax),`Profundidad desconocida: ${layer.dataset.parallax}`);
 assert(layer.closest('[data-parallax-scene]'),'Capa de parallax fuera de una escena');
 assert(!layer.matches('.scroll-reveal,.projects-carousel,.section-head,.film-layout,.hero-cta,.hero-cta-arrow'),'Capa sobre un elemento que ya usa translate');
}
const report=JSON.parse(await fs.readFile('reports/build.json','utf8'));
for (const image of report.images) {
 const [before,after]=await Promise.all([sharp(image.source).metadata(),sharp(image.output).metadata()]);
 assert.equal(after.format,'webp');
 assert.equal(after.width,before.width);assert.equal(after.height,before.height);
 if(before.hasAlpha && !(await sharp(image.source).stats()).isOpaque) {
  assert(after.hasAlpha,`Transparencia perdida: ${image.source}`);
  const a=await sharp(image.source).extractChannel('alpha').raw().toBuffer();
  const b=await sharp(image.output).extractChannel('alpha').raw().toBuffer();
  assert(a.equals(b),`Alfa modificada: ${image.source}`);
 }
}
// Sistema editorial: tipografías propias publicadas, sin serif ni monoespaciada heredadas y sin cursivas.
for (const weight of [300,400,500]) await fs.access(`dist/assets/fonts/lemon-milk-${weight}.otf`);
assert(css.includes('Lemon Milk'),'Falta la tipografía de títulos');
assert(!/Georgia|Courier/.test(css),'Quedó una tipografía heredada (Georgia o Courier)');
assert(!/font-style:\s*italic|font:\s*italic/.test(css),'Quedó una cursiva');
// Caso de estudio: ficha, pasos numerados y paso al siguiente caso sin cerrar la ventana.
d.querySelector('#projects [data-project]').click();
const dialogBox=d.querySelector('#detail-dialog');
assert(dialogBox.open);
assert.equal(d.querySelectorAll('#dialog-content .cs-meta dt').length,3);
assert.equal(d.querySelectorAll('#dialog-content .cs-steps li').length,w.STUDIO.projects[0].story.length);
const firstTitle=d.querySelector('#dialog-content h2').textContent;
d.querySelector('#dialog-content .cs-next').click();
assert(dialogBox.open,'El siguiente caso cerró la ventana');
assert.equal(d.querySelector('#dialog-content h2').textContent,w.STUDIO.projects[1].title);
assert.notEqual(firstTitle,w.STUDIO.projects[1].title);
// Detrás de la ficha, el carrusel la acompaña: al cerrar, la imagen vuelve a la tarjeta del proyecto que se estaba viendo.
assert.equal(d.querySelector('#projects .project.is-active .project-cover').dataset.project,w.STUDIO.projects[1].id);
d.querySelector('.dialog-close').click();
assert(!dialogBox.open,'La ficha no se cerró en el acto');
d.querySelector('.carousel-dot').click();
// Un proyecto sin dirección pública no muestra enlaces vacíos, ni en la tarjeta ni en su ficha.
// Las fichas se recorren con "Siguiente proyecto": un clic en una tarjeta que no está al centro solo mueve el carrusel.
d.querySelector('#projects .story-button').click();
for (const project of w.STUDIO.projects) {
 const card=d.querySelector(`#projects .story-button[data-project="${project.id}"]`).parentElement,links=project.url?1:0;
 assert.equal(card.querySelectorAll('a').length,links,`Enlace de la tarjeta: ${project.id}`);
 assert.equal(d.querySelector('#dialog-content h2').textContent,project.title);
 assert.equal(d.querySelectorAll('#dialog-content .cs-foot a').length,links,`Enlace de la ficha: ${project.id}`);
 d.querySelector('#dialog-content .cs-next').click();
}
d.querySelector('.dialog-close').click();
// El mono de puntos: lienzo, mapa y papel, con la pieza original debajo por si algo falla.
const dots=d.querySelector('#film-one .film-dots');
assert(dots,'Falta el lienzo del mono');assert.equal(dots.getAttribute('aria-hidden'),'true');
for(const file of [dots.dataset.src,d.querySelector('#film-one .film-blank').dataset.src]) await fs.access(path.join('dist',file));
assert(d.querySelector('#film-one .film-paper img').alt,'La pieza original perdió su descripción');
// Cada tarjeta del carrusel lleva su número y su color para el halo.
assert.equal(d.querySelectorAll('#projects .project .cs-index').length,w.STUDIO.projects.length);
for (const card of d.querySelectorAll('#projects .project')) assert(/^#[0-9a-f]{6}$/i.test(card.dataset.color));
console.log(`OK: ${w.STUDIO.projects.length} proyectos y casos de estudio, branding, filtros, modales, tema, tipografías, 1 CSS, 1 JS y ${report.imageCount} imágenes WebP verificadas.`);
w.close();
