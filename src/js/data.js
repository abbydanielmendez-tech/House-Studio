/* ==========================================================
   HOUSE STUDIO · CATÁLOGO DE CONTENIDO (src/js/data.js)
   De acá salen las fichas de proyectos, los cinco mundos de la portada, las voces y las marcas.
   Lo lee gulpfile.js al compilar y escribe el HTML: este archivo no se descarga al navegador.
   Para agregar un proyecto, copiá un objeto de projects y usá un id único.
   ========================================================== */
window.STUDIO = {
    // 01. PROYECTOS. Salen en /proyectos/, en este orden de abajo hacia arriba: el último es el primero.
    // title: nombre visible. label: tipo. image: captura (assets/…webp; el original va en src/images).
    // url: enlace público, o "" si todavía no está en línea. tech: solo lo que de verdad se usó.
    // summary: una frase. story: los tres pasos de la ficha. caso: página propia del proyecto (opcional), desde la raíz del sitio.
    projects: [
        {
            id: "festival",
            title: "Festival de Música",
            label: "Música & experiencias",
            image: "assets/ProyectoMusica.webp",
            url: "https://festivalmusicaabbyto.netlify.app/",
            tech: ["HTML", "JavaScript", "Sass", "Gulp", "Node.js"],
            summary: "Un encuentro entre música, diseño y código.",
            story: [
                { title: "La idea", text: "Construir un sitio para un festival de música." },
                { title: "La construcción", text: "Desarrollé el sitio con HTML, JavaScript y Sass, con Gulp y Node.js como herramientas de trabajo." },
                { title: "El proyecto", text: "Una experiencia web dedicada al festival. Podés explorar la versión publicada desde el enlace." },
            ],
        },
        {
            id: "store",
            title: "T-Shirts Store",
            label: "Catálogo & diseño responsive",
            image: "assets/FrontEnd.webp",
            url: "https://frontend-storeabbytomendez.netlify.app/",
            tech: ["HTML", "CSS"],
            summary: "Una tienda pensada para acompañarte en cualquier pantalla.",
            story: [
                { title: "La idea", text: "Crear una tienda de camisetas con una presentación clara." },
                { title: "La construcción", text: "Trabajé con HTML y CSS, prestando especial atención a la adaptación para dispositivos móviles." },
                { title: "El proyecto", text: "Un ejercicio de diseño de tienda y maquetación responsive." },
            ],
        },
        {
            id: "cafe",
            title: "Blog de Café",
            label: "Contenido & lectura",
            image: "assets/BlogCafe.webp",
            url: "https://blogdecafeabbyto.netlify.app/",
            tech: [],
            summary: "Un espacio limpio y funcional para disfrutar del contenido.",
            story: [
                { title: "La idea", text: "Diseñar un blog alrededor del café." },
                { title: "El enfoque", text: "El proyecto original destaca un diseño limpio y funcional y contenido orientado al SEO." },
                { title: "El proyecto", text: "Una propuesta donde el contenido ocupa el primer lugar." },
            ],
        },
        {
            id: "bienes",
            title: "Bienes Raíces",
            label: "Inmobiliaria",
            image: "assets/BienesRaices.webp",
            url: "https://bienesraicesabbysw.netlify.app/",
            tech: [],
            summary: "Una presencia digital clara para una inmobiliaria.",
            story: [
                { title: "La idea", text: "Crear un sitio informativo para una inmobiliaria." },
                { title: "El enfoque", text: "Organizar la propuesta con un diseño limpio y funcional." },
                { title: "El proyecto", text: "El sitio publicado reúne el trabajo de diseño web de este proyecto." },
            ],
        },
        {
            id: "pizza",
            title: "Sitio Web Pizzería",
            label: "Gastronomía",
            image: "assets/PizzeriaAbbytos.webp",
            url: "https://pizzeriaabbytos.netlify.app/",
            tech: ["HTML", "CSS"],
            summary: "Una propuesta web para una pizzería.",
            story: [
                { title: "La idea", text: "Llevar una pizzería a la web." },
                { title: "La construcción", text: "Trabajé con HTML y CSS para crear un sitio atractivo y funcional." },
                { title: "El proyecto", text: "Una pieza de mi portafolio de sitios para gastronomía." },
            ],
        },
        {
            id: "estacion",
            title: "Restaurante de Hamburguesas",
            label: "Gastronomía",
            image: "assets/EpicBurguer.webp",
            url: "https://laestacionabby.netlify.app/",
            tech: ["HTML5", "CSS", "JavaScript"],
            summary: "Diseño y desarrollo para un restaurante de hamburguesas.",
            story: [
                { title: "La idea", text: "Presentar un restaurante mediante su propio sitio web." },
                { title: "La construcción", text: "Utilicé HTML5, CSS, Sass, Gulp y JavaScript para desarrollar su presentación web." },
                { title: "El proyecto", text: "Una web de restaurante con un diseño limpio y funcional." },
            ],
        },
        {
            id: "nebulatte",
            title: "Cafetería Nebulatte",
            label: "Café & atmósfera",
            image: "assets/Nebulatte.webp",
            url: "https://nebulatte.netlify.app/",
            tech: ["HTML5", "CSS", "JavaScript"],
            summary: "Una cafetería convertida en experiencia digital.",
            story: [
                { title: "La idea", text: "Diseñar un sitio web para la cafetería Nebulatte." },
                { title: "La construcción", text: "Utilicé HTML5, CSS, Sass, Gulp y JavaScript para desarrollar su presentación web." },
                { title: "El proyecto", text: "Una propuesta de diseño limpio y funcional que podés visitar en línea." },
            ],
        },
        {
            id: "BRASA",
            title: "Brasa Restaurante",
            label: "Cortes de carne & parrilla",
            image: "assets/BRASA.webp",
            url: "https://brasaelartedelfuego.netlify.app/",
            tech: ["HTML5", "CSS", "JavaScript"],
            summary: "Un restaurante de cortes de carne y parrilla.",
            story: [
                { title: "La idea", text: "Diseñar un sitio web para el restaurante Brasa." },
                { title: "La construcción", text: "Utilicé HTML5, CSS, Sass, Gulp y JavaScript para desarrollar su presentación web." },
                { title: "El proyecto", text: "Una propuesta de diseño limpio y funcional que podés visitar en línea." },
            ],
        },
        {
            id: "Club27",
            title: "Club-27",
            label: "Cortes de cabello & barbería",
            image: "assets/Club27.webp",
            url: "https://club-27.netlify.app/",
            tech: ["HTML5", "CSS", "JavaScript"],
            summary: "Un sitio web para una barbería especializada en cortes de cabello.",
            story: [
                { title: "La idea", text: "Diseñar un sitio web para la barbería Club-27." },
                { title: "La construcción", text: "Utilicé HTML5, CSS, Sass, Gulp y JavaScript para desarrollar su presentación web." },
                { title: "El proyecto", text: "Una propuesta de diseño limpio y funcional que podés visitar en línea." },
            ],
        },
        {
            id: "Qburguer",
            title: "Qburguer",
            label: "Restaurante",
            image: "assets/Qburguer.webp",
            url: "https://q-burguer.netlify.app/",
            tech: ["HTML5", "CSS", "JavaScript"],
            summary: "Un sitio web para un restaurante de hamburguesas.",
            story: [
                { title: "La idea", text: "Diseñar un sitio web para el restaurante Qburguer." },
                { title: "La construcción", text: "Utilicé HTML5, CSS, Sass, Gulp y JavaScript para desarrollar su presentación web." },
                { title: "El proyecto", text: "Una propuesta de diseño limpio y funcional que podés visitar en línea." },
            ],
        },
        {
            id: "carmencita",
            title: "La Cocina de Carmencita",
            label: "Gastronomía",
            image: "assets/Carmencita.webp",
            url: "https://lacocinadecarmencita.netlify.app/",
            tech: ["HTML5", "CSS", "JavaScript"],
            summary: "Diseño y desarrollo para una pastelería y repostería hecha en casa.",
            story: [
                { title: "La idea", text: "Presentar un restaurante mediante su propio sitio web." },
                { title: "La construcción", text: "Trabajé con HTML5, CSS y JavaScript." },
                { title: "El proyecto", text: "Una web de restaurante con un diseño limpio y funcional." },
            ],
        },
        {
            id: "lumus",
            title: "Lumus Pizzería",
            label: "Gastronomía",
            image: "assets/Lumus.webp",
            url: "https://lumuspizzeria.netlify.app/",
            tech: ["HTML", "CSS", "JavaScript", "Vite", "GSAP"],
            summary: "Una pizzería de Turrialba donde cada pizza tiene su propio color.",
            story: [
                { title: "La idea", text: "Llevar a la web a LUMUS, una pizzería de La Suiza de Turrialba." },
                { title: "La construcción", text: "Trabajé con HTML, CSS y JavaScript sobre Vite, con GSAP y Lenis para las animaciones que siguen el scroll." },
                { title: "El proyecto", text: "Una carta animada, un espacio para armar tu pizza y los combos, con pedidos por WhatsApp." },
            ],
        },
        {
            id: "auren",
            title: "AUREN",
            label: "Perfumería & tienda en línea",
            image: "assets/Auren.webp",
            url: "https://auren-3fcx.onrender.com/",
            caso: "proyectos/auren/",
            tech: ["Astro", "TypeScript", "Express", "PostgreSQL", "GSAP"],
            summary: "Una tienda de perfumes donde cada fragancia es un mundo.",
            story: [
                { title: "La idea", text: "Crear una tienda de perfumes para Costa Rica donde cada frasco flota en su propio color, rodeado de sus ingredientes." },
                { title: "La construcción", text: "Utilicé Astro y TypeScript para las páginas, Express y PostgreSQL para el servidor y los datos, y GSAP para el movimiento." },
                { title: "El proyecto", text: "Catálogo, buscador, cuentas, bolsa, pedidos, inventario y panel de administración. Los precios y las existencias son de demostración." },
            ],
        },
        {
            id: "axion",
            title: "AXION",
            label: "Sneakers & tienda en línea",
            image: "assets/Axion.webp",
            url: "https://axion-costarica.netlify.app/",
            tech: ["Astro", "TypeScript", "GSAP", "Lenis"],
            summary: "Una tienda de tenis de Turrialba donde cada par flota en su vitrina.",
            story: [
                { title: "La idea", text: "Proponerle a AXION, una tienda de tenis de Turrialba, una tienda en línea hecha con sus propios modelos, fotos y logo, tomados de su Instagram." },
                { title: "La construcción", text: "Utilicé Astro y TypeScript para las páginas, GSAP y Lenis para el movimiento, y recorté los tenis de sus fotos para que floten en la vitrina." },
                { title: "El proyecto", text: "Vitrina, catálogo con filtros y buscador, ficha con tallas, carrito y pedido armado por WhatsApp. Es una demostración: los precios y las tallas los confirma la tienda." },
            ],
        },
        {
            id: "moonflower",
            title: "Moonflower",
            label: "Crochet & mundo interactivo",
            image: "assets/Moonflower.webp",
            url: "https://moonflower-mu.vercel.app/",
            tech: ["Astro", "TypeScript", "WebGL", "Blender", "Python"],
            summary: "Un mundo tejido a crochet que se recorre siguiendo un hilo.",
            story: [
                { title: "La idea", text: "Llevar a la web a Moonflower, una marca de crochet de Turrialba, con un paisaje donde todo es de hilo: los árboles, el agua y hasta la luna." },
                { title: "La construcción", text: "Utilicé Astro y TypeScript para la página, un motor propio en WebGL para el paisaje, y Blender con Python para tejer cada imagen puntada por puntada." },
                { title: "El proyecto", text: "Un recorrido continuo del jardín a la luna, con los muñecos de la marca repartidos por el camino, un catálogo en forma de libro y pedidos por WhatsApp." },
            ],
        },
        {
            id: "la-cueva",
            title: "La Cueva",
            label: "Fútbol & boletería en 3D",
            image: "assets/LaCueva.webp",
            url: "https://la-cueva-boleteria-demo.vercel.app/",
            tech: ["React", "Three.js", "Vite", "Express", "SQLite"],
            summary: "Una boletería donde se elige el asiento sobre el estadio y se mira la cancha desde ahí antes de comprar.",
            story: [
                { title: "La idea", text: "Cambiar el mapa plano de las boleterías por el Estadio Ricardo Saprissa en 3D, para que cada persona sepa cómo se ve la cancha desde el lugar que va a elegir." },
                { title: "La construcción", text: "Modelé el estadio con un programa propio, a partir de OpenStreetMap, imágenes satelitales y fotografías. Three.js lo dibuja en el navegador, React lleva la compra, y una versión con Express y SQLite aparta y firma cada entrada." },
                { title: "El proyecto", text: "Diez partidos, 79 bloques y 16.902 lugares, con la vista desde cada bloque, reserva de diez minutos y boletos para descargar. Es una demostración sin relación con el club: el pago y la disponibilidad son simulados." },
            ],
        },
        {
            id: "casa-turire",
            title: "Casa Turire",
            label: "Hotel & recorrido en 3D",
            image: "assets/CasaTurire.webp",
            url: "https://casa-turire-demo.vercel.app/es/",
            tech: ["Astro", "TypeScript", "WebGL", "Blender", "Lenis"],
            summary: "Un hotel de Turrialba que se recorre en 3D, de la fachada a la piscina, antes de reservar.",
            story: [
                { title: "La idea", text: "Proponerle al Hotel Casa Turire un sitio donde conocer la casa sea un paseo: la cámara entra por la puerta, una línea dorada marca el camino y la maqueta se abre por pisos." },
                { title: "La construcción", text: "Modelé la casa en Blender a partir de fotografías y dibujé las escenas con un motor propio en WebGL. Astro y TypeScript arman las páginas, y Lenis suaviza el recorrido." },
                { title: "El proyecto", text: "Nueve páginas en español e inglés, con habitaciones, gastronomía, experiencias y galería, y un botón de reserva que abre el sistema del hotel con las fechas elegidas. Es una propuesta, no el sitio oficial del hotel, y la maqueta es ilustrativa." },
            ],
        },
        {
            id: "casa-tucan",
            title: "Casa Tucán",
            label: "Glamping & patio en 3D",
            image: "assets/CasaTucan.webp",
            url: "https://casa-tucan-demo.vercel.app/",
            tech: ["Astro", "TypeScript", "Three.js", "Blender", "Lenis"],
            summary: "Un glamping en las faldas del volcán Turrialba que se conoce viviendo una noche: de la puerta naranja a la fogata y al amanecer.",
            story: [
                { title: "La idea", text: "Proponerle a Casa Tucán una página que siga el orden de una estadía: se entra por la puerta de una cabaña, cae la noche en el patio, se enciende la fogata y amanece." },
                { title: "La construcción", text: "Modelé el tucán y el patio con sus seis cabañas en Blender, a partir de fotografías, y calculé la luz de día y de noche por separado. Three.js pasa de una a otra mientras se baja, y Astro y TypeScript arman las páginas." },
                { title: "El proyecto", text: "Ocho hospedajes con precios y galería, once actividades, preguntas frecuentes y una consulta de fechas que calcula el estimado y abre WhatsApp o el correo. Es una propuesta, no el sitio oficial, y el patio en 3D es ilustrativo." },
            ],
        },
    ],

    // 02. MUNDOS. Los cinco proyectos de la portada. Las imágenes son src/images/mundos/<id>-h y -v (horizontal y vertical).
    // ficha: adónde lleva la captura. tema: "claro" = texto blanco sobre el color; "oscuro" = texto negro.
    mundos: [
        { id: "lumus", nombre: "Lumus", tipo: "Sitio web", tema: "claro", velo: "#a8120d", captura: "Lumus", url: "https://lumuspizzeria.netlify.app/", texto: "Una pizzería de Turrialba donde cada pizza tiene su propio color.", alt: "El mono, todo en rojo, salta con una rebanada de pizza en la mano" },
        { id: "qburguer", nombre: "Qburguer", tipo: "Web y marca", tema: "oscuro", velo: "#fb9a10", captura: "Qburguer", url: "https://q-burguer.netlify.app/", texto: "Un restaurante de hamburguesas, del menú al papel que las envuelve.", alt: "El mono, todo en amarillo, come una hamburguesa sentado sobre otra gigante" },
        { id: "carmencita", nombre: "Carmencita", tipo: "Web y marca", tema: "claro", velo: "#b81447", captura: "Carmencita", url: "https://lacocinadecarmencita.netlify.app/", texto: "Repostería hecha en casa, con personajes que cuentan la historia.", alt: "El mono, todo en rosa y con gorro de chef, presenta un pastel con cereza" },
        { id: "moonflower", nombre: "Moonflower", tipo: "Identidad visual", tema: "claro", velo: "#67469a", captura: "moonflower/tarjetas", url: "proyectos/#marca-moonflower", texto: "Crochet y arte: una identidad que se teje con personalidad.", alt: "El mono, todo en lila, teje sentado en una luna, entre flores de crochet" },
        { id: "auren", nombre: "Auren", tipo: "Tienda en línea", tema: "claro", velo: "#1a1ecb", captura: "Auren", url: "proyectos/#auren", texto: "Una tienda de perfumes donde cada fragancia es un mundo.", alt: "El mono, todo en azul y con audífonos, huele un frasco de perfume" },
    ],

    // 03. VOCES. La frase de cada proyecto, con el retrato del mono (src/images/mundos/retrato-<id>).
    // color: el del fondo del retrato, para que la foto y la sección sean una sola superficie.
    voces: [
        { id: "lumus", nombre: "Lumus", color: "#c91e15", frase: "Cada pizza tiene su propio color.", proyecto: "Lumus Pizzería", detalle: "Sitio web con GSAP y Vite" },
        { id: "qburguer", nombre: "Qburguer", color: "#f19a07", oscuro: true, frase: "Un sabor que se siente.", proyecto: "Qburguer", detalle: "Sitio web, empaques y menú" },
        { id: "carmencita", nombre: "Carmencita", color: "#d01c60", frase: "Una marca hecha con mucho cariño.", proyecto: "La Cocina de Carmencita", detalle: "Sitio web, personajes y lettering" },
        { id: "moonflower", nombre: "Moonflower", color: "#7a50a8", frase: "Ideas que se tejen con personalidad.", proyecto: "MoonFlower", detalle: "Identidad visual para crochet y arte" },
        { id: "auren", nombre: "Auren", color: "#1c33d6", frase: "Cada perfume es un mundo.", proyecto: "AUREN", detalle: "Tienda en línea con Astro y Express" },
        { id: "nebulatte", nombre: "Nebulatte", color: "#0a7546", frase: "Una cafetería convertida en experiencia digital.", proyecto: "Cafetería Nebulatte", detalle: "Sitio web con HTML, CSS y JavaScript" },
    ],

    // 04. PIEZAS. Las que salen en la portada: marca y pieza (por su id en brands).
    piezas: [
        ["carmencita", "logo"],
        ["qburguer", "papas qb"],
        ["moonflower", "logo"],
        ["carmencita", "bolsa"],
        ["qburguer", "poster"],
        ["auren", "caja"],
    ],
};

