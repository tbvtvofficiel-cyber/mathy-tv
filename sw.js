// MBE TV : service worker (ouverture rapide et mode hors ligne partiel)
const V = "mbe-v1";
const timeout = (p, ms) => new Promise((res, rej) => {
  const t = setTimeout(() => rej(new Error("lent")), ms);
  p.then((v) => { clearTimeout(t); res(v); }, (e) => { clearTimeout(t); rej(e); });
});
self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(V).then((c) => c.addAll(["./"])).catch(() => {}));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== V && k !== "mbe-data").map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    e.respondWith(
      timeout(fetch(r), 5000)
        .then((x) => { const c = x.clone(); caches.open(V).then((ch) => ch.put(r, c)); return x; })
        .catch(() => caches.match(r).then((m) => m || caches.match("./") || fetch(r)))
    );
    return;
  }
  if (u.hostname === "cdn.jsdelivr.net" || u.hostname === "cdnjs.cloudflare.com") {
    e.respondWith(
      caches.match(r).then((m) => m || fetch(r).then((x) => { const c = x.clone(); caches.open(V).then((ch) => ch.put(r, c)); return x; }))
    );
  }
});
