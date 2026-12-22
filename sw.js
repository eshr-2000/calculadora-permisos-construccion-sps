// Calculadora de Permisos de Construcción · funcionamiento sin conexión
// Al publicar una versión nueva, cambia el número de CACHE para que los teléfonos la descarguen.
const CACHE = "permisos-sps-v1.17.6";
const FILES = ["./", "index.html", "css/estilos.css", "js/datos.js", "js/app.js", "terminos.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png", "icons/favicon-48.png"];

self.addEventListener("install", e => {
    // cache: "reload": baja los archivos del servidor, no de la caché del navegador (GitHub Pages la guarda 10 minutos)
    e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
    e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
    const req = e.request;
    if (req.method !== "GET") return;
    const url = new URL(req.url);
    // Página: primero la red (para recibir actualizaciones), si no hay conexión usa la copia guardada.
    if (req.mode === "navigate") {
        const pag = url.pathname.endsWith("terminos.html") ? "terminos.html" : "index.html";
        e.respondWith(fetch(req, { cache: "no-cache" }).then(r => { const c = r.clone();
            if (r.ok) caches.open(CACHE).then(x => x.put(pag, c)); return r; }).catch(() => caches.match(pag)));
        return;
    }
    // Archivos de la carpeta docs/: siempre desde la red, no se guardan (pueden pesar mucho).
    if (url.origin === location.origin && url.pathname.includes("/docs/")) return;
    // Estilos y código propios: también primero la red, para que la página y su código sean siempre de la misma versión.
    if (url.origin === location.origin && /\.(css|js)$/.test(url.pathname)) {
        e.respondWith(fetch(req, { cache: "no-cache" }).then(r => { if (r.ok) { const c = r.clone();
                caches.open(CACHE).then(x => x.put(req, c)); } return r; }).catch(() => caches.match(req, { ignoreSearch: true })));
        return;
    }
    // Íconos y fuentes de Google: primero la copia guardada.
    if (url.origin === location.origin || url.host.endsWith("fonts.googleapis.com") || url.host.endsWith("fonts.gstatic.com")) {
        e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
            if (r.ok || r.type === "opaque") { const c = r.clone();
                caches.open(CACHE).then(x => x.put(req, c)); }
            return r;
        })));
    }
});