// 05. MARCAS. Casos de identidad visual: paleta y piezas.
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
                title: "Los personajes visten el empaque",
                group: "Packaging",
                image: "assets/carmencita/lettering.webp",
                description:
                    "Bolsa de papel, envoltura y cinta con el patrón de personajes a color, y el sello de la marca al frente.",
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
                    "Patrón en tonos chocolate para papel de envoltura: pasteles, barquillos y bolitas que caminan entre cerezas, merengues y corazones.",
            },
            {
                id: "bolsa",
                title: "La identidad sale de paseo",
                group: "Packaging",
                image: "assets/carmencita/bolsa.webp",
                description:
                    "Bolsa rosa para llevar, con el logotipo en chocolate y el rostro del personaje sobre el nombre.",
            },
            {
                id: "branding",
                title: "Una caja lista para regalar",
                group: "Packaging",
                image: "assets/carmencita/branding.webp",
                description:
                    "Caja para pastel con ventana, lazo frambuesa y sello de corazón. El patrón de personajes cubre los costados y las cajas pequeñas.",
            },
            {
                id: "stickers",
                title: "La abuela, en una sola línea",
                group: "Ilustración",
                image: "assets/carmencita/stickers.webp",
                description:
                    "Emblema de línea fina: una abuela con gorro de chef, lentes y collar de perlas, dentro de un círculo y sobre una foto de repostería.",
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
                title: "Póster promocional",
                group: "Póster",
                image: "assets/QBurguer/poster.webp",
                description:
                    "Un póster promocional que destaca la calidad de los ingredientes y el sabor único de las hamburguesas, utilizando colores cálidos y tipografía llamativa.",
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
    {
        id: "auren",
        theme: "auren",
        name: "AUREN",
        eyebrow: "PERFUMERÍA · IDENTIDAD VISUAL",
        headline: "El arte de elegir\ntu fragancia.",
        intro: "Una gota de perfume dentro de la letra A: de ahí salen el símbolo, el arco y todo lo demás. Negro y marfil llevan la marca, y el champagne aparece solo como acento.",
        palette: [
            {
                name: "Negro profundo",
                color: "#101010",
            },
            {
                name: "Champagne",
                color: "#c6aa78",
            },
            {
                name: "Marfil",
                color: "#f5f1e8",
            },
            {
                name: "Gris",
                color: "#777777",
            },
        ],
        pieces: [
            {
                id: "logo",
                title: "Oro, letra y gota",
                group: "Logo",
                image: "assets/auren-marca/logo.webp",
                description:
                    "El logotipo vertical: monograma, nombre y eslogan. Las letras de AUREN están dibujadas a medida, no salen de ninguna fuente.",
            },
            {
                id: "gota",
                title: "Cómo nace el símbolo",
                group: "Logo",
                image: "assets/auren-marca/gota.webp",
                description:
                    "De la gota sale la A, y de la A el monograma AU, que también es el símbolo químico del oro.",
            },
            {
                id: "conceptos",
                title: "Tres caminos, uno elegido",
                group: "Proceso",
                image: "assets/auren-marca/conceptos.webp",
                description:
                    "Los tres conceptos que comparé antes de decidir. Quedó el tercero, el único con un símbolo propio.",
            },
            {
                id: "tipografia",
                title: "Las letras de la casa",
                group: "Tipografía",
                image: "assets/auren-marca/tipografia.webp",
                description:
                    "Tenor Sans para el eslogan y los titulares. Hanken Grotesk para los textos, los precios y los botones.",
            },
            {
                id: "caja",
                title: "Caja para regalo",
                group: "Packaging",
                image: "assets/auren-marca/caja.webp",
                description:
                    "Propuesta de empaque en negro y en marfil, con una línea champagne que separa la tapa de la base.",
            },
            {
                id: "bolsa",
                title: "Bolsas de compra",
                group: "Packaging",
                image: "assets/auren-marca/bolsa.webp",
                description:
                    "La grande lleva el nombre completo. La pequeña, solo el monograma.",
            },
            {
                id: "etiqueta",
                title: "Etiqueta con forma de arco",
                group: "Packaging",
                image: "assets/auren-marca/etiqueta.webp",
                description:
                    "La silueta repite la punta de la A. Va atada a la caja con un cordón champagne.",
            },
            {
                id: "tarjeta",
                title: "Tarjeta de presentación",
                group: "Papelería",
                image: "assets/auren-marca/tarjeta.webp",
                description:
                    "Monograma champagne sobre negro y datos sobre marfil. El nombre y la dirección web son de ejemplo.",
            },
            {
                id: "instagram",
                title: "La marca en redes",
                group: "Aplicación",
                image: "assets/auren-marca/instagram.webp",
                description:
                    "Propuesta de publicación para Instagram: la caja dentro de un arco dorado, con la misma forma de la gota.",
            },
        ],
    },
];
