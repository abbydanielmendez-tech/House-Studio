# House-Studio · SASS + Gulp

Portafolio de Abby Mendez Alvarez. Hero con video de fondo y animaciones con anime.js, la intro del televisor, las franjas marino y los casos de branding.

## Empezar en Visual Studio Code

1. Descomprimí el ZIP y abrí **la carpeta que contiene package.json** en VS Code.
2. Abrí Terminal → Nueva terminal. Los comandos funcionan en PowerShell, Git Bash y terminales Unix.
3. Comprobá Node.js con `node -v`. Este proyecto requiere Node **20.19.0 o superior**.
4. Instalá las dependencias exactas del archivo de bloqueo:

```sh
npm install        # instala también animejs (ya está en package.json); usá "npm install" y no "npm ci" la primera vez para que se actualice package-lock.json
```

5. Iniciá el trabajo diario:

```sh
npm run dev
```

6. Abrí `http://localhost:3000`. Al guardar HTML, SASS, JS o imágenes, Gulp recompila y BrowserSync recarga la página.
7. Para cerrar el servidor, presioná **Ctrl+C**.

No necesitás instalar Gulp globalmente ni usar Live Sass Compiler. Evitá abrir el HTML de `src/` directamente: referencia las salidas que genera Gulp.

## Qué editar

| Ruta | Responsabilidad |
| --- | --- |
| `src/index.html` | Estructura, textos fijos y pantalla de carga. |
| `src/scss/app.scss` | Orden de los módulos `@use` (**el orden es la cascada CSS**). |
| `src/scss/abstracts/_tokens.scss` | Mapas Sass de la paleta nocturna y clara. |
| `src/scss/base/` | Variables originales, reinicio, tipografía y movimiento heredado. |
| `src/scss/layout/` | Contenedor, cabecera, encabezado de sección y pie. |
| `src/scss/components/` | Un archivo por componente: proyectos, filtros, pestañas verticales (`_vertical-tabs`), contacto, modal, marquee, branding… `_hover-fx` reúne los hovers, `_press` la respuesta al presionar y `_film-dots` el banner del mono. |
| `src/scss/scenes/` | Intro (`_intro`, `_intro-3d`), hero con video (`_hero`) y hero antiguo (`_hero-legacy*`). |
| `src/scss/layers/` | Capas que sobrescriben a las anteriores: `_responsive`, `_atmosphere` (emite las paletas) y `_editorial` (**acabado visual vigente**). |
| `src/js/data.js` | Proyectos, tecnologías, historias y piezas de marca. |
| `src/js/motion.js` | Base de movimiento: el resorte que comparten el carrusel, el imán y la tarjeta del hero, y `<html data-input>` (teclado o puntero). Se carga primero. |
| `src/js/detail-motion.js` | Movimiento de la ficha: la portada viaja del carrusel a la ventana y vuelve, y el paso a "Siguiente proyecto". |
| `src/js/dot-art.js` | El mono de puntos del banner (WebGL). |
| `src/js/vertical-tabs.js` | Pestañas verticales de los casos de marca: estado, avance automático y pausas (ver abajo). Se carga antes de `script.js`. |
| `src/js/site-menu.js` | Menú desplegable de la cabecera (abre/cierra y accesibilidad). Se carga antes de `script.js`. |
| `src/js/flip-links.js` | Prepara las letras de los enlaces grandes del pie (efecto "flip"). Se carga antes de `script.js`. |
| `src/js/script.js` | Proyectos, casos de marca, filtros, ventanas, tema y efectos generales. |
| `src/js/hero.js` | Hero: video de fondo (versión liviana en pantallas chicas, pausa fuera de pantalla), entrada con anime.js, tarjeta de proyectos que cambia sola y integración con el scroll. Expone `window.HSMotion` ({ tween, count }) para animar otras partes. |
| `src/js/projects-carousel.js` | Carrusel de proyectos: arrastre 1:1 con inercia, puntos, flechas, teclado y avance automático (cada 10 s). |
| `src/js/perf-meter.js` | Medidor de fps (solo con `?fps` en la URL). |
| `src/js/interactions.js` | Efecto imán en los botones principales e inclinación de la tarjeta del hero, los dos con resortes. |
| `src/scss/layers/_editorial.scss` | Sistema visual: tipografías, paleta aplicada, ritmo de secciones, cabecera fija, proyectos, casos de estudio, marcas y estados. |
| `src/fonts/` | Lemon Milk (títulos). El build la publica en `dist/assets/fonts/`. |
| `src/js/intro.js` | Secuencia de carga, casetes arrastrables, lámpara, polvo y evento que inicia el hero. |
| `src/images/` | Imágenes originales PNG, JPG, JPEG o WebP, con subcarpetas. |
| `src/videos/` | Videos opcionales, copiados a `dist/assets/videos/`. |
| `gulpfile.js` | Tareas de compilación, imágenes, informe y servidor. |
| `dist/` | Resultado listo para publicar. **No editar a mano**. |
| `reports/build.json` | Pesos antes/después y capturas pendientes; se regenera. |

