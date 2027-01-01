// The first thing that runs, inside the page itself. It fetches every file, the app code too, in small parts.
// On a weak connection a part that stands still is asked for again, the page waits while there is no connection at all,
// and every part that came is kept on the device, so the next visit goes on from there.
import { unzip } from "./gunzip.js";
const LIST = __LIST, inline = window.ATLAS, $ = (q) => document.querySelector(q); // name → [mark of its content, bytes, parts]. The one-file version carries its data inside the page
const FIRST = ["app", "meta", "env", "bones", "teeth"], came = {}, early = {}, line = [];
let waiting = 0, heard = 0, lanes = 4, first = true;

// The mark is part of the name: after an update, a page that was already open gets "not found" and never a mix of old and new
const urls = (k) => Array.from({ length: LIST[k][2] }, (_, i) => `data/parts/${k.replace("+", "-fine")}-${LIST[k][0]}-${i}.bin`);
const within = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]); // never wait for ever, not even for the device's own storage
const store = (async () => (inline || !window.caches ? null : within(caches.open("hn"), 4000)))().catch(() => null);
const flag = { get on() { try { return !!localStorage.getItem("hn.kept"); } catch { return true; } }, set on(v) { try { localStorage.setItem("hn.kept", v ? 1 : ""); } catch { /* private mode */ } } }; // on a first visit nothing is kept yet, so nothing waits for the device's storage
async function kept(u, size) {
  if (!flag.on) return null; try { const c = await store, r = c && (await within(c.match(u), 6000)), b = r && (await within(r.arrayBuffer(), 6000)); if (!b) return null; if (b.byteLength === size) return new Uint8Array(b); await within(c.delete(u), 2000); } catch { /* this device keeps nothing */ }
  return null;
}

const next = () => { while (lanes && line.length) { lanes--; line.shift()(); } };
const lane = (job) => new Promise((ok, no) => { line.push(() => job().then(ok, no).finally(() => { lanes++; next(); })); next(); });
const later = (ms) => new Promise((r) => { const go = () => { clearTimeout(t); removeEventListener("online", go); r(); }, t = setTimeout(go, ms); addEventListener("online", go); });
const waits = (d) => { waiting += d; $("#busy").textContent = waiting ? "Waiting for the connection…" : "Loading the layer…"; };
async function again(job) { // the first screen keeps trying for long; a layer opened later gives up sooner and says so
  for (let n = 0; ; n++) {
    try { return await job(n); } catch (e) {
      if (n > (first ? 60 : 5) || !(e instanceof TypeError || e.name === "AbortError" || /^(408|429|5\d\d)$/.test(e.message))) throw e;
      waits(1); await later(navigator.onLine === false ? 30000 : Math.min(8000, 400 * 2 ** n)); waits(-1);
    }
  }
}
async function pull(u, n = 0, tell = () => {}, fresh = false) { // one file, given up when nothing at all comes for a while; every new try is a little more patient
  const off = new AbortController(), from = performance.now(), still = Math.min(30000, 12000 + 4000 * n), all = []; let own = from, sum = 0;
  const watch = setInterval(() => { const now = performance.now(); if (now - Math.max(heard, from) > still || now - own > 6 * still) off.abort(); }, 500);
  try {
    const r = await fetch(u, { signal: off.signal, credentials: n % 2 ? "omit" : "same-origin", cache: fresh ? "reload" : "default" }); if (!r.ok) throw new Error(r.status); // the other credentials mode makes most browsers open a new connection
    heard = own = performance.now();
    for (const rd = r.body.getReader(); ;) { const { done, value } = await rd.read(); if (done) break; all.push(value); sum += value.length; tell(value.length); heard = own = performance.now(); }
    const b = new Uint8Array(sum); let at = 0; for (const a of all) { b.set(a, at); at += a.length; } b.type = r.headers.get("content-type"); return b;
  } catch (e) { tell(-sum); throw e; } finally { clearInterval(watch); }
}
const piece = (k, u, size, fresh) => again(async (n) => {
  const own = fresh ? null : await kept(u, size); if (own) { came[k] += size; return own; } // asked at every try: the device may only have been slow to answer
  const b = await pull(u, n, (m) => { came[k] += m; }, fresh || n > 1); if (b.length !== size) { came[k] -= b.length; throw new TypeError("cut short"); }
  store.then(async (c) => { if (c) { await c.put(u, new Response(b)); if (!flag.on) flag.on = true; } }).catch(() => {}); return b;
});
const pieces = (k, fresh) => { const [, size, n] = LIST[k]; came[k] = 0; return Promise.all(urls(k).map((u, i) => lane(() => piece(k, u, Math.floor((size * (i + 1)) / n) - Math.floor((size * i) / n), fresh)))); };
async function bin(k, use = unzip) { // use: what to do with the parts of a file; the layers of the model are unpacked beside the page (geo.js)
  if (inline) { came[k] = LIST[k][1]; return use([Uint8Array.from(atob(inline[k]), (c) => c.charCodeAt(0))]); }
  for (let turn = 0; ; turn++) {
    const p = early[k]; delete early[k]; const got = await (p || pieces(k, turn > 0));
    try { return await use(got); } catch (e) { const c = await store; if (c) await Promise.all(urls(k).map((u) => c.delete(u))); if (turn) throw e; } // a kept part was spoiled: all of them once more
  }
}
const text = (b) => new TextDecoder().decode(b);

