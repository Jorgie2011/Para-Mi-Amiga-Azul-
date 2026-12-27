# Proyecto 01 · Para Azul

Página estática preparada para GitHub Pages. Está construida con HTML, CSS y JavaScript, sin servidor ni base de datos.

## Publicar en GitHub Pages

1. Sube el contenido completo de esta carpeta a la raíz de un repositorio de GitHub.
2. Abre **Settings → Pages**.
3. En **Build and deployment**, selecciona **Deploy from a branch**.
4. Selecciona la rama principal y la carpeta `/ (root)`, guarda y espera a que GitHub publique el sitio.
5. Abre la URL de GitHub Pages desde el teléfono para probar diseño, navegación y sonido.

## Configuración de prueba y fechas

En `script.js`, al comienzo del archivo, está esta línea:

```js
const TEST_MODE = false;
```

- `false`: modo de prueba. Las cuatro cartas aparecen desbloqueadas.
- `true`: calendario real. Cada carta se abre a las 00:00 de su fecha en `America/Lima`.

Fechas configuradas:

- Carta 1: 29 de diciembre de 2026.
- Carta 2: 30 de diciembre de 2026.
- Carta 3: 31 de diciembre de 2026.
- Carta 4: 1 de enero de 2027.

Cuando una carta alcanza su fecha, se registra como desbloqueada en el navegador mediante `localStorage`.

## Textos originales

Los cuatro textos completos de Esmeralda ya están incorporados en `content.js`, respetando su redacción, puntuación, expresiones y emojis. Cada carta incluye también la dedicatoria «Para Azul 💙». El contenido se muestra como texto plano y no se interpreta como HTML.

## Identidad de marca

La página incluye una marca de agua fija y discreta en las cuatro esquinas: **STUDIO 01 · DIGITAL EXPERIENCES**. Es un nombre de trabajo provisional; se puede sustituir por el nombre definitivo de la microempresa editando los textos `STUDIO 01`, `DIGITAL EXPERIENCES`, `DESIGN · WEB · CODE` y `S·01` en `index.html`. La marca no bloquea botones ni navegación.

## Música

- Fondo y menú: `assets/audio/acid-tunnel-of-love.mp3`
- Carta 1: `assets/audio/heart-to-heart.mp3`
- Carta 2: `assets/audio/count-on-me.mp3`
- Carta 3: `assets/audio/sunnyside.mp3`
- Carta 4: `assets/audio/lover-is-a-day.mp3`

Los navegadores móviles pueden impedir el inicio automático. El control flotante **Música** permite activarla después de entrar.

## Fondo y recursos

El fondo original proporcionado está en `assets/images/fondo-principal.jpg`. El menú y las portadas usan paneles translúcidos azul/celeste de estilo vidrio. Los números del teclado, las flores y el pastel pixel-art son recursos SVG locales.

## Estructura

```text
proyecto01_azul/
├── index.html
├── style.css
├── script.js
├── content.js
├── README.md
└── assets/
    ├── audio/
    └── images/
```


## Correcciones de reproductor y acceso

- El reproductor utiliza un único elemento de audio. La pista anterior se pausa antes de iniciar la siguiente, por lo que no se mezclan canciones.
- La posición de cada pista se conserva mientras la página permanece abierta. Al volver al menú, `Acid Tunnel of Love` continúa desde donde quedó, sin reiniciarse.
- `Heart to Heart` se volvió a codificar como MP3 estándar estéreo a 44.1 kHz y 192 kbps para mejorar la compatibilidad con navegadores móviles.
- El campo del código ahora muestra el formato `__ / __ / ____` con guiones bajos que se sustituyen por los dígitos introducidos.
- El control de música pausa y reanuda la pista actual sin cambiarla.

Estas correcciones no modifican las cartas, sus textos, fechas, colores, fondos ni distribución.
