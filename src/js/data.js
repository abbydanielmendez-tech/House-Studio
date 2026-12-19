/* ==========================================================
   ARCHIVO: data.js
   Catálogo de contenido. projects: sitios y apps. banners: separadores con imagen. brands: casos de identidad visual.
   Agregá objetos respetando las comas.
   ========================================================== */

/**
 * HOUSE-STUDIO · CATÁLOGO DE CONTENIDO
 * Esta es una base de datos local: objetos JavaScript, sin servidor ni contraseñas.
 * Para agregar un proyecto, copiá un objeto de projects y usá un id único.
 * image: ruta a tu captura (ej. 'assets/mi-web.webp'); vacío usa portada editorial.
 * story: contá tu proceso real. tech: solo tecnologías que efectivamente usaste.
 * category: 'web' o 'apps'. Los filtros se construyen con estos valores.
 */
// window.STUDIO hace que script.js pueda consultar este catálogo.
// IMPORTANTE: se descarga al navegador. Nunca coloqués claves o datos privados aquí.
window.STUDIO = {
    // 01. PROYECTOS WEB Y APPS.
    // id: identificador único. title: nombre visible. label: especialidad.
    // category: filtro ('web', 'apps' o una categoría nueva).
    // cover: clase de portada editorial ('festival', 'store', 'cafe', etc.).
    // coverTitle: título de esa portada; \n introduce un salto de línea.
    // color: color hexadecimal de respaldo. image: captura real o '' si no hay.
    // url: enlace público del proyecto, o '' si todavía no está en línea (no se muestran enlaces). tech: herramientas verificadas.
    // summary: resumen de la tarjeta. story: pasos mostrados en el modal.
    // tech vacío significa que la ficha técnica está pendiente de completar.
    projects: [
        // PROYECTO: Festival de Música.
        {
            id: "festival",
            title: "Festival de Música",
            label: "Música & experiencias",
            category: "web",
            cover: "festival",
            coverTitle: "TURN UP\nTHE WEB.",
            color: "#d9e5ce",
            image: "assets/ProyectoMusica.webp",
            url: "https://festivalmusicaabbyto.netlify.app/",
            tech: ["HTML", "JavaScript", "SASS", "Gulp", "Node.js"],
            summary: "Un encuentro entre música, diseño y código.",
            story: [
                { title: "La idea", text: "Construir un sitio para un festival de música." },
                {
                    title: "La construcción",
                    text: "Desarrollé el sitio con HTML, JavaScript y SASS, con Gulp y Node.js como herramientas de trabajo.",
                },
                {
                    title: "El proyecto",
                    text: "Una experiencia web dedicada al festival. Podés explorar la versión publicada desde el enlace.",
                },
            ],
        },
        // PROYECTO: T-Shirts Store.
        {
            id: "store",
            title: "T-Shirts Store",
            label: "Catálogo & diseño responsive",
            category: "web",
            cover: "store",
            coverTitle: "WEAR\nYOUR CODE.",
            color: "#e7dff6",
            image: "assets/FrontEnd.webp",
            url: "https://frontend-storeabbytomendez.netlify.app/",
            tech: ["HTML", "CSS"],
            summary: "Una tienda pensada para acompañarte en cualquier pantalla.",
            story: [
                {
                    title: "La idea",
                    text: "Crear una tienda de camisetas con una presentación clara.",
                },
                {
                    title: "La construcción",
                    text: "Trabajé con HTML y CSS, prestando especial atención a la adaptación para dispositivos móviles.",
                },
                {
                    title: "El proyecto",
                    text: "Un ejercicio de diseño de tienda y maquetación responsive.",
                },
            ],
        },
        // PROYECTO: Blog de Café.
        {
            id: "cafe",
            title: "Blog de Café",
            label: "Contenido & lectura",
            category: "web",
            cover: "cafe",
            coverTitle: "UN CAFÉ.\nUNA HISTORIA.",
            color: "#e1cab0",
            image: "assets/BlogCafe.webp",
            url: "https://blogdecafeabbyto.netlify.app/",
            tech: [],
            summary: "Un espacio limpio y funcional para disfrutar del contenido.",
            story: [
                { title: "La idea", text: "Diseñar un blog alrededor del café." },
                {
                    title: "El enfoque",
                    text: "El proyecto original destaca un diseño limpio y funcional y contenido orientado al SEO.",
                },
                {
                    title: "El proyecto",
                    text: "Una propuesta donde el contenido ocupa el primer lugar.",
                },
            ],
        },
        // PROYECTO: Bienes Raíces.
        {
            id: "bienes",
            title: "Bienes Raíces",
            label: "Inmobiliaria",
            category: "web",
            cover: "bienes",
            coverTitle: "UN LUGAR\nPARA QUEDARSE.",
            color: "#d8dfd0",
            image: "assets/BienesRaices.webp",
            url: "https://bienesraicesabbysw.netlify.app/",
            tech: [],
            summary: "Una presencia digital clara para una inmobiliaria.",
            story: [
                { title: "La idea", text: "Crear un sitio informativo para una inmobiliaria." },
                {
                    title: "El enfoque",
                    text: "Organizar la propuesta con un diseño limpio y funcional.",
                },
                {
                    title: "El proyecto",
                    text: "El sitio publicado reúne el trabajo de diseño web de este proyecto.",
                },
            ],
        },
        // PROYECTO: Pizzería.
        {
            id: "pizza",
            title: "Sitio Web Pizzería",
            label: "Gastronomía",
            category: "web",
            cover: "pizza",
            coverTitle: "BUEN DISEÑO.\nBUENA PIZZA.",
            color: "#f4b785",
            image: "assets/PizzeriaAbbytos.webp",
            url: "https://pizzeriaabbytos.netlify.app/",
            tech: ["HTML", "CSS"],
            summary: "Una propuesta web para una pizzería.",
            story: [
                { title: "La idea", text: "Llevar una pizzería a la web." },
                {
                    title: "La construcción",
                    text: "Trabajé con HTML y CSS para crear un sitio atractivo y funcional.",
                },
                {
                    title: "El proyecto",
                    text: "Una pieza de mi portafolio de sitios para gastronomía.",
                },
            ],
        },
        // PROYECTO: Restaurante de Hamburguesas.
        {
            id: "estacion",
            title: "Restaurante de Hamburguesas",
            label: "Gastronomía",
            category: "web",
            cover: "estacion",
            coverTitle: "NEXT STOP:\nBUEN DISEÑO.",
            color: "#efd46f",
            image: "assets/EpicBurguer.webp",
            url: "https://laestacionabby.netlify.app/",
            tech: ["HTML5", "CSS", "JavaScript"],
            summary: "Diseño y desarrollo para un restaurante de hamburguesas.",
            story: [
                {
                    title: "La idea",
                    text: "Presentar un restaurante mediante su propio sitio web.",
                },
                { title: "La construcción", text: "Utilicé HTML5, CSS, SAAS,GULP, JAVASCRIPT para desarrollar su presentación web." },
                {
                    title: "El proyecto",
                    text: "Una web de restaurante con un diseño limpio y funcional.",
                },
            ],
        },
        // PROYECTO: Cafetería Nebulatte.
        {
            id: "nebulatte",
            title: "Cafetería Nebulatte",
            label: "Café & atmósfera",
            category: "web",
            cover: "nebulatte",
            coverTitle: "TAKE A\nCOFFEE BREAK.",
            color: "#c5d1ed",
            image: "assets/Nebulatte.webp",
            url: "https://nebulatte.netlify.app/",
            tech: ["HTML5", "CSS", "JavaScript"],
            summary: "Una cafetería convertida en experiencia digital.",
            story: [
                { title: "La idea", text: "Diseñar un sitio web para la cafetería Nebulatte." },
                {
                    title: "La construcción",
                    text: "Utilicé HTML5, CSS, SAAS,GULP, JAVASCRIPT para desarrollar su presentación web.",
                },
                {
                    title: "El proyecto",
                    text: "Una propuesta de diseño limpio y funcional que podés visitar en línea.",
                },
            ],
        },
          // Proyecto: Brasa
           {
            id: "BRASA",
            title: "Brasa Restaurante",
            label: "Cortes de carne & parrilla",
            category: "web",
            cover: "brasa",
            coverTitle: "SABOR QUE\nSE SIENTE.",
            color: "#c5d1ed",
            image: "assets/BRASA.webp",
            url: "https://brasaelartedelfuego.netlify.app/",
            tech: ["HTML5", "CSS", "JavaScript"],
            summary: "Un restaurante de cortes de carne y parrilla.",
            story: [
                { title: "La idea", text: "Diseñar un sitio web para el restaurante Brasa." },
                {
                    title: "La construcción",
                    text: "Utilicé HTML5, CSS, SAAS,GULP, JAVASCRIPT para desarrollar su presentación web.",
                },
                {
                    title: "El proyecto",
                    text: "Una propuesta de diseño limpio y funcional que podés visitar en línea.",
                },
            ],
        },



        // Proyecto: Club-27
           {
            id: "Club27",
            title: "Club-27",
            label: "Cortes de cabello & barbería",
            category: "web",
            cover: "club",
            coverTitle: "UN ESTILO\nQUE PERDURA.",
            color: "#2c303a",
            image: "assets/Club27.webp",
            url: "https://club-27.netlify.app/",
            tech: ["HTML5", "CSS", "JavaScript"],
            summary: "Un sitio web para una barbería especializada en cortes de cabello.",
            story: [
                { title: "La idea", text: "Diseñar un sitio web para la barbería Club-27." },
                {
                    title: "La construcción",
                    text: "Utilicé HTML5, CSS, SAAS,GULP, JAVASCRIPT para desarrollar su presentación web.",
                },
                {
                    title: "El proyecto",
                    text: "Una propuesta de diseño limpio y funcional que podés visitar en línea.",
                },
            ],
        },


         // Proyecto: Qburguer
           {
            id: "Qburguer",
            title: "Qburguer",
            label: "Restaurante",
            category: "web",
            cover: "restaurante",
            coverTitle: "UN SABOR\nQUE SE SIENTE.",
            color: "#2c303a",
            image: "assets/Qburguer.webp",
            url: "https://q-burguer.netlify.app/",
            tech: ["HTML5", "CSS", "JavaScript"],
            summary: "Un sitio web para un restaurante de hamburguesas.",
            story: [
                { title: "La idea", text: "Diseñar un sitio web para el restaurante Qburguer." },
                {
                    title: "La construcción",
                    text: "Utilicé HTML5, CSS, SAAS,GULP, JAVASCRIPT para desarrollar su presentación web.",
                },
                {
                    title: "El proyecto",
                    text: "Una propuesta de diseño limpio y funcional que podés visitar en línea.",
                },
            ],
        },




        {
            id: "carmencita",
            title: "La Cocina De Carmencita",
            label: "Gastronomía",
            category: "web",
            cover: "estacion",
            coverTitle: "NEXT STOP:\nBUEN DISEÑO.",
            color: "#efd46f",
            image: "assets/Carmencita.webp",
            url: "https://lacocinadecarmencita.netlify.app/",
            tech: ["HTML5", "CSS", "JavaScript"],
            summary: "Diseño y desarrollo para una pasteleria y reposteria hecha en casa.",
            story: [
                {
                    title: "La idea",
                    text: "Presentar un restaurante mediante su propio sitio web.",
                },
                { title: "La construcción", text: "Trabajé con HTML5, CSS y JavaScript." },
                {
                    title: "El proyecto",
                    text: "Una web de restaurante con un diseño limpio y funcional.",
                },
            ],
        },
        // PROYECTO: Lumus Pizzería.
        {
            id: "lumus",
            title: "Lumus Pizzería",
            label: "Gastronomía",
            category: "web",
            cover: "lumus",
            coverTitle: "ENCENDÉ\nEL ANTOJO.",
            color: "#c5112f",
            image: "assets/Lumus.webp",
            url: "https://lumuspizzeria.netlify.app/",
            tech: ["HTML", "CSS", "JavaScript", "Vite", "GSAP"],
            summary: "Una pizzería de Turrialba donde cada pizza tiene su propio color.",
            story: [
                { title: "La idea", text: "Llevar a la web a LUMUS, una pizzería de La Suiza de Turrialba." },
                {
                    title: "La construcción",
                    text: "Trabajé con HTML, CSS y JavaScript sobre Vite, con GSAP y Lenis para las animaciones que siguen el scroll.",
                },
                {
                    title: "El proyecto",
                    text: "Una carta animada, un espacio para armar tu pizza y los combos, con pedidos por WhatsApp.",
                },
            ],
        },
        // PROYECTO: AUREN. Al publicarla, poné su dirección en url y aparecen los enlaces.
        {
            id: "auren",
            title: "AUREN",
            label: "Perfumería & tienda en línea",
            category: "web",
            cover: "auren",
            coverTitle: "CADA PERFUME\nES UN MUNDO.",
            color: "#c6aa78",
            image: "assets/Auren.webp",
            url: "",
            tech: ["Astro", "TypeScript", "Express", "PostgreSQL", "GSAP"],
            summary: "Una tienda de perfumes donde cada fragancia es un mundo.",
            story: [
                {
                    title: "La idea",
                    text: "Crear una tienda de perfumes para Costa Rica donde cada frasco flota en su propio color, rodeado de sus ingredientes.",
                },
                {
                    title: "La construcción",
                    text: "Utilicé Astro y TypeScript para las páginas, Express y PostgreSQL para el servidor y los datos, y GSAP para el movimiento.",
                },
                {
                    title: "El proyecto",
                    text: "Catálogo, buscador, cuentas, bolsa, pedidos, inventario y panel de administración. Los precios y las existencias son de demostración.",
                },
            ],
        },
    ],
    // 02. BANNERS ENTRE SECCIONES.
    // id debe coincidir con el id del contenedor en index.html.
    // src vacío muestra la composición con imagen; completarlo activa video MP4.
    // poster es la imagen de respaldo. eyebrow, title y caption son los textos.
    // Para activar un video: agregá su archivo a assets/ y completá src.
    // Se muestra con controles, sin audio automático y con póster de respaldo.
    banners: [
        {
            id: "film-one",
            src: "",
            poster: "assets/wanted.webp",
            // El mono de puntos (js/dot-art.js): mapa de la trama y papel sin el mono. Sin estas dos líneas queda la imagen fija.
            dots: "assets/mono-puntos.webp",
            paper: "assets/wanted-fondo.webp",
            eyebrow: "Diseño que se siente.",
            title: "house studio",
            caption: "Diseño que se siente. Ideas que funcionan.",
        },
    ],
};

