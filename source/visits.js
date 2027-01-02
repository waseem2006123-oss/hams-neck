// Tells the owner's page (/stats) that the app was opened: only counts, no name and no number for this device. What this browser remembers for it: the day of the last visit, and whether there was more than one.
// A visit begins when the app is ready, or when somebody comes back to it after half an hour. Without internet it waits here and is sent the next time. It never disturbs the app: every failure is silent.
const KEY = "hn.visits", HALF = 18e5, two = (n) => String(n).padStart(2, "0"), dayOf = (t) => { const d = new Date(t); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };
const gap = (a, b) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 864e5);
// What kind of device this is, in a few words that fit thousands of them
export function device() {
  const ua = navigator.userAgent, touch = navigator.maxTouchPoints > 1, ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && touch), s = /Android/.test(ua) ? "android" : ipad || /iPhone|iPod/.test(ua) ? "iphone" : /Windows/.test(ua) ? "windows" : /Mac OS/.test(ua) ? "mac" : /Linux|CrOS/.test(ua) ? "linux" : "other";
  return { s, k: ipad || (s === "android" && !/Mobile/.test(ua)) ? "tablet" : s === "android" || s === "iphone" ? "phone" : "computer", i: navigator.standalone === true || matchMedia("(display-mode: standalone)").matches };
}
export function visits(level) {
  if (!/^https?:$/.test(location.protocol) || navigator.webdriver) return; let box; try { if (localStorage.getItem("hn.nocount")) return; box = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return; } // without memory every visit would look like a new device
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(box)); } catch { /* full */ } }, { s, k, i } = device(); let seen = document.visibilityState === "visible" ? Date.now() : 0, used = 0, sending = false;
  box.wait = Array.isArray(box.wait) ? box.wait.slice(-40) : [];
  const send = async () => { if (sending || !box.wait.length || navigator.onLine === false) return; sending = true; const v = box.wait.slice(); try { const r = await fetch("api/hit", { method: "POST", body: JSON.stringify({ v }), keepalive: true }); if (r.ok || (r.status >= 400 && r.status < 500 && r.status !== 429)) { box.wait = box.wait.filter((x) => !v.some((y) => y.n === x.n)); save(); } } catch { /* it waits for the next time */ } sending = false; };
  const begin = () => { const now = Date.now(), d = dayOf(now); if (box.last && now - box.last < HALF && now >= box.last) return; const g = !box.day ? -1 : Math.max(0, Math.min(400, gap(box.day, d)));
    box.wait.push({ n: Math.random().toString(36).slice(2, 10).padEnd(8, "0") + now.toString(36).slice(-4), d, h: new Date(now).getHours(), g, k, s, i: i ? 1 : 0, o: navigator.onLine === false ? 1 : 0, b: g > 0 && box.days === 1 ? 1 : 0 }); if (g) box.days = Math.min(2, (box.days || 0) + 1); box.day = d; box.last = now; box.f = 1; used = 0; save(); };
  const leave = () => { if (seen) used += (Date.now() - seen) / 1000; seen = 0; box.last = Date.now(); save(); send(); if (used < 5) return; const t = Math.min(14400, Math.round(used)); try { navigator.sendBeacon("api/hit", JSON.stringify({ r: [{ d: dayOf(Date.now()), l: level(), t, f: box.f ? 1 : 0 }] })); } catch { /* old browser */ } used = 0; box.f = 0; save(); };
  begin(); setTimeout(send, 2500); addEventListener("online", () => setTimeout(send, 1500));
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") return leave(); begin(); seen = Date.now(); setTimeout(send, 1500); });
}
