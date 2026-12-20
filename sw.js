const CACHE = "gheos-health-screening-piloto-08-1";
const ASSETS = ["./","./index.html","./style.css","./questions.js","./profile.js","./form.js","./manifest.webmanifest","./icon-192.png","./icon-512.png","./icon-180.png"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k=>k.startsWith("gheos-health-screening-piloto-") && k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const known = ASSETS.some(path => new URL(path,self.registration.scope).href === url.href);
  if (!known && request.mode !== "navigate") return;
  if (!url.href.startsWith(self.registration.scope)) return;
  event.respondWith(fetch(request).then(response => {
    if (known && response.ok) {const copy=response.clone(); event.waitUntil(caches.open(CACHE).then(c=>c.put(request,copy)));}
    return response;
  }).catch(async () => (await caches.match(request)) || (request.mode === "navigate" ? await caches.match(new URL("./index.html",self.registration.scope).href) : Response.error()) || Response.error()));
});
