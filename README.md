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

## Panel de administración

Se abre de tres maneras: con el botón **Panel** que siempre está arriba, en la barra, con el enlace **Acceso del equipo** al final de la página, o escribiendo `#admin` al final
de la dirección (por ejemplo `https://tu-sitio/#admin`). Pide usuario y clave y se abre a pantalla completa, con
tres pestañas y una barra fija abajo:

- **Fotos** → una lista por categoría (Cadenas, Zarcillos, Anillos, Pulseras, Billeteras, Relojes). Cada pieza se puede
  renombrar, ponerle precio, subir o bajar de lugar, cambiar de foto, mover a otra categoría o quitar. También se agregan
  fotos nuevas.
- **Textos** → todos los textos de la página en una lista, ordenados por sección, con "Restablecer" para volver al original.
- **Contacto** → número de WhatsApp y enlace de Instagram.
- **Barra de abajo** → *Publicar cambios*, *Copiar respaldo* (copia todo el contenido para guardarlo) y *Descartar cambios*.

Nada se publica hasta pulsar *Publicar cambios*. Una vez dentro, arriba de la página queda una barra con *Panel*
y *Editar en la página* (para escribir directamente sobre un texto y mover o editar piezas desde su tarjeta).

El panel necesita el Worker y la base de datos de Cloudflare. En GitHub Pages el sitio se ve completo, pero el panel no
puede guardar nada.

## Si el panel dice que no puede conectar

El panel habla con el Worker de Cloudflare. Para saber qué falta, abre en el navegador `https://TU-SITIO.pages.dev/api/me`:

- Si ves **la página de la tienda** (y no un texto corto entre llaves), Cloudflare no está ejecutando el servidor: en el
  repositorio faltan las carpetas `functions/` y `src/`. Súbelas (y `public/_routes.json`) y espera a que Cloudflare publique de nuevo.
- Si ves `{"error":"Falta configurar SESSION_SECRET en Cloudflare"}` → agrega el secreto `SESSION_SECRET` (cualquier texto largo y al azar).
- Si ves `{"admin":false,"csrf":null,"ready":false}` → faltan `ADMIN_USER` y `ADMIN_PASSWORD`.
- Si ves `{"admin":false,"csrf":null,"ready":true}` → el servidor está bien; si aun así no entra, revisa usuario y clave.
- Si al entrar dice "Error del servidor" → falta enlazar la base de datos D1 con el nombre `DB`, o ejecutar `schema.sql` en ella.

Los secretos y la base de datos se configuran en Cloudflare, en *Workers y Pages → tu proyecto → Configuración*
(*Variables y secretos* y *Enlaces*). Después de cambiarlos hay que volver a publicar (reintentar el despliegue).

## Fotos nuevas

Desde el panel de administración se suben igual que antes. El panel reduce cada foto a 1080 px de ancho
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
