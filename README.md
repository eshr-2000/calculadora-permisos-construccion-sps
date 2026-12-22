# Calculadora de Permisos de Construcción

San Pedro Sula - Plan de Arbitrios 2026 · Versión 1.17.7 · © 2026 Tramita. Todos los derechos reservados.

Página web estática: no necesita servidor, base de datos ni instalación. Funciona en computadora y teléfono, y se puede instalar como app (PWA) para usarla sin conexión.

## Contenido

| Archivo | Para qué sirve |
|---|---|
| `index.html` | Estructura de la página. |
| `css/estilos.css` | Diseño de la calculadora. |
| `js/datos.js` | Tablas del Plan de Arbitrios y de la Ordenanza. |
| `js/app.js` | Cálculos, requisitos y visor de planos. |
| `manifest.webmanifest` | Nombre, colores e íconos para instalarla como app en el teléfono. |
| `sw.js` | Guarda la app en el dispositivo para que funcione sin internet. |
| `icons/` | Íconos de la app y del navegador. |
| `CLAUDE.md` | Reglas del proyecto y de cálculo para Claude Code. |

## Flujo de trabajo

El código vive en este repositorio privado de GitHub. Se edita en VS Code con Claude Code y GitHub Pages publica cada cambio que se sube a la rama `main` (https://eshr-2000.github.io/calculadora-permisos-construccion-sps/). Las reglas del proyecto y de cálculo para Claude están en `CLAUDE.md`.

Para probar en tu computadora: abre `index.html` con la extensión Live Preview de VS Code.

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