Los comentarios explican las responsabilidades de cada módulo. La separación conserva el orden CSS del diseño aprobado; los estilos de atmósfera se aplican después de la base. Los archivos `scenes/_hero-legacy*.scss` y `components/_typewriter.scss` conservan reglas del hero y del título antiguos; ya no tienen elementos en el HTML, pero no los borres sin revisar sus selectores y comprobar el resultado.

## Sistema editorial (identidad visual)

Todo el acabado vive en `src/scss/layers/_editorial.scss`, la última capa antes de `_polish`. Si algo se ve distinto de lo esperado, empezá a buscar ahí.

- **Color:** monocromo. Las paletas están en `abstracts/_tokens.scss` (`$night` y `$day`). Los nombres de variables son heredados: `--cream` es el fondo, `--ink` el texto y `--blue` el "acento", que en este sistema es el propio color del texto. El color lo aportan los proyectos (campo `color` de `data.js`, que tiñe muy suave el fondo del carrusel) y las marcas.
- **Tipografías:** dos familias. Lemon Milk (solo mayúsculas; pesos 300, 400 y 500 en `src/fonts/`, que el build copia a `dist/assets/fonts/`) para títulos, subtítulos, etiquetas y el logo. La fuente del sistema (San Francisco, Segoe UI o Roboto) para leer. Se cambian con `--font-display` y `--font-text`. No hay cursivas: el énfasis (`<em>`) usa el peso Light y el gris secundario.
- **Licencia de Lemon Milk:** gratis para uso personal. Para uso comercial su autor pide una donación (ver `src/fonts/LEMON-MILK-LICENCIA.txt`).
- **Ritmo:** cada sección abre con una línea fina, la etiqueta numerada y el título. Separación vertical: `--space-section`.
- **Cabecera:** fija. Sobre el hero es transparente; al pasarlo toma el fondo del tema, se esconde al bajar y vuelve al subir. La línea inferior muestra el avance de la lectura. El menú marca la sección en pantalla. Lógica en `js/site-menu.js`.
- **Proyectos:** cada tarjeta muestra su número (`01 / 13`), y debajo del carrusel aparece "Siguiente: …". Con mouse, un cursor circular indica "ARRASTRA" o "VER PROYECTO". El botón "Ver proyecto" abre una ficha con disciplina, herramientas, sitio, captura, proceso en pasos numerados y "Siguiente proyecto", que pasa al próximo sin cerrar la ventana. Todo sale de `data.js` (`projectDetail()` en `script.js`).
- **Carga de imágenes:** las portadas y galerías aparecen con un fundido al terminar de cargar (clase `.is-loaded`). Sin JavaScript se ven siempre.

## Parallax por capas

Un solo motor (`src/js/parallax.js`, sin librerías) mueve las capas con el scroll y el cursor. Se configura desde el HTML:

