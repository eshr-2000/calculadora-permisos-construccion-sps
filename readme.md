# Calculadora de Permisos de Construcción

San Pedro Sula - Plan de Arbitrios 2026 · Versión 1.5 · © 2026 Tramita. Todos los derechos reservados.

Página web estática: no necesita servidor, base de datos ni instalación. Funciona en computadora y teléfono, y se puede instalar como app (PWA) para usarla sin conexión.

## Contenido

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La calculadora completa (diseño, datos y cálculos en un solo archivo). |
| `manifest.webmanifest` | Nombre, colores e íconos para instalarla como app en el teléfono. |
| `sw.js` | Guarda la app en el dispositivo para que funcione sin internet. |
| `icons/` | Íconos de la app y del navegador. |
| `.nojekyll` | Evita que GitHub Pages procese los archivos. |

## Publicar

Sube **todo el contenido de esta carpeta** (no la carpeta en sí) a la raíz del sitio. La app debe servirse por **https** para que funcione la instalación y el modo sin conexión; las tres opciones de abajo ya lo hacen.

### Opción 1: GitHub Pages
1. Crea un repositorio nuevo en GitHub (por ejemplo `calculadora-permisos`).
2. En el repositorio, toca **Add file → Upload files**, arrastra todos los archivos y la carpeta `icons`, y confirma con **Commit changes**.
3. Ve a **Settings → Pages**. En **Source** elige **Deploy from a branch**, rama `main`, carpeta `/ (root)`, y guarda.
4. En uno o dos minutos la página queda en `https://TU-USUARIO.github.io/calculadora-permisos/`.

### Opción 2: Vercel
1. Sube los archivos a un repositorio de GitHub (pasos 1 y 2 de arriba).
2. En vercel.com elige **Add New → Project**, importa el repositorio y deja la configuración como está (**Framework Preset: Other**, sin comando de build).
3. Toca **Deploy**. Cada cambio que subas a GitHub se publica solo.

### Opción 3: Netlify (sin GitHub)
1. Entra a app.netlify.com/drop.
2. Arrastra la carpeta completa. Queda publicada al instante con un enlace propio.

## Instalar en el teléfono
- **Android (Chrome):** abre la página → menú ⋮ → **Instalar app** o **Agregar a pantalla de inicio**.
- **iPhone (Safari):** abre la página → botón **Compartir** → **Agregar a pantalla de inicio**.

## Publicar una versión nueva
1. Reemplaza `index.html` (y otros archivos que cambien).
2. En `sw.js`, cambia el número de la primera línea, por ejemplo `permisos-sps-v1.0` → `permisos-sps-v1.1`. Esto obliga a los teléfonos a descargar la versión nueva.
3. En `index.html`, actualiza el número de versión del pie de página.

## Notas
- Los datos que escribe cada usuario (líneas, multas, requisitos marcados) se guardan solo en su propio navegador; no se envían a ningún servidor.
- La tipografía se carga de Google Fonts; sin conexión, la app usa la fuente del sistema.
- Resultado referencial: no sustituye la orden de pago oficial de la Municipalidad de San Pedro Sula.
