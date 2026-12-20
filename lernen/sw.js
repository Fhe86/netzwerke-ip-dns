/* Offline-Speicher der Lern-App "Netzwerk-Profi". build.py setzt VERSION und DATEIEN ein.
   Seiten: erst Netz (Updates kommen sofort an), ohne Netz aus dem Speicher.
   Bilder, PDF, Manifest: aus dem Speicher, sonst Netz. */
const VERSION = "2b84a54f80b1";
const DATEIEN = ["./", "icons/v1/apple-touch-icon.png", "icons/v1/favicon-32.png", "icons/v1/favicon.svg", "icons/v1/icon-192.png", "icons/v1/icon-512.png", "index.html", "manifest.webmanifest", "merkblatt.pdf"];
const CACHE = "netzwerk-profi-" + VERSION;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("netzwerk-profi-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  const istSeite = req.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith(".html");
  if (istSeite) {
    e.respondWith(
      fetch(req).then((r) => {
        if (r.ok) { const k = r.clone(); caches.open(CACHE).then((c) => c.put(req, k)); }
        return r;
      }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match("./")))
    );
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req)));
});