- `data-parallax-scene` marca una escena (el hero usa `data-parallax-scene="top"`, que empieza en reposo).
- `data-parallax="back | deep | mid | near | front"` marca una capa y su profundidad. Los valores de cada una están en `DEPTHS`, al inicio de `parallax.js`: `y` es el recorrido con el scroll y `cursor` la respuesta al mouse, en px.
- Para ajustar una capa suelta: `data-parallax-y`, `data-parallax-small` (recorrido hasta 900 px, donde las columnas se apilan), `data-parallax-cursor` (0 = no reacciona al mouse) y `data-parallax-tilt` (grados).

| Escena | Capas, de lejos a cerca |
| --- | --- |
| Hero | video, bruma de luz (`.hero-haze`), cifras, botones, tarjeta |
| Proyectos | halo del color del proyecto; cada captura se desliza dentro de su marco (`PEEK` en `projects-carousel.js`) |
| Banner | resplandor (`.film-glow`), marco, imagen interior, título |
| Marcas | fondo desenfocado y pieza |
| Títulos de sección | número gigante en contorno (`.section-ghost`), título y texto de apoyo |

- **Pantallas:** tablet conserva el 85 % de la profundidad y celular el 70 % (`TABLET` y `PHONE`). Sin mouse no hay respuesta al cursor.
- **Movimiento reducido:** si el sistema lo pide, el parallax no arranca, aunque `data-motion="on"` mantenga las demás animaciones.
- **Para no romper animaciones:** el motor escribe `translate` y `rotate`. No pongas una capa en un elemento que ya use `translate` (`.scroll-reveal`, botones con imán); usá un hijo.
- **Contenido nuevo:** si agregas escenas con JavaScript, llama a `HSParallax.refresh()`. `HSParallax.destroy()` lo apaga y limpia todo.

## Interacciones

- **Hero (video):** el fondo es `src/videos/Mono-animacion.mp4` (2560×1440, ~3 MB, sin pista de audio porque el video va silenciado) y su póster es `src/images/heroal.jpeg` (sale como `assets/heroal.webp`). Si el video no puede reproducirse (ahorro de datos, navegador sin soporte), se queda el póster.
- **Cambiar el video:** exporta tu video sin audio y optimízalo, por ejemplo: `ffmpeg -i tu-video.mp4 -an -c:v libx264 -preset slow -crf 21 -pix_fmt yuv420p -movflags +faststart src/videos/Mono-animacion.mp4`; el póster sale del primer fotograma: `ffmpeg -i src/videos/Mono-animacion.mp4 -frames:v 1 -q:v 2 src/images/heroal.jpeg`. Si cambias el nombre del archivo, actualiza `data-src` y `poster` del `<video>` en `src/index.html`. Más calidad = `-crf` más bajo (18 pesa mucho más); menos peso = `-crf` más alto (24–26). Ojo: `hero.js` frena el video cerca de su inicio, de su mitad y de su final (constantes `RAMP` y `RATE_MIN`); está pensado para un video "ida y vuelta" y, con otro tipo de clip, puede que prefieras desactivarlo.
- **anime.js:** `npm install` lo instala y `gulpfile.js` lo antepone al paquete único (`dist/js/app.min.js`). Si no estuviera, `hero.js` usa la Web Animations API y todo se ve igual (la consola de `gulp` avisa).
- **Pantalla de carga:** arrastrá un casete a la ranura de la videograbadora (o hacé clic / tocá / Enter) para cambiar el canal de la tele; la lámpara activa el modo noche; la lluvia, el polvo y el resplandor se mueven con el mouse. El ángulo de inclinación está en el `pointermove` de `intro.js`.
- **El mono de puntos (banner):** el personaje está impreso con unos cuatro mil puntos que cuelgan de resortes. El cursor o el dedo los aparta, un clic o un toque suelta una onda, y la primera vez que se ve se llena de abajo hacia arriba. En `data.js` → `banners`: `dots` es el mapa (blanco = punto, negro = vacío; `src/images/mono-puntos.png`) y `paper` el papel sin el mono (`src/images/wanted-fondo.png`). Para otro personaje cambiá esas dos imágenes; si borrás las dos líneas, queda la imagen fija. Constantes al inicio de `dot-art.js`: `COLUMNS` (cantidad de puntos), `REACH` y `PUSH` (alcance y fuerza del cursor), `INK` (color).
- **Ficha de proyecto:** la portada que se toca viaja hasta la ventana y al cerrar vuelve a su tarjeta. "Siguiente proyecto" mueve también el carrusel por detrás, para que la imagen vuelva siempre al lugar correcto.
- **Tema:** el nuevo se abre en círculo desde el botón (`switchTheme()` en `script.js`, View Transitions). Donde no existe, cambia al instante.
- **Botones:** los principales tienen efecto imán (`interactions.js`) y todos ceden un 3 % al presionarlos (`_press.scss`).

