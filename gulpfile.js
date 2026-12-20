/** HOUSE-STUDIO · GULP 5
 * npm run dev   → compila, abre el servidor y observa los cambios.
 * npm run build → genera dist/ con CSS/JS minificados e imágenes WebP.
 * Editá src/. dist/ es una salida regenerable, nunca tu carpeta de trabajo.
 */
import gulp from 'gulp';
import * as sass from 'sass';
import sharp from 'sharp';
import { minify } from 'terser';
import browserSync from 'browser-sync';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createHash } from 'node:crypto';

const { series, parallel, watch } = gulp;
const server = browserSync.create();
let production = true;
const JS_FILES = ['base.js','cabecera.js','cursor.js','viaje.js','marcos.js','tablas.js','proceso.js','voces.js','preguntas.js','piezas.js','caso.js','pie.js'];
// Librerías de movimiento: GSAP (licencia gratuita de GSAP) y Lenis (MIT). Van antes del código propio.
const VENDOR = ['node_modules/gsap/dist/gsap.min.js','node_modules/lenis/dist/lenis.min.js'];
// WhatsApp del estudio: se escribe una sola vez y llega a todas las páginas.
const WA = 'https://wa.me/50662395171';
const WA_PROYECTO = `${WA}?text=${encodeURIComponent('Hola Abby, quiero empezar un proyecto.')}`;
const IMAGE_ROOT = 'src/images';
// Imágenes con transparencia: se conservan sin pérdida mientras pesen poco. Si el WebP sin pérdida pasa de este límite
// (fotos o ilustraciones grandes) el color se guarda con pérdida y la transparencia (los bordes) queda idéntica.
const LOSSLESS_ALPHA_MAX = 300 * 1024;
// Dirección pública del sitio, sin barra final (ej. 'https://house-studio.com'). Alimenta las etiquetas para
// compartir (og:url, og:image). También puede venir de la variable de entorno SITE_URL. Vacío = no se publican.
const SITE_URL = process.env.SITE_URL || 'https://house-studio.netlify.app';
const imageCache = new Map();
let imageReport = [];
let missingCaptures = [];

// 1. Utilidades pequeñas: recorren carpetas y escriben creando directorios.
async function filesIn(directory) {
    const entries = await fs.readdir(directory, {withFileTypes:true});
    const files = await Promise.all(entries.map(entry => {
        const location = path.join(directory,entry.name);
        return entry.isDirectory() ? filesIn(location) : [location];
    }));
    return files.flat().sort();
}
async function write(file, content) {
    await fs.mkdir(path.dirname(file),{recursive:true});
    await fs.writeFile(file,content);
}
async function exists(file) { try { await fs.access(file); return true; } catch { return false; } }

// 2. Limpiar SOLO la salida generada. src/ nunca se borra.
export async function clean() {
    await fs.rm('dist',{recursive:true,force:true});
    imageCache.clear();
}

// 3. Sass moderno con @use. Un CSS de salida, con mapas únicamente en desarrollo.
export async function styles() {
    const result = sass.compile('src/scss/app.scss', {
        style: production ? 'compressed' : 'expanded',
        sourceMap: !production,
        sourceMapIncludeSources: !production,
        charset: false,
    });
    let css = result.css;
    if (!production) {
        await write('dist/css/app.min.css.map',JSON.stringify(result.sourceMap));
        css += '\n/*# sourceMappingURL=app.min.css.map */';
    }
    await write('dist/css/app.min.css',css);
    // Página de oferta /arreglo-web/: hoja aparte para que abra rápido desde WhatsApp.
    const offer=sass.compile('src/scss/arreglo-web.scss',{style:production?'compressed':'expanded',charset:false});
    await write('dist/css/arreglo-web.min.css',offer.css);
}

