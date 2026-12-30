// Opens the atlas without internet. Pages come from the network first; files with a content mark (?v=) never change, so the saved copy is used
const NAME = "hn";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url); if (r.method !== "GET") return; const mine = u.origin === location.origin, font = /(^|\.)(googleapis|gstatic)\.com$/.test(u.hostname); if (!mine && !font || /\/(data\/parts|api|stats)(\/|$)/.test(u.pathname)) return; // the page itself looks after the parts (boot.js); the numbers of the owner are never kept
  if (font || u.searchParams.has("v") && r.mode !== "navigate") return e.respondWith(caches.open(NAME).then(async (c) => (await c.match(r.url)) || fetch(r).then((x) => { if (x.ok || x.type === "opaque") c.put(r.url, x.clone()); return x; })));
  // The page: from the network, but when a weak connection gives no answer for 4 seconds the saved one opens, and the new one is kept for the next visit
  const key = r.mode === "navigate" ? self.registration.scope : r.url, box = caches.open(NAME), saved = box.then((c) => c.match(key)), net = fetch(r), copy = net.then((x) => x.ok && x.clone());
  e.waitUntil(copy.then(async (y) => y && (await box).put(key, y)).catch(() => {}));
  const late = new Promise((ok) => setTimeout(ok, 4000)).then(() => saved);
  e.respondWith(Promise.race([net, late]).then((x) => x || net).catch(async (err) => { const old = await saved; if (old) return old; throw err; }));
});