### Reglas de movimiento

Para que lo nuevo se sienta parte de lo mismo:
- **Responder rápido:** presionar, 160 ms; menús, 180 ms; ventanas, 280 ms, y salir siempre más rápido que entrar. Las curvas están en `_editorial.scss` (`--ease-out`, `--press`).
- **Poder cambiar de idea:** lo que se abre, se cierra o se arrastra usa transiciones o resortes, nunca `@keyframes`, y ningún clic espera a que termine una animación.
- **Teclado sin animación:** lo que se abre o cambia con el teclado es instantáneo (`html[data-input="keyboard"]`).
- **Solo `transform`, `opacity` y `clip-path`.** Para presionar se usa `scale`, porque el imán ya escribe `translate`.
- **Una sola entrada por bloque:** si aparece el panel, su contenido ya viene puesto.
- Los efectos de mouse no se activan con toque. La intro respeta "reducir movimiento" del sistema; el resto sigue la regla `data-motion="on"` del portafolio (ver `script.js`).


## Rendimiento (fluidez y 60 fps)

Qué se hizo y por qué:
- **Solo compositor al moverse:** las capas del hero, las tarjetas, las capturas del vistazo y la lluvia de la intro se animan con `transform`/`translate`/`opacity`, que no repintan ni recalculan el layout.
- **Mono de puntos:** WebGL dibuja todos los puntos en una sola llamada, y en reposo, fuera de pantalla o con la pestaña oculta no dibuja nada. El mismo efecto en un lienzo 2D costaba unas seis veces más.
- **Hero ligero:** sin canvas: un video de 1,4 MB (385 KB en celular) que se pausa fuera de pantalla, capas CSS con transform y opacity, y una sola librería de movimiento (anime.js, ~25 KB).
- **Sin trabajo inútil:** el vistazo mide el layout una vez (no en cada fotograma), el hero y su presentación se pausan fuera de pantalla, con la pestaña oculta y con el mouse sobre la tarjeta, y se quitaron `mix-blend-mode`, `filter: blur` y `backdrop-filter` en las animaciones (muy caros en GPU).
- **Carga:** la imagen de la intro se precarga con prioridad, las demás son `lazy`, y el build genera `dist/_headers` con caché de un año para CSS/JS (llevan `?v=hash`) y de un día + revalidación para las imágenes.
- **Responsive:** `overflow-x: clip` (sin barra horizontal y sin romper `sticky`), objetivos táctiles de 44 px, ajustes para teléfonos de ≤380 px y en horizontal, y sin desenfoque de fondo en los modales móviles.

Cómo medirlo en tu equipo (no se puede garantizar 60 fps sin medir en tu hardware):
1. Abrí `http://localhost:3000/?fps` (o tu dominio con `?fps`): aparece un medidor con los fps, el peor fotograma y cuántos pasaron de 33 ms.
2. Para un diagnóstico fino: DevTools → *Rendimiento* → grabá mientras hacés scroll por hero → vistazo → proyectos.
3. Si algo va a tirones, decime en qué sección y con qué dispositivo.

- **Carrusel de proyectos (`#proyectos`):** `script.js` dibuja las tarjetas y `projects-carousel.js` las mueve. Constantes al inicio del archivo: `AUTO_DELAY` (10 s), `FLICK` (velocidad a partir de la que un gesto corto alcanza para pasar), `PULL` (cuánto hay que arrastrar sin velocidad), `MOST` (proyectos que puede pasar un solo lanzamiento), `TIME` y `THROW_BOUNCE` (duración y rebote del resorte), `SCALE_ACTIVE`/`SCALE_IDLE` (0.95/0.85). El ancho de cada tarjeta se calcula en `layout()`.


