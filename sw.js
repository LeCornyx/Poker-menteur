// Poker Menteur : fonctionne hors connexion après la première ouverture
const CACHE = "poker-menteur-v3";
const FILES = ["./", "index.html", "manifest.webmanifest", "manrope-latin.woff2", "sora-latin.woff2", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  // seulement les anciens caches de ce jeu : les autres jeux publiés sur la même adresse partagent cette liste
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("poker-menteur-") && n !== CACHE).map(n => caches.delete(n)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  // réseau d'abord (pour recevoir les mises à jour), cache si hors ligne
  e.respondWith(fetch(e.request).then(r => {
    // une réponse en erreur ne remplace jamais la copie gardée (« opaque » : fichiers d'un autre site)
    if (r.status === 200 || r.type === "opaque") {
      const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy));
    }
    return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
});
