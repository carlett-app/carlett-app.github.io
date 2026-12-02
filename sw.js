// Service worker: guarda la "carcasa" de la app para abrirla rápido y sin cobertura.
// Los datos (clientes, pedidos) siempre se piden a Supabase; nunca se cachean aquí.
// v49: si el servidor de la web no responde en 4 s (p. ej. bloqueos de LaLiga a Cloudflare),
// se abre la copia guardada en el móvil en lugar de quedarse la pantalla negra.
const V = "carlett-pedidos-v49-futbol";
const SHELL = ["./", "config.js", "fotos.js", "demo.js", "alta_cliente.js", "gastos.js", "manifest.webmanifest",
  "icon.svg", "icon-192.png", "icon-512.png", "vendor/supabase-2.45.4.js"];
const ESPERA_MS = 4000;
let lentFins = 0;   // si el servidor acaba de fallar, 30 s sin esperar: copia guardada al momento
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.hostname.endsWith("supabase.co")) return;   // datos: siempre red
  if (u.origin !== location.origin) return;                                      // fuentes externas: el navegador
  const xarxa = fetch(e.request).then(r => {
    if (r.ok && !r.redirected) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); }
    return r;
  });
  const guardat = () => caches.match(e.request, { ignoreSearch: e.request.mode === "navigate" })
    .then(r => r || (e.request.mode === "navigate" ? caches.match("./") : undefined));
  // red primero (para recibir actualizaciones); si tarda más de 4 s o falla, la copia guardada
  e.respondWith(new Promise(resolve => {
    let fet = false;
    const usaGuardat = () => guardat().then(r => { if (r && !fet) { fet = true; resolve(r); } return r; });
    const t = setTimeout(() => { lentFins = Date.now() + 30000; usaGuardat(); }, Date.now() < lentFins ? 0 : ESPERA_MS);
    xarxa.then(r => { clearTimeout(t); lentFins = 0; if (!fet) { fet = true; resolve(r); } })
      .catch(() => { clearTimeout(t); usaGuardat().then(r => { if (!fet) { fet = true; resolve(r || Response.error()); } }); });
  }));
  e.waitUntil(xarxa.catch(() => {}));
});