# House Studio

Sitio de House Studio, el estudio de Abby Mendez Alvarez. Tres páginas estáticas hechas con Sass, JavaScript sin framework, GSAP y Lenis:

| Página | Fuente | Para qué |
| --- | --- | --- |
| `/` | `src/index.html` | Portada, cinco mundos, estudio, servicios, proceso, voces, precios y preguntas. |
| `/proyectos/` | `src/proyectos.html` | Todas las fichas y las tres marcas. Se genera desde `src/js/data.js`. |
| `/arreglo-web/` | `src/arreglo-web.html` | La oferta para enviar por WhatsApp. Sin JavaScript: abre directo. |

## Empezar

Necesitás Node **20.19 o superior** (`node -v`). Abrí en VS Code la carpeta que contiene `package.json` y, en la terminal:

```sh
npm install      # la primera vez
npm run dev      # http://localhost:3000, recarga al guardar. Ctrl+C lo cierra
npm run build    # genera dist/ listo para publicar
npm run check    # revisa dist/
```

Editá siempre `src/`. `dist/` se borra y se vuelve a crear en cada compilación.

## Qué editar

| Ruta | Contenido |
| --- | --- |
| `src/js/data.js` | **Los textos de proyectos, mundos, voces y marcas.** Se lee al compilar; no se descarga al navegador. |
| `src/index.html`, `src/proyectos.html`, `src/arreglo-web.html` | Estructura y textos fijos de cada página. |
| `src/partes/` | Lo que se repite: cabecera, pie y trazos SVG. Se insertan con `<!--parte:nombre-->`. |
| `src/scss/_fichas.scss` | Colores, tamaños de letra y curvas de movimiento de todo el sitio. |
| `src/scss/_*.scss` | Un archivo por escena, con el mismo nombre que su módulo de JavaScript. |
| `src/js/*.js` | Un módulo por escena. `base.js` va primero: define lo que usan los demás. |
| `src/images/` | Originales. El build los convierte a WebP y hace una versión chica de 800 px en `assets/chicas/`. |
| `src/images/mundos/`, `src/images/mono/` | El mono en 3D: mundos, retratos, proceso, multitud, lupa y miradas. |
| `src/videos/carrete.mp4` | El carrete: animación propia, cuadro por cuadro, a 12 por segundo. |
| `src/social/` | Ícono e imagen para compartir (1200 × 630). |
| `arte/3d/` | El mono en código: de acá salen las imágenes 3D y el carrete. Ver `arte/3d/LEEME.md`. |
| `arte/originales/` | El arte de la versión anterior y la tipografía Lemon Milk. No se publica. |
| `gulpfile.js` | Compilación, plantillas que convierten `data.js` en HTML, y servidor. |

### Agregar un proyecto

1. Guardá la captura (unos 1896 × 1078 px) en `src/images/`.
2. En `data.js`, copiá un objeto de `projects`, usá un `id` único y apuntá `image` a la salida: `assets/mi-captura.webp`.
3. En `tech` poné solo lo que de verdad se usó. Si todavía no está en línea, dejá `url: ""`: la ficha no muestra enlace y lo dice.

El último del arreglo sale primero en la página.

### Cambiar un mundo de la portada

Los cinco salen de `mundos` en `data.js`. Cada uno pide cuatro imágenes en `src/images/mundos/`: `id-h.webp` (2400 × 1350), `id-h-1400.webp`, `id-v.webp` (1080 × 1920) e `id-v-720.webp`. `velo` es el color del fondo donde cae el texto chico: forma el halo que lo mantiene legible. El punto que se ve dentro de la O está en `FOCO`, al inicio de `viaje.js`, como `[horizontal, vertical]` para computadora y para celular.

### WhatsApp, precios y redes

- El número está en `WA`, en `gulpfile.js`, y en los enlaces con mensaje de `index.html` y `arreglo-web.html`. `npm run check` falla si alguno tiene otro número.
- Los precios salen en el inicio y en la oferta. `npm run check` falla si no coinciden.
- Mona Sans no trae el signo de colón. Escribí `₡60.000` normal: el build lo dibuja.
- Si cambian tu teléfono, ubicación o redes, actualizá también los datos para buscadores (`application/ld+json`) en `index.html`.

## Cómo se mueve

Un solo reloj (GSAP) mueve todo y cada escena se dibuja solo cuando el scroll cambia (`HS.escena` en `base.js`).

| Módulo | Qué hace |
| --- | --- |
| `viaje.js` | Carga, entrada por la O y paso de un mundo al siguiente. `ENTRA`, `PAUSA` y `LLEGA` son duraciones, en pantallas de scroll. Si las cambiás, ajustá también la altura de `.viaje` en `_viaje.scss`. |
| `marcos.js` | La frase que se enciende, la foto que crece y el carrete. |
| `tablas.js` | Franja de color y foto que sigue al cursor en servicios y fichas. En celular, lista desplegable. |
| `proceso.js` | Marcar un área en un cuadro acerca el siguiente. |
| `voces.js` | Pestañas: la voz nueva barre a la anterior. |
| `preguntas.js` | Globos con resortes: se agarran, se lanzan y vuelven. La respuesta se escribe. |
| `piezas.js` | Lupa sobre las piezas de marca. |
| `pie.js` | El mono de la O mira al cursor (45 miradas en una hoja de 9 × 5). |
| `cabecera.js`, `cursor.js` | Cabecera que se esconde y vuelve, menú de celular y cursor con nombre. |

Reglas para lo que agregues:

- Presionar responde en 160 ms, y salir es más rápido que entrar.
- Lo que se abre, se cierra o se arrastra se puede interrumpir a la mitad. Ningún clic espera a que termine una animación.
- Con teclado, los cambios son instantáneos.
- Se anima `transform`, `opacity` y `clip-path`.
- Los efectos de ratón no se activan con el dedo.
- Con «reducir movimiento» no hay zoom, ni scroll suave, ni video automático: los mundos aparecen con un fundido.
- Sin JavaScript todo se lee: los mundos salen apilados y las preguntas se abren igual.

## Publicar

Vercel publica solo cada cambio que llega a `main`: corre `npm run build` y `npm run check`, y sirve `dist/`. Los ajustes (caché y direcciones con barra final) están en `vercel.json`. Antes de subir:

```sh
npm run build
npm run check
```

`npm run check` revisa, en las tres páginas, que exista cada recurso, que ningún enlace interno esté roto, que todo el catálogo esté escrito, que aparezca el crédito «Generado por House Studio», que los módulos arranquen sin errores y que las imágenes conserven medidas y transparencia. No reemplaza mirar el sitio en un teléfono.

La dirección pública está en `SITE_URL`, en `gulpfile.js`; al publicar, Vercel pone la suya. Alimenta la URL canónica y la imagen al compartir.

## Licencias

- **Mona Sans:** SIL Open Font License (`src/fonts/MONA-SANS-LICENCIA.txt`).
- **GSAP:** licencia estándar, sin costo. **Lenis:** MIT.
- El mono, sus escenas en 3D y el carrete son de House Studio.
