# Calculadora de Permisos de Construcción

App web (PWA) que estima el valor de un permiso de construcción en **San Pedro Sula, Honduras**, según el **Plan de Arbitrios 2027** (Gaceta Municipal del 31 dic. 2026; desde la versión 1.18) y la Ordenanza de Zonificación y Urbanización. Marca: **Tramita**. Interfaz y textos en **español**.

## Estructura

| Archivo | Contenido |
|---|---|
| `index.html` | Estructura de la página (HTML). Carga los tres archivos de abajo. |
| `css/estilos.css` | Todos los estilos. |
| `js/datos.js` | Tablas sin lógica: compatibilidad de usos (`COLS`, `CMP`), índices urbanísticos (`IDX`), actividades (`ACT`), zonas (`ZD`, `ZG`), cuadro 8 (`C8`), reducciones (`FAC`), multas (`MU`), requisitos (`REQ`) y la lista de la pestaña Documentos (`DOCS`). Se carga antes de `app.js`. |
| `js/app.js` | Lógica: cálculo, requisitos, guardado y visor de planos. Todo dentro de un bloque `{ }` para no crear variables globales. |
| `docs/` | Archivos que se descargan desde la pestaña Documentos. No se guardan para uso sin conexión. Ver `docs/LEEME.md`. |
| `terminos.html` | Términos de uso y privacidad (enlazado desde el pie). Usa `css/estilos.css`. |
| `sw.js` | Service worker para uso sin conexión. Pide la página, el CSS y el JS al servidor saltándose la caché del navegador (`cache: "no-cache"` y, al instalar, `"reload"`), porque GitHub Pages los guarda 10 minutos y el teléfono podía quedarse con la versión anterior. |
| `manifest.webmanifest`, `icons/` | Instalación como app en teléfonos. |
| `.nojekyll` | Publicación en GitHub Pages desde `main`, carpeta raíz, sin procesar con Jekyll. Es la única publicación: Netlify quedó desconectado (dic. 2026) y su `netlify.toml` se borró. |

No hay build ni dependencias locales. Las librerías externas se cargan desde CDN con versión fija: lector de DWG `@mlightcad/libredwg-web` y lector de PDF `pdfjs-dist@6.2.108` (jsdelivr, **versión `legacy/`**: la normal falla en teléfonos con navegador no tan reciente; también `legacy/web/pdf_viewer.mjs` y `pdf_viewer.css` para llenar PDF).

## Reglas de trabajo

- **Versión:** en cada cambio que se vaya a publicar, sube el número en el pie (`Versión X.Y.Z`) y en la constante `CACHE` de `sw.js` (línea 3: `permisos-sps-vX.Y.Z`). Sin eso, las apps instaladas no se actualizan. Si agregas un archivo propio, súmalo también a la lista `FILES` de `sw.js`.
  - **Tercer número (1.7.1, 1.7.2…):** cambios menores: corrección de textos, limpieza, depuración, arreglos de errores. También los ajustes a una función ya publicada (ej.: cambiar teclas o agregar altura ajustable al teclado tipo calculadora fue 1.14.1, no 1.15).
  - **Segundo número (1.8, 1.9…):** funciones nuevas (una multa, un tipo de obra, una herramienta del visor). El tercer número vuelve a 0 y se omite: 1.8, no 1.8.0.
  - **Primer número (2.0):** cambios grandes, como el lanzamiento con servidor o la versión Pro.