/*
CÓMO AGREGAR UN PROYECTO
1. Copiá un objeto completo dentro de projects (desde { hasta }).
2. Separalo del anterior con una coma y elegí un id nuevo.
3. Completá tus textos, herramientas, enlace e historia real.
4. Guardá una captura en assets/ y escribí su ruta en image.
5. Guardá data.js y recargá la página: tarjeta, filtro y contador se actualizan.

No hace falta modificar script.js para sumar proyectos o piezas de marcas.
Esto es un catálogo local en JavaScript, no una base de datos de servidor.
*/

/* ==========================================================
   03. CASOS DE BRANDING
   Cada marca vive en una sección independiente del portafolio.
   theme define el estilo CSS, nunca cambia los colores globales.
   pieces guarda las imágenes completas que se abren en el modal.
   Cada pieza de pieces es una pestaña del componente de pestañas verticales (js/vertical-tabs.js): título, descripción e
   imagen. Una pieza con mascots: true muestra brand.mascots (los pasteles recortados) en lugar de una sola imagen.
   Para agregar piezas, duplicá un objeto con id único dentro de pieces.
   Los textos describen las piezas recibidas; no suponen bocetos inexistentes.
   ========================================================== */
window.STUDIO.brands = [
    {
        id: "carmencita",
        theme: "carmencita",
        name: "La Cocina de Carmencita",
        eyebrow: "REPOSTERÍA ARTESANAL · IDENTIDAD VISUAL",
        headline: "Una marca hecha\ncon mucho cariño.",
        intro: "Del calor de una cocina familiar a un universo de personajes, letras y detalles que cuentan la misma historia: delicias hechas en casa.",
        palette: [
            {
                name: "Crema",
                color: "#fff3dc",
            },
            {
                name: "Chocolate",
                color: "#522610",
            },
            {
                name: "Frambuesa",
                color: "#d83e67",
            },
            {
                name: "Rosa",
                color: "#f4c6c9",
            },
        ],
        mascots: [
            {
                id: "rosa",
                name: "Pastel con glaseado rosa",
                image: "assets/carmencita/pastel-rosa.webp",
            },
            {
                id: "chocolate",
                name: "Tarta de chocolate",
                image: "assets/carmencita/chocolate.webp",
            },
            {
                id: "fria",
                name: "Torta fría",
                image: "assets/carmencita/torta-fria.webp",
            },
        ],
        pieces: [
            {
                id: "logo",
                title: "Abuela María · el origen visual",
                group: "Logo",
                image: "assets/carmencita/abuela-maria.webp",
                description:
                    "El personaje que da rostro a la marca: gesto amable, delantal frambuesa y una cuchara de madera.",
            },
            {
                id: "lettering",
                title: "La creación del logotipo",
                group: "Logo",
                image: "assets/carmencita/lettering.webp",
                description:
                    "Exploración de lettering retro y sus variaciones cromáticas. Las formas compactas permiten reconocer el nombre en distintas aplicaciones.",
            },
            {
                id: "mascotas",
                title: "Pasteles con personalidad",
                group: "Mascotas",
                mascots: true,
                image: "assets/carmencita/pastel-rosa.webp",
                description:
                    "Personajes que salen del papel y le ponen una sonrisa a la marca.",
            },
            {
                id: "papel",
                title: "Dulzura que también se envuelve",
                group: "Packaging",
                image: "assets/carmencita/papel.webp",
                description:
                    "Patrón de personajes y dulces para papel de envoltura: un lenguaje gráfico que acompaña al producto.",
            },
            {
                id: "bolsa",
                title: "La identidad sale de paseo",
                group: "Packaging",
                image: "assets/carmencita/bolsa.webp",
                description:
                    "Visualización de la marca aplicada a una bolsa, con fondo rosa y el logotipo en chocolate.",
            },
            {
                id: "branding",
                title: "Un universo, muchos detalles",
                group: "Branding",
                image: "assets/carmencita/branding.webp",
                description:
                    "Presentación de identidad y propuestas de aplicación en empaques, tarjetas y materiales de marca.",
            },
            {
                id: "stickers",
                title: "Abuela María en movimiento",
                group: "Ilustración",
                image: "assets/carmencita/stickers.webp",
                description:
                    "Variaciones del personaje y elementos ilustrados que extienden su personalidad.",
            },
            {
                id: "vibes",
                title: "Good vibes, por porción",
                group: "Ilustración",
                image: "assets/carmencita/good-vibes.webp",
                description:
                    "Composición editorial con las mascotas de pastel y una estética retro.",
            },
            {
                id: "halloween",
                title: "Una campaña con mucho espíritu",
                group: "Campañas",
                image: "assets/carmencita/halloween.webp",
                description:
                    "Pieza de Halloween que combina el producto artesanal con una ambientación de temporada.",
            },
            {
                id: "instagram",
                title: "Así se vive en Instagram",
                group: "Instagram",
                image: "assets/carmencita/instagram.webp",
                description:
                    "Captura del perfil enviada para este portafolio. Muestra la aplicación de la identidad en publicaciones y presentación de productos; no es un feed en vivo.",
            },
        ],
    },



     {
        id: "qburguer",
        theme: "qburguer",
        name: "Q Burguer",
        eyebrow: "HAMBURGUESAS ARTESANALES · IDENTIDAD VISUAL",
        headline: "Una marca hecha\ncon mucho cariño.",
        intro: "qburguer es una marca de hamburguesas artesanales que busca transmitir su pasión por la comida a través de un diseño visual atractivo y coherente. La identidad visual combina elementos gráficos modernos con un toque artesanal, reflejando la calidad y el sabor de sus productos.",
        palette: [
            {
                name: "Amarillo",
                color: "#FFC928",
            },
            {
                name: "Rojo",
                color: "#E52B24",
            },
            {
                name: "Negro",
                color: "#111111",
            },
            {
                name: "Blanco",
                color: "#F5F2EA",
            },
        ],
        mascots: [
           
        ],
        pieces: [
            {
                id: "logo",
                title: "Q Burguer · el origen visual",
                group: "Logo",
                image: "assets/QBurguer/logoQburguer.webp",
                description:
                    "El logotipo de Q Burguer combina tipografía moderna con un ícono que representa una hamburguesa artesanal, transmitiendo la esencia de la marca.",
            },
            {
                id: "poster",
                title: "poster promocional",
                group: "Poster",
                image: "assets/QBurguer/poster.webp",
                description:
                    "Un poster promocional que destaca la calidad de los ingredientes y el sabor único de las hamburguesas, utilizando colores cálidos y tipografía llamativa.",
            },
           
            {
                id: "papel antigrasa",
                title: "Papel antigrasa personalizado",
                group: "Packaging",
                image: "assets/QBurguer/PapelAntigrasaQburguer.webp",
                description:
                    "Papel antigrasa personalizado con el logotipo de Q Burguer, diseñado para envolver las hamburguesas y mantener su frescura mientras refuerza la identidad de la marca.",
            },
            {
                id: "bolsa",
                title: "Bolsa de papel con identidad",
                group: "Packaging",
                image: "assets/QBurguer/Bolsa.webp",
                description:
                    "Bolsa de papel con el logotipo y los colores de Q Burguer, diseñada para llevar las hamburguesas de manera segura y estilizada, reforzando la presencia de la marca en cada entrega.",
            },
            {
                id: "branding",
                title: "Un universo, muchos detalles",
                group: "Branding",
                image: "assets/QBurguer/ColoresQBurguer.webp",
                description:
                    "Presentación de identidad y propuestas de aplicación en empaques, tarjetas y materiales de marca, mostrando la coherencia visual y la personalidad de Q Burguer.",
            },
            {
                id: "papas qb",
                title: "Papas Q Burguer",
                group: "Packaging",
                image: "assets/QBurguer/PapasQBurguer.webp",
                description:
                    "Diseño de envase para papas fritas, con el logotipo y los colores de Q Burguer, asegurando que cada elemento del packaging refleje la identidad de la marca.",
            },
            {
                id: "mockup",
                title: "Mockup de presentación",
                group: "Presentación",
                image: "assets/QBurguer/mockup.webp",
                description:
                    "Mockup que muestra cómo se aplican los elementos de la identidad visual en diferentes soportes, permitiendo visualizar la coherencia y el impacto de la marca en el mundo real.",
            },
            {
                id: "Menu",
                title: "Menú Q Burguer",
                group: "Menu",
                image: "assets/QBurguer/Menu.webp",
                description:
                    "Diseño del menú de Q Burguer, presentando las opciones de hamburguesas y acompañamientos de manera clara y atractiva, utilizando la tipografía y los colores de la marca para mantener la identidad visual.",
            },
            {
                id: "servilletas",
                title: "Servilletas Q Burguer",
                group: "Packaging",
                image: "assets/QBurguer/ServilletasQBurguer.webp",
                description:
                    "Servilletas personalizadas con el logotipo de Q Burguer, diseñadas para complementar la experiencia del cliente y reforzar la identidad de la marca en cada comida.",
            },
        ],
    },





    
    {
        id: "moonflower",
        theme: "moonflower",
        name: "MoonFlower",
        eyebrow: "CROCHET & ART · IDENTIDAD VISUAL",
        headline: "Ideas que se tejen\ncon personalidad.",
        intro: "Lila, amarillo suave y detalles de hilo: una identidad que conecta lo hecho a mano con un mundo creativo y delicado.",
        palette: [
            {
                name: "Lila",
                color: "#b68ac8",
            },
            {
                name: "Amarillo",
                color: "#f3f49a",
            },
            {
                name: "Ciruela",
                color: "#3c124b",
            },
            {
                name: "Marfil",
                color: "#fffdec",
            },
        ],
        pieces: [
            {
                id: "logo",
                title: "Luna, flor y textura",
                group: "Logo",
                image: "assets/moonflower/logo.webp",
                description:
                    "El símbolo combina una luna con una flor de textura tejida. Se presenta junto al nombre y también como símbolo independiente.",
            },
            {
                id: "tarjetas",
                title: "Un pequeño encuentro con la marca",
                group: "Papelería",
                image: "assets/moonflower/tarjetas.webp",
                description:
                    "Propuesta de tarjetas con una ilustración de crochet, formas amplias y la paleta lila y amarilla.",
            },
            {
                id: "contacto",
                title: "Hilos que conectan",
                group: "Aplicación",
                image: "assets/moonflower/contacto.webp",
                description:
                    "Pieza de contacto con lettering, motivos de tejido y patrón ondulado.",
            },
        ],
    },
];
