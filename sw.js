/* Service worker : coquille de l'app + cache des tuiles pour usage hors-ligne */
const VERSION = "v1";
const SHELL = "shell-" + VERSION;
const TILES = "tiles-v1";               // partagé avec la page (préchargement)
const MAX_TILES = 6000;
const SHELL_FILES = [
  "./", "index.html", "data.js", "layers.js", "manifest.webmanifest", "favicon.svg", "favicon.ico",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png",
  "https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js",
  "https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css"
];
const TILE_HOSTS = ["tiles.openfreemap.org", "server.arcgisonline.com"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(SHELL).then(c => Promise.all(SHELL_FILES.map(f => c.add(f).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("shell-") && k !== SHELL).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

async function trim(cache) {
  const keys = await cache.keys();
  if (keys.length > MAX_TILES) await Promise.all(keys.slice(0, keys.length - MAX_TILES + 300).map(k => cache.delete(k)));
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.hostname === "api.github.com" || url.hostname.endsWith("githubusercontent.com") || url.hostname === "api.open-meteo.com") return; // réseau seulement

  // Tuiles, styles, polices, sprites : cache d'abord, puis réseau (et on mémorise)
  if (TILE_HOSTS.includes(url.hostname)) {
    e.respondWith((async () => {
      const cache = await caches.open(TILES);
      const hit = await cache.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res.ok) { cache.put(req, res.clone()); trim(cache); }
        return res;
      } catch (err) { return hit || Response.error(); }
    })());
    return;
  }

  // Navigation : page depuis le réseau si possible, sinon cache
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(SHELL).then(ca => ca.put("index.html", c)); return r; })
      .catch(() => caches.match("index.html").then(r => r || caches.match("./"))));
    return;
  }

  // Fichiers de l'app et bibliothèques : stale-while-revalidate
  if (url.origin === location.origin || url.hostname === "unpkg.com") {
    e.respondWith((async () => {
      const cache = await caches.open(SHELL);
      const hit = await cache.match(req, { ignoreSearch: true });
      const net = fetch(req).then(r => { if (r.ok) cache.put(req, r.clone()); return r; }).catch(() => null);
      return hit || (await net) || Response.error();
    })());
  }
});