- **Página de oferta (`/arreglo-web/`):** página aparte para enviar por WhatsApp; no carga la intro, el video ni `app.min.js`. Textos y precios en `src/arreglo-web.html`, estilos en `src/scss/arreglo-web.scss` (hoja propia, `dist/css/arreglo-web.min.css`). Comparte la paleta de `abstracts/_tokens.scss` y las tipografías del portafolio.
- **Vista previa al compartir el enlace (WhatsApp, redes):** las etiquetas `og:*` están en el `<head>` de `src/index.html` y la imagen (1200×630, JPG a propósito) en `src/social/og-image.jpg`; el build la copia a `dist/assets/`. Las redes exigen URL absolutas, así que abre `gulpfile.js` y escribe tu dirección en `SITE_URL` (ej. `'https://tu-dominio.com'`, sin barra final) o compila con la variable de entorno `SITE_URL`. Si queda vacío, el build avisa y no publica `og:url` ni `og:image` (mejor nada que un enlace roto). WhatsApp guarda la vista previa en caché: tras publicar, pruébala con un enlace nuevo o en el depurador de Facebook.
- **Botón de tema:** es un círculo con solo el ícono (para no tapar contenido); el nombre del modo aparece al pasar el cursor o enfocarlo con teclado. Estilos en `scss/components/_theme-toggle.scss`.
- **Numeración de las secciones:** 01 Diseño & desarrollo, 02 Identidad visual. Si agregas otra sección, renumera las etiquetas `.eyebrow` de `index.html`.
- **Buscadores:** el `<head>` incluye datos estructurados (`application/ld+json`, tipo `ProfessionalService`) con tu nombre, ubicación, teléfono y redes. Si cambian, edítalos ahí. Con `SITE_URL` definido también se publica la URL canónica.
- **Enlaces internos:** `npm run check` falla si algún enlace `#seccion` apunta a una sección que no existe.
- **Contador de Proyectos en la navegación:** se calcula desde `data.js` (`script.js`); el número del HTML solo es el respaldo sin JavaScript.

## Casos de marca (Identidad visual → La Cocina de Carmencita y MoonFlower)

Cada marca de `STUDIO.brands` (en `data.js`) es un componente de **pestañas verticales**: a la izquierda la lista de piezas y a la derecha una galería cuya imagen se desliza al cambiar de pieza. Reproduce el comportamiento del componente `VerticalTabs` (React + Motion) en HTML, Sass y JS nativo, con los colores y la tipografía del sitio.

**Qué hace**
- Cada elemento de `brand.pieces` es una pestaña numerada (`/01`, `/02`…) y a la vez una diapositiva. La pestaña activa muestra su descripción desplegada y una **barra de progreso** que se llena en 5 s; al llenarse pasa sola a la siguiente pieza.
- Al cambiar de pieza, la imagen nueva empuja a la anterior en el sentido de la lista (0,34 s): al avanzar entra **desde abajo**, al retroceder **desde arriba**. Las flechas ‹ › cambian de pieza, el clic en la imagen avanza, y "Ampliar" abre la pieza en el visor de siempre.
- El mouse sobre la galería **pausa** el avance (la barra vuelve a 0 y reinicia al salir). También se pausa con el teclado dentro del componente, con la galería fuera de pantalla y con la pestaña del navegador oculta.
- Una pieza con `mascots: true` (en Carmencita, "Pasteles con personalidad") muestra los pasteles de `brand.mascots` en lugar de una imagen; cada pastel se abre por separado.

