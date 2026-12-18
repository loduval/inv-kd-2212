// Garde la page disponible sans réseau une fois ouverte une première fois (cache d'abord, mise à jour en arrière-plan).
var PREFIXE = "dungs-inventaire-", CACHE = PREFIXE + "2.5.1";
self.addEventListener("install", function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(["./", "./index.html", "./manifest.webmanifest"]); })); self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n.indexOf(PREFIXE) === 0 && n !== CACHE; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== self.location.origin) return;   // GitHub et autres sites : jamais mis en cache
  var maj = fetch(e.request).then(function (rep) { if (rep && rep.ok) { var copie = rep.clone(); return caches.open(CACHE).then(function (c) { return c.put(e.request, copie); }).then(function () { return rep; }); } return rep; });
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || maj; }).catch(function () { return maj; }));
  e.waitUntil(maj.catch(function () {}));
});
