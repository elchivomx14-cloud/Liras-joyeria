# Lira’s Joyería (Cloudflare Worker + base de datos D1)

- `public/` → la página y las fotos
  - `index.html` → la página ya construida (no se edita a mano, ver "Cambiar el diseño")
  - `img/` → las fotos originales; `img/t/` → miniaturas de 640 px que se cargan en las tarjetas
  - `fonts/` → Anton, Cardo (cursiva) y DM Sans, alojadas en el propio sitio (licencia OFL incluida)
- `diseno/` → el código fuente de la página (estilos, estructura, scripts) y su script de construcción
- `src/worker.js` → el Worker: API, acceso con usuario y clave, y subida de fotos
- `schema.sql` → las tablas de la base de datos D1
- `wrangler.toml` → configuración (hay que pegar el ID de tu base de datos)
- `respaldo-original/` → las páginas anteriores (`index-anterior.html` es la original; `index-version-esmeralda.html` es el diseño verde y negro de la versión previa) y las 5 fotos tal como venían. Para volver a una, cópiala a `public/index.html`. La versión esmeralda usaba la letra Italiana: está en `respaldo-original/fonts-esmeralda/` y hay que copiarla a `public/fonts/`.

Usuario, clave y llave de sesión NO van en el repositorio. Se guardan como secretos en Cloudflare
(`ADMIN_USER`, `ADMIN_PASSWORD`, `SESSION_SECRET`).

## Cambiar el diseño

`public/index.html` se genera desde `diseno/src/`:

- `style.css` → colores, tipografía, espacios y animaciones (los colores están al inicio, en `:root`: `--gold` es el dorado, `--em` el esmeralda, `--bg` el fondo)
- `body.html` → el orden y el contenido de las secciones
- `card.js` y `app.js` → las tarjetas, el visor de fotos, el panel de administración, el reloj y las animaciones (motor de resortes, cámara 3D del inicio, inclinación de tarjetas, botones con imán, selector con píldora)

Después de cambiar algo, ejecuta `npm run build` (hace falta Node 18 o más) y despliega con `npm run deploy`.

## Textos editables

Cada texto editable lleva un número en `data-t`. Los números 0 a 29 son los de la versión anterior, así que
los textos que ya guardaste en la base de datos siguen apareciendo. Los textos nuevos usan números desde el 100 (hoy llegan hasta el 118).
No cambies un número existente: el texto guardado en D1 se enlaza por él.

## Fotos nuevas

Desde el panel de administración (`/#admin`) se suben igual que antes. El panel reduce cada foto a 1080 px de ancho
como máximo antes de guardarla. Las fotos subidas así se muestran tal cual; solo las de `public/img/` usan miniatura
(`public/img/t/`). Si agregas fotos a `public/img/` a mano, crea también la miniatura con el mismo nombre.

## Qué cambió en las fotos

Cinco fotos (cadenas 03, 07 y 13, anillos 03 y pulseras 06) tenían una franja brillante de 2 px en el borde derecho.
Se recortaron 4 px de ancho; los originales están en `respaldo-original/fotos-sin-recortar/`.

## Cómo funciona el inicio animado

El inicio es una escena 3D que avanza con el scroll: la cámara recorre Cadenas, Anillos y Relojes, y pasa
junto a fotos de la colección. En `body.html`, cada objeto de la escena (`class="o ..."`) lleva su posición
en `data-x`, `data-y` (como fracción del ancho y del alto de la pantalla) y `data-z` (profundidad: más negativo =
más lejos). Las fotos que vuelan se toman de la colección (`data-wp="cadenas:0"` = primera foto de cadenas), así
que si cambias la primera foto de una categoría desde el panel, el inicio también se actualiza.

Si la persona tiene activado "reducir movimiento" en su dispositivo, o no hay JavaScript, la página muestra el
mismo contenido sin la escena 3D: título, tres bloques de texto y la colección completa.

## Probar en tu computadora

Cualquier servidor estático sirve para ver `public/` (por ejemplo `npx serve public`). Las funciones de
administración y los datos publicados necesitan el Worker (`npx wrangler dev`).