// 4. Imágenes. Los PNG con transparencia se convierten SIN pérdida, preservando alfa.
// Las fotografías/opacas usan WebP calidad 88. No se cambian las dimensiones.
// WebP existentes se copian sin recomprimir. Concurrencia limitada a 3 imágenes.
export async function images() {
    const originals = (await filesIn(IMAGE_ROOT)).filter(file => /\.(png|jpe?g|webp)$/i.test(file));
    const jobs = originals.map(input => ({input,output:path.join('dist/assets',path.relative(IMAGE_ROOT,input).replace(/\.(png|jpe?g)$/i,'.webp'))}));
    const destinations = jobs.map(job => job.output.toLowerCase());
    if (new Set(destinations).size !== destinations.length) throw new Error('Dos imágenes producirían el mismo WebP: usá nombres distintos.');
    imageReport=[];
    let cursor=0;
    async function worker() {
        while (cursor < jobs.length) {
            const {input,output}=jobs[cursor++];
            const stat=await fs.stat(input);
            const signature=`${stat.size}:${stat.mtimeMs}`;
            const cached=imageCache.get(input);
            if (cached?.signature===signature && await exists(output)) {imageReport.push(cached.report);continue;}
            await fs.mkdir(path.dirname(output),{recursive:true});
            const metadata=await sharp(input).metadata();
            const transparent=metadata.hasAlpha && !(await sharp(input).stats()).isOpaque;
            if (/\.webp$/i.test(input)) await fs.copyFile(input,output);
            else if (transparent) {
                const lossless=await sharp(input).rotate().webp({lossless:true,effort:5}).toBuffer();
                if (lossless.length<=LOSSLESS_ALPHA_MAX) await fs.writeFile(output,lossless);
                else await sharp(input).rotate().webp({quality:86,effort:5,alphaQuality:100}).toFile(output);
            }
            else await sharp(input).rotate().webp({quality:88,effort:5,alphaQuality:100}).toFile(output);
            // Miniatura de 800 px para paneles y tarjetas. Los mundos ya vienen en dos tamaños.
            const rel=path.relative(IMAGE_ROOT,output.replace(/^dist[\\/]assets/,IMAGE_ROOT));
            if (!/^mundos[\\/]/.test(rel)) {
                const small=path.join('dist/assets/chicas',rel);
                await fs.mkdir(path.dirname(small),{recursive:true});
                await sharp(input).rotate().resize({width:800,withoutEnlargement:true}).webp({quality:80,effort:5}).toFile(small);
            }
            const report={source:input,output,originalBytes:stat.size,webpBytes:(await fs.stat(output)).size,alpha:!!transparent};
            imageReport.push(report);imageCache.set(input,{signature,report});
        }
    }
    await Promise.all(Array.from({length:Math.min(3,jobs.length)},worker));
    // Elimina WebP huérfanos cuando borrás o renombrás un original en desarrollo.
    const wanted=new Set(jobs.map(job=>path.resolve(job.output)));
    if (await exists('dist/assets')) for (const file of await filesIn('dist/assets')) {
        if (/\.webp$/i.test(file) && !/assets[\\/]chicas[\\/]/.test(file) && !wanted.has(path.resolve(file))) await fs.unlink(file);
    }
    imageReport.sort((a,b)=>a.source.localeCompare(b.source));
}

// 5. Videos opcionales. Se copian, no se convierten a WebP (son formatos distintos).
export async function videos() {
    await fs.rm('dist/assets/videos',{recursive:true,force:true});
    await fs.mkdir('src/videos',{recursive:true});
    await fs.cp('src/videos','dist/assets/videos',{recursive:true,filter:source=>!source.endsWith('.gitkeep')});
}

// 5b. Imagen para compartir el enlace (src/social → dist/assets). Es JPG a propósito: algunas apps no leen WebP en la vista previa.
export async function social() {
    await fs.mkdir('src/social',{recursive:true});
    await fs.mkdir('dist/assets',{recursive:true});   // recursive: no falla si images/videos ya la crearon en paralelo
    for (const file of await fs.readdir('src/social')) {
        if (file!=='.gitkeep') await fs.copyFile(path.join('src/social',file),path.join('dist/assets',file));
    }
}

// 5c. Tipografías propias (src/fonts → dist/assets/fonts). Solo se publican los archivos de fuente, no la licencia.
export async function fonts() {
    await fs.rm('dist/assets/fonts',{recursive:true,force:true});
    await fs.mkdir('dist/assets/fonts',{recursive:true});
    for (const file of await fs.readdir('src/fonts')) {
        if (/\.(woff2?|otf|ttf)$/i.test(file)) await fs.copyFile(path.join('src/fonts',file),path.join('dist/assets/fonts',file));
    }
}