// the bar moves from the first second, for the app code and the model together
const all = FIRST.reduce((s, k) => s + LIST[k][1], 0); let awake = null;
const tick = setInterval(() => {
  const p = Math.min(99, Math.round((FIRST.reduce((s, k) => s + (came[k] || 0), 0) / all) * 100)); $("#bar").style.width = p + "%"; $("#entert").textContent = (waiting ? "Waiting for the connection… " : "Loading the model ") + p + "%";
  if (!awake && p < 90 && performance.now() > 12000) { $("#bootmsg").textContent = "Slow connection. Keep this page open. What has loaded is kept."; awake = navigator.wakeLock ? navigator.wakeLock.request("screen").catch(() => null) : Promise.resolve(null); } // the screen stays on until it is done
}, 120);
const ready = () => { clearInterval(tick); first = false; $("#bootmsg").textContent = ""; if (awake) awake.then((w) => w && w.release()); };
const fail = (e, why) => { ready(); console.error(e); const b = $("#enter"); b.disabled = false; b.onclick = () => location.reload(); $("#entert").textContent = "Try again"; $("#bootmsg").textContent = why || "The model did not load. What has loaded is kept, so the next try is faster."; };
document.addEventListener("visibilitychange", () => { if (!document.hidden) heard = Math.min(heard, performance.now() - 9000); }); // back from another app: connections from before are often dead, so a few seconds are enough

window.HN = { inline, names: Object.keys(LIST), urls, kb: (k) => Math.round(LIST[k][1] / 1024), store, lane, again, pull, bin, text, ready, fail };
if (inline) came.app = LIST.app[1];
else (async () => {
  const old = "This browser cannot show the model. Update it, or open the page in Safari or Chrome."; if (!window.WebGL2RenderingContext) return fail(new Error("no WebGL 2"), old);
  FIRST.forEach((k) => { early[k] = pieces(k, false); early[k].catch(() => {}); });
  try { const code = await bin("app"), s = document.createElement("script"); // as a file of its own, the browser can read it beside the page
    const url = URL.createObjectURL(new Blob([code], { type: "text/javascript" })); await new Promise((ok) => { s.onload = ok; s.onerror = () => { const t = document.createElement("script"); t.textContent = text(code); document.body.append(t); ok(); }; s.src = url; document.body.append(s); }); URL.revokeObjectURL(url); if (!window.__atlas) fail(new Error("the app did not start"), old); } catch (e) { fail(e); }
})();