**Cómo está repartido**
- `script.js` → `renderBrands()` dibuja el HTML de cada marca y llama a `VerticalTabs.mount()`.
- `scss/components/_vertical-tabs.scss` → todo lo visual **y todo el movimiento** (deslizamiento, barra, despliegue): son transiciones y animaciones CSS, solo con `transform` y `opacity`.
- `js/vertical-tabs.js` → solo decide el estado con clases y atributos: qué pestaña está activa, qué diapositiva está `is-active`, `is-leaving` (la que acaba de salir) y de qué lado espera cada una (`data-side`), y cuándo corre el avance (`data-autoplay` = `on`, `off` o `static`). El avance lo marca la propia barra: al terminar su animación (`animationend`) se pasa a la siguiente.

**Qué puedes ajustar** (al inicio de `_vertical-tabs.scss`, en `.vtabs`): `--vtabs-delay` (5 s por pieza), `--vslide-time` (.34 s de deslizamiento), `--vframe-ratio` / `--vframe-wide` (proporción del marco; Carmencita usa 4 / 3 en escritorio). Para agregar una pieza, añade un objeto a `pieces` con `id`, `title`, `group`, `image` y `description`: la lista, las diapositivas y la numeración se ajustan solas. Las imágenes se ven **completas** (sin recortar logos ni láminas) sobre una copia desenfocada de sí mismas que rellena el marco.

**Movimiento reducido.** Igual que el resto del sitio, `data-motion="on"` (lo fija `script.js`) gana sobre "reducir movimiento" del sistema. Si lo quitas, sin movimiento no hay avance automático (la barra queda llena y fija) y los cambios de pieza son instantáneos.

**Accesibilidad.** Patrón de pestañas (`tablist`/`tab`/`tabpanel`): con el teclado, ↑ ↓ ← → recorren las piezas y Inicio/Fin saltan a los extremos. Las diapositivas no activas van `aria-hidden`.

## Menú de la cabecera (estilo hamburguesa)

La barra de enlaces fija se reemplazó por un botón **Menú** con un icono de hamburguesa que se transforma en una X y abre un panel desplegable. Funciona igual en escritorio y en móvil. A la derecha del logo quedan solo "Hablemos ↗" (se oculta en móvil: su función la cumple la opción *Contacto*) y el botón del menú. WhatsApp pasó del encabezado a una opción al final del menú.

**Animación:** el panel nace del botón (crece apenas desde su esquina, 180 ms) con las opciones ya puestas, y se cierra en 120 ms. Es navegación: quien abre el menú quiere tocar una opción, no verlas llegar una por una. Todo el movimiento es CSS (`scss/components/_site-header.scss`); `js/site-menu.js` solo cambia la clase `.is-open` y `aria-expanded`.

**Qué puedes ajustar:** para agregar o quitar una opción, edita la lista `<ul>` dentro de `header.nav` en `src/index.html`: copia un `<li class="menu-item">`.

**Cierre y accesibilidad.** Se cierra al elegir una opción, al tocar fuera, con Escape (devuelve el foco al botón) y cuando el foco sale del menú con Tab. Cerrado, sus enlaces no reciben foco ni los lee un lector de pantalla. Respeta la regla del sitio: `data-motion="on"` gana sobre "reducir movimiento" del sistema. En pantallas táctiles el botón y las opciones miden al menos 44 px.

## Pie de página con enlaces "flip"

El pie muestra enlaces tipográficos grandes (WhatsApp, Instagram, GitHub, Galería) y, debajo, una franja con el logo, tu nombre y ubicación, el año y "Volver arriba". Al pasar el cursor (o enfocar con el teclado) las letras suben una tras otra, como una ola, y dejan ver el mismo texto en el color de acento. Reproduce el componente `RevealLinks / FlipLink` (React + Motion) en CSS y JS nativos, con la misma duración (0,25 s) y la misma pausa entre letras (0,025 s).

**Cómo funciona.** `js/flip-links.js` parte el texto de cada enlace marcado con `data-flip` en dos capas de letras sueltas (una visible y otra escondida debajo, en color de acento), cada letra con su posición en `--i`. El movimiento es CSS puro (`scss/components/_flip-links.scss`): cada letra tiene una transición con retraso `--i × pausa`. Los enlaces conservan su nombre con `aria-label` (el texto duplicado no se lee dos veces) y, sin JavaScript, siguen siendo enlaces normales.