// 6. JavaScript: un solo paquete. El orden importa: base.js define lo que usan los demás.
export async function scripts() {
    const sources={};
    for (const file of VENDOR) sources[path.basename(file)]=(await fs.readFile(file,'utf8')).replace(/\/\/# sourceMappingURL=.*/,'');
    for (const name of JS_FILES) sources[name]=await fs.readFile(`src/js/${name}`,'utf8');
    if (production) {
        const result=await minify(sources,{compress:true,mangle:true,format:{comments:/^!|license/i}});
        await write('dist/js/app.min.js',result.code);
    } else {
        await write('dist/js/app.min.js',Object.entries(sources).map(([name,code])=>`\n/* ARCHIVO: ${name} */\n${code}\n;`).join('\n'));
    }
}

// 6b. Catálogo (src/js/data.js) y avisos de capturas que faltan.
async function catalogo() {
    const sandbox={window:{}};
    vm.runInNewContext(await fs.readFile('src/js/data.js','utf8'),sandbox,{timeout:1000});
    const datos=sandbox.window.STUDIO; missingCaptures=[];
    for (const p of datos.projects) if (!p.image || !await exists(`dist/${p.image}`)) { missingCaptures.push(p.image||p.id); p.image=''; }
    if (missingCaptures.length) console.warn(`Capturas pendientes: ${missingCaptures.join(', ')}`);
    return datos;
}

// 6c. Plantillas: convierten el catálogo en HTML. Todo queda escrito en la página, para buscadores y sin JavaScript.
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const fuera=url=>/^https?:/.test(url)?' target="_blank" rel="noopener noreferrer"':'';
const letras=s=>[...s].map((l,i)=>`<i style="--i:${i}">${esc(l)}</i>`).join('');
const chica=ruta=>ruta.replace(/^assets\//,'assets/chicas/');
const plantillas={
    mundos:d=>d.mundos.map((m,i)=>`
                        <article class="mundo${i?'':' mundo--uno'}" id="mundo-${m.id}" data-tema="${m.tema}">
                            <div class="mundo__foto"><picture><source media="(orientation:portrait)" srcset="assets/mundos/${m.id}-v-720.webp 720w, assets/mundos/${m.id}-v.webp 1080w" sizes="110vw" /><img src="assets/mundos/${m.id}-h-1400.webp" srcset="assets/mundos/${m.id}-h-1400.webp 1400w, assets/mundos/${m.id}-h.webp 2400w" sizes="100vw" width="2400" height="1350" alt="${esc(m.alt)}"${i?' decoding="async"':' fetchpriority="high"'} /></picture></div>
                            <a class="mundo__enlace" href="${esc(m.url)}"${fuera(m.url)} data-cursor="Ver ${esc(m.nombre)}" aria-label="${esc(m.nombre)}: ${esc(m.tipo)}. ${fuera(m.url)?'Abrir el sitio':'Ver la ficha'}"></a>
                            <div class="ficha">
                                <div class="ficha__dato" style="--velo:${m.velo}"><span class="ficha__captura"><img src="assets/chicas/${m.captura}.webp" width="800" height="455" alt="" loading="lazy" decoding="async" /></span><p><b>${esc(m.tipo)}</b><span>${esc(m.texto)}</span></p></div>
                                <h2 class="nombre${m.nombre.length>8?' nombre--largo':''}" aria-label="${esc(m.nombre)}">${letras(m.nombre)}</h2>
                            </div>
                        </article>`).join(''),
    'lista-mundos':d=>d.mundos.map((m,i)=>`<li><button type="button" data-mundo="${i}"${i?'':' class="ver"'}><b>${esc(m.nombre)}</b><span>${esc(m.tipo)}</span></button></li>`).join(''),
    'voces-pestanas':d=>d.voces.map((v,i)=>`<button type="button" role="tab" id="pestana-${v.id}" aria-controls="voz-${v.id}" aria-selected="${!i}"${i?' tabindex="-1"':''}>${esc(v.nombre)}</button>`).join(''),
    voces:d=>d.voces.map((v,i)=>`
                    <div class="voz${i?'':' ver'}${v.oscuro?' voz--oscura':''}" role="tabpanel" id="voz-${v.id}" aria-labelledby="pestana-${v.id}" style="--c:${v.color}"><img src="assets/mundos/retrato-${v.id}.webp" width="1800" height="1300" alt="" loading="lazy" decoding="async" /><div class="voz__txt"><p class="voz__frase">${esc(v.frase)}</p><p class="voz__pie"><b>${esc(v.proyecto)}</b><span>${esc(v.detalle)}</span></p></div></div>`).join(''),
    piezas:d=>d.piezas.map(([marca,pieza],i)=>{ const b=d.brands.find(x=>x.id===marca),p=b.pieces.find(x=>x.id===pieza); return `<li><a href="proyectos/#marca-${b.id}" data-foto="${esc(p.image)}"><img src="${esc(chica(p.image))}" width="800" height="600" alt="" loading="lazy" decoding="async" /><span>${esc(b.name)}</span><b>${esc(p.title)}</b></a></li>`; }).join(''),
    fichas:d=>[...d.projects].reverse().map(p=>`
                    <article class="fila" id="${esc(p.id)}"><details>
                        <summary data-foto="../${chica(esc(p.image))}"><b>${esc(p.title)}</b><span>${esc(p.label)}</span><em>${esc(p.tech.slice(0,3).join(', ')||'Contenido y SEO')}</em></summary>
                        <div class="fila__mas"><div class="fila__caja">
                            <figure><img src="../${chica(esc(p.image))}" srcset="../${chica(esc(p.image))} 800w, ../${esc(p.image)} 1896w" sizes="(max-width:800px) 100vw, 56vw" width="1896" height="1078" alt="Captura de ${esc(p.title)}" loading="lazy" decoding="async" /></figure>
                            <div class="fila__txt"><p class="fila__frase">${esc(p.summary)}</p><dl>${p.story.map(s=>`<div><dt>${esc(s.title)}</dt><dd>${esc(s.text)}</dd></div>`).join('')}</dl>${p.tech.length?`<p class="fila__tec">${p.tech.map(esc).join(', ')}</p>`:''}${p.url?`<p class="fila__botones"><a class="boton" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">Visitar el sitio</a>${p.caso?`<a class="boton boton--linea" href="__BASE__${esc(p.caso)}">Ver el backend</a>`:''}</p>`:'<p class="fila__pronto">Todavía no está en línea.</p>'}</div>
                        </div></div>
                    </details></article>`).join(''),
    marcas:d=>d.brands.map(b=>`
                <article class="marca-caso" id="marca-${esc(b.id)}"><header><h3>${esc(b.name)}</h3><p>${esc(b.intro.replace(/^./,c=>c.toUpperCase()))}</p><ul class="paleta">${b.palette.map(c=>`<li style="--c:${esc(c.color)}"><span>${esc(c.name)}</span></li>`).join('')}</ul></header>
                    <div class="tira" tabindex="0" role="region" aria-label="Piezas de ${esc(b.name)}">${b.pieces.map(p=>`<figure>${p.mascots?`<div class="trio">${b.mascots.map((m,i)=>`<img src="../${chica(esc(m.image))}" width="800" height="800" alt="${esc(m.name)}" style="background:${b.palette[[0,3,2][i%3]].color}" loading="lazy" decoding="async" />`).join('')}</div>`:`<img src="../${chica(esc(p.image))}" alt="${esc(p.title)}" loading="lazy" decoding="async" />`}<figcaption><b>${esc(p.title)}</b><span>${esc(p.description)}</span></figcaption></figure>`).join('')}</div></article>`).join(''),
};

const partes={};

// 7a. Una página: inserta las partes repetidas y las plantillas, y completa la versión de sus recursos y las etiquetas para compartir.
async function renderPage(input,destination,hash,datos) {
    const base=path.relative(path.dirname(destination),'dist').replaceAll('\\','/');
    let page=await fs.readFile(input,'utf8');
    for (const [marca,nombre] of page.matchAll(/<!--parte:([\w-]+)-->/g)) page=page.replace(marca,()=>partes[nombre]);
    for (const [nombre,fn] of Object.entries(plantillas)) if (page.includes(`<!--${nombre}-->`)) page=page.replace(`<!--${nombre}-->`,()=>fn(datos));
    // Toda imagen lleva sus medidas reales: el navegador le guarda el lugar y nada salta al cargar.
    for (const [img,ruta] of page.matchAll(/<img src="(?:\.\.\/)*(assets\/[^"]+)"(?![^>]*\bwidth=)[^>]*>/g)) {
        const {width,height}=await sharp(path.join('dist',ruta)).metadata();
        page=page.replace(img,img.replace('<img ',`<img width="${width}" height="${height}" `));
    }
    // Mona Sans no trae el signo de colón: en el cuerpo se dibuja con su misma letra, y queda escrito para quien lee con voz.
    const cuerpo=page.indexOf('<body'); page=page.slice(0,cuerpo)+page.slice(cuerpo).replace(/₡(?=\d)/g,'<span class="oculto">₡</span><svg class="colon" aria-hidden="true"><use href="#colon"/></svg>');
    page=page.replaceAll('__BASE__',base?`${base}/`:'./').replaceAll('__WA_PROYECTO__',WA_PROYECTO).replaceAll('__WA__',WA).replaceAll('__ASSET_VERSION__',hash);
    // Etiquetas para compartir: necesitan URL absolutas. Sin SITE_URL se quita el bloque (mejor nada que un enlace roto).
    const site=SITE_URL.trim().replace(/\/+$/,'');
    if (site) page=page.replaceAll('__SITE_URL__',site).replace(/[ \t]*<!--\/?social-url-->\r?\n/g,'');
    else page=page.replace(/[ \t]*<!--social-url-->[\s\S]*?<!--\/social-url-->\r?\n/,'');
    await write(destination,page);
}

// 7. HTML: versión derivada del contenido para que el navegador actualice CSS y JS.
export async function html() {
    const css=await fs.readFile('dist/css/app.min.css');
    const js=await fs.readFile('dist/js/app.min.js');
    const hash=createHash('sha256').update(css).update(js).digest('hex').slice(0,12);
    const offerHash=createHash('sha256').update(await fs.readFile('dist/css/arreglo-web.min.css')).digest('hex').slice(0,12);
    const datos=await catalogo();
    for (const file of await fs.readdir('src/partes')) partes[path.basename(file,'.html')]=(await fs.readFile(path.join('src/partes',file),'utf8')).trim();
    await renderPage('src/index.html','dist/index.html',hash,datos);
    await renderPage('src/proyectos.html','dist/proyectos/index.html',hash,datos);
    await renderPage('src/auren.html','dist/proyectos/auren/index.html',hash,datos);
    await renderPage('src/arreglo-web.html','dist/arreglo-web/index.html',offerHash,datos);
    if (!SITE_URL.trim()) console.warn('SITE_URL vacío: la vista previa al compartir saldrá sin imagen. Define SITE_URL en gulpfile.js y recompila.');
    // Caché del navegador (Netlify lee dist/_headers). CSS y JS llevan ?v=<hash>: cambian de URL
    // cuando cambia su contenido, así que pueden cachearse un año. Las imágenes conservan su nombre:
    // un día fresco y hasta una semana mientras se revalida en segundo plano.
    await write('dist/_headers',[
        '/css/*','  Cache-Control: public, max-age=31536000, immutable',
        '/js/*','  Cache-Control: public, max-age=31536000, immutable',
        '/assets/*','  Cache-Control: public, max-age=86400, stale-while-revalidate=604800',''
    ].join('\n'));
}

// 8. Informe: pesos antes/después y capturas todavía pendientes.
export async function report() {
    const original=imageReport.reduce((sum,item)=>sum+item.originalBytes,0);
    const webp=imageReport.reduce((sum,item)=>sum+item.webpBytes,0);
    const baseline=JSON.parse(await fs.readFile('scripts/baseline.json','utf8'));
    const codeBytes=(await fs.stat('dist/css/app.min.css')).size+(await fs.stat('dist/js/app.min.js')).size;
    const data={mode:production?'production':'development',imageCount:imageReport.length,originalImageBytes:original,webpBytes:webp,imageSavingPercent:Number(((1-webp/original)*100).toFixed(1)),originalCodeBytes:baseline.codeBytes,codeBytes,missingCaptures,images:imageReport};
    await write('reports/build.json',JSON.stringify(data,null,2));
    console.log(`WebP: ${(original/1048576).toFixed(2)} → ${(webp/1048576).toFixed(2)} MiB (${data.imageSavingPercent}% menos).`);
}

function productionMode(done) {production=true;done();}
function developmentMode(done) {production=false;done();}
// Dependencia explícita: html espera a images para comprobar las capturas.
const compile=series(clean,parallel(styles,images,videos,social,fonts),scripts,html,report);
export const build=series(productionMode,compile);

// 9. Servidor local y recarga. Gulp espera a que termine una tarea antes de repetirla.
function serve(done) {
    server.init({server:{baseDir:'dist'},host:'localhost',open:false,notify:false,port:3000},done);
}
function reload(done) {server.reload();done();}
function observe() {
    // Una sola cola evita que un cambio simultáneo de HTML/JS/imagen se pise.
    watch(['src/**/*'],{delay:250},series(parallel(styles,images,videos,social,fonts),scripts,html,report,reload));
}
export const dev=series(developmentMode,compile,serve,observe);
export default dev;
