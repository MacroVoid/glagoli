
const prefix = "irregular-verbs:" + self.registration.scope + ":";
const cacheName = prefix + "26c6015de619";
const assets = ["index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"].map(path => new URL(path, self.registration.scope).href);
const home = assets[0];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(assets.map(url => new Request(url, { cache: "reload" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const page = request.mode === "navigate" &&
    (url.pathname === new URL(self.registration.scope).pathname || url.pathname === new URL(home).pathname) &&
    url.origin === self.location.origin;
  if (!page && !assets.includes(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(page ? home : request);
    return cached || fetch(request);
  })());
});