**Para añadir o cambiar un enlace**, edita `<nav class="footer-links">` en `src/index.html`: copia una línea `<a class="flip-link" href="..." data-flip>Texto</a>` y cambia el texto y el enlace (para páginas externas añade `target="_blank" rel="noopener noreferrer"`). Hoy solo hay canales que existen en el sitio (WhatsApp con tu número); añade ahí Instagram, LinkedIn, GitHub o tu correo (`mailto:...`) con tus URL reales. Ajustes en `.footer-links` de `_flip-links.scss`: `--flip-time` y `--flip-stagger`. Respeta la regla del sitio: `data-motion="on"` gana sobre "reducir movimiento".

## Agregar o cambiar imágenes

1. Poné el original dentro de `src/images/`. Ejemplo: `src/images/mi-proyecto.png`.
2. En `src/js/data.js`, indicá **la ruta de salida WebP**, no la del original:

```js
image: "assets/mi-proyecto.webp",
```

3. Guardá. Gulp genera `dist/assets/mi-proyecto.webp`.

No guardés `logo.png` y `logo.jpg` en la misma carpeta: producirían el mismo `logo.webp`; Gulp avisa del conflicto.

Las imágenes transparentes se convierten a WebP sin pérdida y conservan su canal alfa; si el resultado pesa más de 300 KB (`LOSSLESS_ALPHA_MAX` en `gulpfile.js`), el color se guarda con pérdida (calidad 86) pero el alfa queda idéntico, que es lo que valida `npm run check`. Las opacas usan calidad 88 y mantienen sus dimensiones. Los WebP existentes se copian sin recomprimir. Los archivos originales se conservan en `src/images/` y **no se publican**.

### Capturas de los proyectos

Cada proyecto tiene su captura en `src/images/` (unos 1890 × 1078 px) y `data.js` apunta a su versión `.webp`. Si un proyecto todavía no está en línea, dejá su `url` vacía: la tarjeta y la ficha no muestran enlaces, y la cifra de proyectos publicados no lo cuenta. Si falta alguna, la compilación muestra una portada editorial y lo avisa en `reports/build.json`.

### Cambiar el fondo de carga

Reemplazá `src/images/intro/estudio-hd.webp` o agregá otra imagen y cambiá el `src` de `.intro-room` en `src/index.html` por su ruta de salida `assets/intro/nombre.webp`. Si el televisor está en otra posición, ajustá las coordenadas en `_intro.scss`.

## Publicar

```sh
npm run build
npm run check
```

Subí **solo el contenido de `dist/`**. En Netlify podés arrastrar esa carpeta; para integración con Git, el comando es `npm run build` y el directorio de publicación es `dist`.

`npm run build` borra y vuelve a crear únicamente `dist/`, compila SASS comprimido, convierte imágenes, reúne/minifica JS y actualiza las versiones de los enlaces CSS/JS. No borra tus originales de `src/`.

`npm run check` verifica el catálogo, filtros, modales, temas, rutas de recursos y dimensiones/transparencias WebP. Es una comprobación funcional sin navegador; no sustituye la revisión visual en teléfono y computadora.

## Qué mejoró

- CSS organizado con `@use`, mapas Sass y un mixin reutilizable de paletas.
- Un CSS y un JS de salida: menos solicitudes y archivos minificados.
- WebP para todas las imágenes disponibles, conservando originales y transparencias.
- Imágenes sin cambios reutilizadas durante desarrollo y tareas en cola para evitar compilaciones que se pisen.
- Caché de CSS/JS actualizada mediante huella del contenido.
- Mapas Sass en desarrollo; código comprimido sin mapas en producción.

SASS por sí solo no hace más rápida la web: la mejora de descarga viene de la minificación, la agrupación de archivos y WebP. La carga sigue siendo una secuencia visual; su porcentaje no mide bytes reales. La duración artificial de la intro no se redujo.

## Referencias oficiales

- https://gulpjs.com/docs/en/getting-started/creating-tasks/
- https://sass-lang.com/documentation/js-api/functions/compile/
- https://sharp.pixelplumbing.com/api-output/#webp