- **Probar antes de commit:** abre `index.html` con Live Preview y revisa el caso modificado y el ejemplo de referencia (abajo).
- **Textos:** español, frases cortas, en lenguaje del usuario final (no jerga técnica). Sin emojis. No repetir en un aviso lo que ya se ve en pantalla. **Antes de poner un texto, revisa que no sea redundante** con lo que ya dice otro texto, un botón o el propio dato (ej.: la tarjeta de área compuesta no dice "Área compuesta · N partes": eso ya se ve con "+ detalles"). Los comentarios de privacidad (los datos quedan en el dispositivo, no se suben a un servidor) no van en la interfaz: van en los términos de uso.
- **Listas:** todas las listas desplegables usan el componente `combo()` (lista propia con búsqueda), nunca un `<select>` visible. Las listas cortas (Uso, Tipo de vivienda, ¿Qué se regulariza?, Unidades del dibujo, Escala) van **sin búsqueda** (parámetro `nk` de `combo()`: se dibujan con un botón `.cbv` en lugar de una casilla de texto; una casilla de solo lectura seguía abriendo el teclado en algunos teléfonos), para que el teléfono no abra el teclado. Las largas (tipo de solicitud, zonificación, actividad, líneas de obra, multas) conservan la búsqueda.
- **Casillas de cantidad:** aceptan operaciones (+ − × ÷ y paréntesis) con `calcExpr()`; al salir o con Enter quedan solo con el resultado. El **resultado** no puede pasar de 9,999,999 (`QMAX`): si se pasa, la casilla muestra "Máximo 9,999,999", la línea vale 0 y no se redondea al salir (vale para teclado propio, teclado del teléfono y computadora; también al abrir un cálculo guardado). Además no se deja escribir de más: `excede()` rechaza la tecla si un número escrito o el resultado pasaría de 9,999,999 (teclado propio en `put`, teclado del teléfono y computadora con `beforeinput`); la casilla y la barra se sacuden (clase `lim`) y la barra muestra "Máximo 9,999,999" un momento. Por eso una operación cuyo resultado intermedio pasa del máximo (ej. 5000×2000÷4) no se puede escribir; hay que ordenarla (5000÷4×2000). El presupuesto declarado y el permiso anterior admiten hasta 11 cifras enteras (L 99,999,999,999.99).
- **Teclado tipo calculadora** (solo pantallas táctiles, `pointer: coarse`): las casillas de cantidad de las líneas de obra y la medida real al calibrar usan `inputmode="none"` y abren un teclado propio (`#kp`), parecido al de Excel. Filas: ( ) ÷ 7 8 9 borrar-un-carácter / ‹ › × 4 5 6 Borrar (todo) / tecla en blanco (sin función, para no dejar hueco) ⇥ − 1 2 3 Listo (✓, rojo Tramita, dos filas) / = (ancha) + 0 (ancha) . — ‹ › mueven el cursor, = resuelve sin cerrar, ⇥ pasa a la siguiente casilla de cantidad. Las teclas actúan al tocar (`pointerdown`), con el toque largo del sistema bloqueado (`touchstart` con `preventDefault`), para que mantener presionado no cierre el teclado (y si algo le quita el foco a la casilla mientras se toca una tecla, se le devuelve); mantener presionado borrar, ‹ o › repite la acción (a los 400 ms, cada 70 ms). No hay tecla para cambiar al teclado del teléfono (no se podía volver a la calculadora sin salir de la casilla). Arriba: barrita para ajustar la altura arrastrando (filas de 40 px como mínimo; el teclado nunca pasa del 50% de la pantalla; se guarda en `localStorage` "tramitaKpAlto"; al soltar, la página se mueve para que la casilla siga visible) y la operación con "= resultado". Colores con `light-dark()`: claro (beige, números en blanco) en modo claro y oscuro en modo oscuro. En computadora no aparece.
- **Cambios de reglas de cobro:** actualiza también este archivo.
- Commits pequeños, con mensaje que diga qué cambió y por qué.
- **Publicar:** después de probar, haz commit y súbelo a GitHub (`main`) sin preguntar; GitHub Pages publica solo (https://eshr-2000.github.io/calculadora-permisos-construccion-sps/). El dueño lo pidió así. Todas las rutas deben ser relativas (el sitio vive en una subcarpeta).
- **Visor de planos:** las mediciones se conservan al abrir otro archivo. Las de archivos anteriores quedan con su valor fijo (su escala ya no cambia), muestran el nombre del archivo y no se dibujan sobre el plano abierto; se pueden sumar y enviar a líneas de obra. Botón "Quitar todas" con doble toque. Cada medición se quita con la X de su esquina superior derecha.
- **Plano y mediciones guardados (1.17):** el último plano abierto se guarda en IndexedDB (base "tramita", almacén "planos", clave "ultimo") y las mediciones, la escala, las unidades y la página en `localStorage` "tramitaVisor" (`vGuardar()`, se llama desde `vList()`). La primera vez que se entra al visor, `vRecuperar()` vuelve a abrir el plano con `abrir(file, name, estado)` sin congelar sus mediciones. Si el plano no se puede abrir (sin conexión para el lector, o ya no está), sus mediciones quedan con valor fijo, como las de un archivo anterior. "Nuevo proyecto" borra también el plano y las mediciones (`vBorrar()`).
- **Sumar y restar áreas (1.16, lógica actual 1.17.4):** con Área por puntos o Área de polilínea aparecen arriba a la derecha del plano los botones apilados "Sumar +" y "Restar −" (teclas A y R). Funcionan como las teclas + y − de una calculadora (se pulsan, no quedan encendidos; solo destellan al tocarlos): cada pulsación cierra el área por puntos en curso (3 puntos o más), que entra con la operación pendiente anterior, y deja lista la nueva operación para la siguiente área. La primera área entra sumando. Cerrar un área tocando el primer punto, con doble clic o tocando un recinto con Área de polilínea también la agrega con la operación pendiente. Si no hay operación abierta y se acaba de medir un área (su tarjeta es la última), al pulsar + o − esa tarjeta pasa a ser la primera parte. **Terminar** (Enter) es el "=": cierra el área en curso y crea una sola medición "Área compuesta" con el detalle de sus partes (sin línea de subtítulo; el detalle va plegado y se abre con el botón "+ detalles" y se cierra con "− detalles", 1.17.5); con una sola parte que suma deja una tarjeta normal. Cancelar devuelve la primera área a su tarjeta. Las partes que se suman van rellenas y las que se restan rayadas en rojo. Abajo, una sola barra (se oculta la de puntos): la operación con la pendiente al final ("100.00 + 100.00 − …"; con más de 4 partes solo las últimas 3, precedidas de "…"), el total a la derecha, Deshacer (solo con puntos en curso; en teléfono "Deshacer", en computadora "Deshacer punto"), Cancelar y Terminar. Al cambiar de página o de archivo se termina sola. Sin pulsar Sumar o Restar, las áreas se miden como antes.
- **Sumar varias (1.17.7):** las tarjetas no llevan casilla "Sumar". En el encabezado de Mediciones, el botón **Sumar varias** (solo con 2 áreas o más) activa un modo de selección: cada tarjeta de área muestra un círculo y se marca tocándola; las distancias quedan atenuadas; se ocultan la X, la agarradera y "Enviar a líneas de obra" de cada tarjeta. Arriba, el total de las elegidas ("2 áreas", m²) con **Enviar a líneas de obra**. **Listo** (el mismo botón) sale y limpia la selección; enviar también sale. Sirve para sumar áreas de páginas o planos distintos. La tarjeta de distancia no lleva subtítulo "Distancia" (redundante).
- **Orden de las mediciones:** cada tarjeta tiene, pegada a su borde izquierdo, una franja de puntos pequeños para arrastrarla y cambiar su orden.
- **Referencias a objetos (OSNAP) y Orto:** botón con ícono tipo AutoCAD (activa o desactiva, tecla F3) y flecha que abre el menú (Extremo, Punto medio, Intersección, Perpendicular, Cercano, Centro; en teléfono, hoja desde abajo). Orto con su ícono (F8): el punto queda siempre en horizontal o vertical desde el anterior (Orto manda sobre las demás referencias); si esa línea cruza el dibujo cerca, se engancha en el cruce (marca "Orto"). Perpendicular como AutoCAD: basta con que el cursor toque la línea y el punto va al pie de la perpendicular desde el punto anterior; tiene prioridad sobre Cercano. La elección se guarda en `localStorage` "tramitaOsnap". Por defecto: extremo, medio, intersección y perpendicular. Solo funciona en DWG y DXF (en PDF todavía no hay geometría para engancharse). Solo la marca verde del tipo de referencia, sin texto; en teléfono la marca queda en el punto tocado.
- **Barra del visor:** cada botón lleva ícono. En computadora, ícono y nombre; en teléfono (≤ 600 px), solo íconos en dos filas (herramientas; ayudas: referencias, Orto, Ajustar, Capas, unidades abreviadas "m", "cm"…) y el nombre aparece al mantener presionado (`data-tip`, sin activar el botón). En PDF de varias páginas, la paginación y la escala van en la misma fila.
- **Unidades del dibujo:** la lista dice en qué unidad se dibujó el plano (no cambia la unidad del resultado, que siempre sale en m y m²). Opciones abreviadas en computadora y teléfono: m, cm, mm, pies, pulg, Calibrada. Al abrirla, encabezado "¿En qué unidad está dibujado el plano?" (parámetro `hd` de `combo()`); en computadora la etiqueta es "Unidades del dibujo" y en teléfono ese nombre sale al mantener presionado.
- **Medir en teléfono:** tocar coloca el punto; arrastrar con un dedo mueve el plano; **mantener presionado** (350 ms sin mover) activa una mira 64 px arriba del dedo (con referencias y Orto en vivo) y al soltar coloca el punto; con dos dedos se acerca. El aviso de ayuda en teléfono es corto y de letra pequeña.
- **Compartir recibo:** ícono discreto de compartir (tres puntos unidos) a la derecha de "Total estimado a pagar". Genera una **imagen** del recibo (dibujada en un canvas: encabezado Tramita, tipo, zona y uso, fecha, filas del desglose leídas de `#recBody`, total y aviso) y abre la lista de apps del dispositivo para elegir a dónde enviarla. Si el navegador no permite compartir archivos, copia la imagen; si tampoco, descarga el PNG. Al terminar muestra una marca de visto.
- **Mensajes de carga:** los que terminan en "…" (abrir plano, cambiar de página, abrir o imprimir un PDF) se muestran con tres puntos animados, con la función `carga()`.
- **Términos de uso:** si cambia lo que la app guarda, los servicios externos que usa o el tipo de resultado, actualiza `terminos.html` y su fecha.
- **Ancho de la página:** ningún número largo debe ensanchar la página (en teléfono movía el teclado): `html, body { overflow-x: clip }`. Los montos van **siempre en una sola línea**: el total, la barra de total, el presupuesto de líneas y el total de multas achican su letra si no caben; la tabla del desglose achica toda su letra (hasta 10 px) si un monto no cabe; sus tamaños van en `em` para que se achiquen juntos. La clase `.dz` la usan la tabla del desglose y la pestaña Documentos (`section.dz`); los estilos de Documentos van con `section.dz`.
- **Pestañas:** Proyecto, Calculadora, Visor de planos, Documentos. En teléfono (≤ 600 px), Documentos va dentro del menú "Más" de la cinta; en computadora se ven todas. Sin dirección (#) la app abre en Proyecto.

## Ejemplo de referencia (debe dar siempre lo mismo)

Obra nueva, ZUA-RES-R3, residencial H1. Vivienda 120 m², cerco hasta 3 m de 40 m², piscina de 30 m³. Presupuesto según plan de arbitrios L 1,110,000.

| Caso | Total |
|---|---|
| Sin multas | L 13,875 |
| Con multa por cierre de obra (4%) | L 58,275 |
| Regularización de obra nueva | L 58,275 |

## Reglas de cálculo

### Presupuesto y tasa
- **Presupuesto según plan de arbitrios** = suma de (cantidad × costo base del cuadro 8) de cada línea de obra.
- **Monto a cobrar** = el mayor entre ese presupuesto y el presupuesto declarado por el contribuyente.
- **Tasa de permiso** = 1% del monto a cobrar. Se suman todas las líneas y luego se aplica el 1%.
- La tasa del 2% por excedente o modificación sin autorización **no se aplica** (la municipalidad normalmente no la cobra), salvo la tasa por área excedente de vivienda (abajo).
- **Constancias** (L 200) son trámites aparte y no entran al permiso.

### Cuadro 8 (costo base)
- Edificio de uno o más niveles, cualquier uso: L 11,000/m². Nivel de estacionamiento L 8,500/m², sótano L 9,500/m².
- Vivienda unifamiliar (H1): un solo costo según el rango del área total: hasta 50 m² L 6,000; 50.01–100 L 7,500; 100.01–300 L 8,000; más de 300 L 9,500. **En H2–H5 la vivienda usa L 11,000/m².**
- **Ampliación de vivienda unifamiliar (H1)** (también regularización de una ampliación): el rango se elige con el **área total = existente + ampliación**, y el costo se cobra solo sobre los m² de la ampliación. La línea "Vivienda" muestra dos casillas lado a lado, "Ampliación (m²)" y "Existente (m²)", y debajo del subtotal la vivienda total. Ej.: 150 m² existentes + 40 m² → rango 100.01–300 (L 8,000) × 40 m² = L 320,000; permiso L 3,200 (sin revisión vial).
- Vivienda de interés social (CONVIVIENDA), obra nueva: L 1.00 por vivienda (cuota fija, sin el 1% y sin revisión vial). Ese es el valor del permiso: la regularización cobra 4 veces ese valor (L 4.00 por vivienda, total L 5.00).
- Bodega o industria L 8,500 (con mezzanine L 9,000); gasolinera (canopy) L 8,500.
- Cerco hasta 3 m L 750/m²; mayor a 3 m L 1,500/m². Muro de contención L 2,000/m³.
- Techo de lámina L 1,200/m²; concreto o lámina a losa L 2,500/m²; lámina a lámina L 500/m².
- Demolición L 200/m². Pavimentos y estacionamientos (con o sin techo) L 1,500/m².
- Cisterna L 1,200/m³; piscina L 4,000/m³; otras obras bajo el suelo L 1,200/m³. Fachadas L 4,750/m².
- Con uso residencial, la lista de descripciones solo muestra obras aplicables a vivienda (sin bodegas, gasolinera, edificio, vallas ni torres).
- Con uso no residencial, la lista no muestra "Vivienda" ni "Vivienda: área excedente".

### Reducciones por tipo de solicitud
- Remodelación, cambio de uso y modificación de proyecto: las líneas de obra se valoran al **50%**. El presupuesto declarado **no** se reduce.
- **Remodelación de vivienda unifamiliar (H1): exenta** de permiso (art. 286, remodelación interna sin cambio de uso). Total L 0; requisitos bloqueados; el ícono "i" muestra el texto de las obras exentas del art. 286.
- **Renovación:** 25% del valor del permiso aprobado anteriormente; si el permiso está vencido, multa adicional del 10% de ese valor. VIS: L 1.00.
- **Anteproyecto:** cuota fija según área total (Plan 2027): hasta 1,500 m² L 1,800; 1,501–3,000 m² L 2,500; más de 3,000 m² L 4,000 (en 2026 eran L 1,500 / 2,000 / 2,500). No aplica a vivienda unifamiliar (cuadro 8; tampoco a VIS): se muestra en L 0 con ese aviso.
- **Anteproyecto dentro del permiso (1.16.1):** en usos que no son vivienda unifamiliar, la revisión de anteproyecto se suma al total en **obra nueva** y en **ampliación o remodelación de más de 100 m²**. El área es la suma de m² construidos de las líneas de obra (vivienda, edificio, estacionamiento, sótano, bodega, gasolinera). Sin reducción del 50%, sin revisión vial y fuera del valor del permiso (no entra en multas). No se suma en regularización.

### Revisión vial (art. 232)
- 25% de la tasa de permiso (la parte del 1%).
- Aplica a obra nueva (incluida vivienda unifamiliar), ampliación y cambio de uso.
- No aplica a demolición, ampliación o remodelación de vivienda unifamiliar, obra complementaria, obra especial ni modificación de proyecto. Tampoco sobre cargos fijos (vallas, torres) ni sobre la cuota fija de vivienda de interés social (el art. 232 no la menciona).

### Regularización
- Tipo de solicitud propio, con subtipo "¿Qué se regulariza?" (obra nueva, ampliación, remodelación, cambio de uso, complementaria, especial, demolición). No aplica a modificación, renovación ni anteproyecto.
- Se cobra: tasa según el subtipo + revisión vial si aplica + **multa del 4% del monto a cobrar** (equivale a 4 veces el valor del permiso), una sola vez.
- Base: cuadro 8 del Plan 2027 ("4 veces el valor del permiso por regularización"). El art. 231 (proceso de regularización) quedó **eliminado** en el Plan 2027, por eso la app ya no lo cita.
- La compatibilidad de uso se verifica igual que en cualquier trámite, también en vivienda unifamiliar (H1). La excepción para H1 venía del art. 231 de 2026 y se quitó en 1.18.1.
- Requisitos: los del F-01 según el subtipo (misma columna que la obra equivalente).

### Área excedente de vivienda
- Línea "Vivienda: área excedente": m² excedentes × costo de vivienda según el área total de la vivienda (H1) o L 11,000 (H2–H5), con tasa del **2%**, sin reducción del 50%.
- La multa fija por exceder el área aprobada (L 1,875 si el monto a cobrar es hasta L 250,000; L 3,750 si es mayor) va aparte en la sección de multas.

### Vallas y torres (cargos fijos)
- Base para valla o rótulo unipolar L 20,000 (art. 227); torre o antena L 60,000 (art. 228).
- **Valor del permiso** = el mayor entre (1% de las demás obras + cargos fijos) y (1% del presupuesto declarado).
- Sin revisión vial sobre cargos fijos. Regularización = 4 veces el valor del permiso (ej. valla: 4 × 20,000 = 80,000).

### Multas (sección 3 de la calculadora, líneas que se agregan)
- **Obra iniciada sin permiso: quitada en 1.18.** El Plan 2027 eliminó el inciso H del cuadro 12 (200% del valor de la licencia). Un cálculo guardado con esa multa la ignora al abrir.
- Cierre de obra o regularización: 4% (oculta si el tipo ya es Regularización).
- No detener la obra tras el primer paro: L 2,500. No acatar la segunda orden de paro: L 10,000.
- Material en la vía pública: L 1,000 por paro, máximo 2.
- No respetar retiros u otra disposición: L 5,000. Incumplir COS o CUS: L 6,000.
- Cerco en área de utilidad pública: L 750/ml. Edificación en área de utilidad pública: L 2,000/m².
- Negar ingreso a inspección (segunda vez): L 5,000. No colocar rótulo del permiso: 5% de la tasa. Bodegaje de decomisos: L 100/día.
- No incluidas a propósito: recargos del 2%, multas de urbanizaciones y lotificaciones.
- Plan 2027, art. 283: el primer paro se llama "notificación de advertencia"; los montos no cambiaron. Cuadro 12 cambió de letras (rótulo 5% = D; no renovar 10% = G).

### Zonificación y uso
- La compatibilidad (tabla de usos por zona) es un filtro: uso prohibido = obra no viable, no se calcula. Uso con restricción = se calcula con aviso. Zonas RE1/RE2 = reglamento de zonas especiales.
- Los índices urbanísticos (COS, CUS, niveles, retiros) se muestran como referencia; todavía no se verifican.
- Usos no residenciales en zonas ECO: se muestran los índices de esa zona. Comercio C1–C2 y servicios S1–S2 fuera de su zona (donde la compatibilidad lo permite): índices de ZUA-ECO-COM (o ZUE-ECO-COM en zonas ZUE), según la nota 4 del cuadro, con un aviso. C3, S3, industria, equipamiento y demás fuera de su zona: sin índices (casos no previstos: Comisión Técnica, nota 5).
- Las zonas económicas se escriben con **ECO** (ZUA-ECO-COM, ZUA-ECO-IND, ZUA-ECO-LOG, ZUA-ECO-TUR, ZUE-ECO-COM, ZUE-ECO-IND, ZUE-ECO-LOG), como en el cuadro de índices. Un cálculo guardado con el nombre anterior (ECON) se corrige solo al abrir.

## Pestaña Proyecto
- Contiene **1 Tipo de solicitud** y **2 Zonificación y uso** (antes estaban en la calculadora; conservan sus ids) y, opcionales, **3 Solicitante**, **4 Inmueble**, **5 Descripción del proyecto** y **6 Profesionales**.
- Cuando 1 y 2 están completas y la obra es viable aparece "¿Cómo quieres seguir?": **Calcular ahora** (va a la calculadora) o **Completar datos del proyecto** (despliega 3 a 6). La elección se recuerda; si eligió calcular, queda la barra "Datos del proyecto (opcional) · Completar".
- Las secciones 3 a 6 se pliegan; cada una muestra cuántos **datos principales** lleva (marcados con *): Solicitante = en calidad de, nombre, identidad, un teléfono, correo, dirección para notificaciones (+ razón social si es representante legal); Inmueble = clave catastral, área del terreno, dirección; Descripción = descripción, material principal, tiempo; Profesionales = nombre y colegiado de diseño.
- Un solo proyecto, guardado en el dispositivo (`localStorage` "tramitaProyecto"). "Nuevo proyecto" (antes "Nuevo cálculo") borra todo. Guardar varios proyectos queda para más adelante (versión Pro).
- La calculadora muestra arriba un resumen compacto (tipo · zona · uso) con Cambiar, Completar y Requisitos; sus secciones son 1 Presupuesto declarado, 2 Líneas de obra, 3 Multas.
- **Llenado automático (1.15):** al tocar **Llenar** en Documentos, `prellenar()` escribe en el PDF (con `annotationStorage` de pdf.js, antes de mostrarlo) los datos del proyecto y de la calculadora, según `datosForm()`. Solo casillas con dato; lo demás queda para llenarlo a mano; Limpiar lo borra todo.
  - **F-01:** solicitante (nombre, razón social, RTN, identidad, nacionalidad, dirección para notificaciones, correo, teléfonos, Propietario/Representante legal), inmueble (dirección en dos renglones, área, clave catastral), descripción, materiales, tiempo, los cinco profesionales; tipo de obra según el tipo de solicitud (obra nueva menor o mayor de 100 m² según el área construida: vivienda, edificio, estacionamiento, sótano, bodega, gasolinera); uso (H1 unifamiliar, H5 bifamiliar, H2 multifamiliar, H3 en serie, H4 agrupación, VIS; C comercial, S servicios, LOG almacenamiento, I industria, TUR turístico, equipamientos); obras complementarias desde las líneas de obra (cerco, techo, demolición, muro, cisterna, pavimentos); áreas existente/nueva/total (m²); costo = presupuesto declarado o, si no hay, el del plan de arbitrios (sin "L", el formulario ya lo trae).
  - **Declaraciones:** profesionales (propietario, clave catastral, fecha); guía ambiental (propietario, identidad, catastro, teléfono, constructor = profesional de ejecución, fecha); promesa de venta (clave catastral, fecha); autorización de vecinos (autorizado = solicitante, obra = descripción en tres renglones, clave catastral, fecha). La fecha es la de hoy (día, mes en letras, año).

## Pestaña Documentos
- Lista en `DOCS` (`js/datos.js`), agrupada por categoría. Cada elemento: título, descripción, tipo, `url` y fecha de vigencia.
- `url` vacío = se muestra "Próximamente". Archivos propios van en `docs/`; sitios externos con dirección completa.
- El elemento con `principal: true` (la solicitud de permiso en línea) va primero en Plataformas oficiales, resaltado. Hay un solo formulario para todas las solicitudes: el F-01.
- Los PDF de `docs/` (F-01, declaraciones juradas y autorización de vecinos) tienen casillas para llenar en pantalla (`editable: true`). Si la municipalidad cambia un formulario, hay que volver a ubicar las casillas sobre el PDF nuevo.
- La declaración jurada de promesa de venta es un rediseño propio (mismo texto legal), con espacios para los comparecientes, los datos del contrato (vendedor, comprador, inmueble, clave catastral, matrícula), fecha y nombre e identidad bajo cada firma (se llenan solos desde los datos de cada compareciente).
- Los PDF editables tienen botón **Llenar**: se abren dentro de la app con el visor de pdf.js (`pdf_viewer.mjs`, mismo CDN y versión) con los formularios activos. El botón **Imprimir** dibuja cada página como imagen con lo escrito (no queda editable) y abre la ventana de impresión, donde también se puede guardar como PDF. El documento vacío se baja con el botón de ícono de descarga (flecha) de la lista; todos los archivos usan ese ícono y los sitios web el botón Abrir. Todo ocurre en el dispositivo.
- Normativa: Plan de Arbitrios 2027 (Gaceta Municipal del 31 dic. 2026; copia comprimida de 73 a 37 MB: páginas reescaladas a 1000 px de ancho, pasadas de CMYK a RGB y con capa de texto OCR (tesseract, español) para buscar y copiar), Plan de Arbitrios 2026 (se conserva) y Ordenanza de Zonificación (copias comprimidas: imágenes reducidas, mismo contenido; la Ordenanza pesa 67 MB por sus mapas vectoriales), cuadro de compatibilidad y cuadro de índices.
- Agregar o cambiar un archivo o enlace es un cambio menor (tercer número de versión).

## Pendientes conocidos
- Visor: referencias en PDF vectoriales.
- Verificar la lectura de DWG en el sitio publicado (en la vista de artifacts de Claude no funciona por seguridad).
- Más adelante: mover el motor de cálculo y las tablas a un servidor (proteger el código), y definir la versión gratuita vs. Pro.
