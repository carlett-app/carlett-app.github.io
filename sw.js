// Service worker: guarda la "carcasa" de la app para abrirla rápido y sin cobertura.
// Los datos (clientes, pedidos) siempre se piden a Supabase; nunca se cachean aquí.
const V = "carlett-pedidos-v48-gastos-editar";
const SHELL = ["./", "config.js", "fotos.js", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png",
  "vendor/supabase-2.45.4.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.hostname.endsWith("supabase.co")) return;   // datos: siempre red
  // red primero (para recibir actualizaciones), caché si no hay conexión
  e.respondWith(fetch(e.request).then(r => { if (r.ok && !r.redirected && (u.origin === location.origin || u.hostname === "cdn.jsdelivr.net")) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match("./"))));
});
