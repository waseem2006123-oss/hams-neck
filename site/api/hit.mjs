// POST /api/hit : the app tells that it was opened (visits.js). No name, no number for the device and no address is kept, only counts for each day.
// v: visits { n: random word, against counting twice; d: day; h: hour; g: days since this device was here last, -1 the first time, 0 the same day; k: kind; s: system; i: installed; o: without internet; b: the second day this device is here }
// r: how it ran { d; l: level of movement 0 to 4; t: seconds in use; f: first report of this visit }
import { redis, say, ipOf } from "./_store.mjs";
const KIND = ["phone", "tablet", "computer"], SYS = ["android", "iphone", "windows", "mac", "linux", "other"], DAY = 864e5;
const whole = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
const dayOK = (d) => { if (typeof d !== "string" || !/^\d{4}-\d\d-\d\d$/.test(d)) return false; const t = Date.parse(d + "T00:00:00Z"), now = Date.now(); return t > now - 45 * DAY && t < now + DAY; }; // a visit without internet may arrive weeks later
const recent = new Map(); // too many calls from one place are turned away; kept in memory only, for a minute. Many students can share one address, so there is room
function busy(ip) { const m = Math.floor(Date.now() / 6e4); if (recent.at !== m) { recent.clear(); recent.at = m; } const n = (recent.get(ip) || 0) + 1; recent.set(ip, n); return n > 240; }

export async function POST(q) {
  try {
    const from = q.headers.get("origin"); if (from && new URL(from).host !== (q.headers.get("x-forwarded-host") || q.headers.get("host"))) return say(403, null);
    if (busy(ipOf(q))) return say(429, null); const text = await q.text(); if (text.length > 8000) return say(413, null);
    const b = JSON.parse(text), c = q.headers.get("x-vercel-ip-country") || "", land = /^[A-Z]{2}$/.test(c) ? c : "XX", add = [], put = (d, f, n = 1) => add.push(["HINCRBY", "hn:" + d.slice(0, 7), d.slice(8) + "|" + f, n]);
    const V = (Array.isArray(b.v) ? b.v : []).slice(0, 40).filter((v) => v && /^[a-z0-9]{8,20}$/.test(v.n) && dayOK(v.d) && whole(v.h, 0, 23) && whole(v.g, -1, 400) && KIND.includes(v.k) && SYS.includes(v.s));
    const R = (Array.isArray(b.r) ? b.r : []).slice(0, 4).filter((r) => r && dayOK(r.d) && whole(r.l, 0, 4) && whole(r.t, 1, 14400));
    if (V.length) { const fresh = await redis(V.map((v) => ["SET", "hn:n:" + v.n, "1", "NX", "EX", 259200]));
      V.forEach((v, i) => { if (fresh[i] !== "OK") return; put(v.d, ["a", v.k, v.s, v.i ? 1 : 0, v.o ? 1 : 0].join("|")); put(v.d, "h|" + v.h); put(v.d, "c|" + land); if (v.g) put(v.d, "g|" + v.g); if (v.b && v.g > 0) put(v.d, "b|" + v.g); }); }
    R.forEach((r) => { put(r.d, "t", r.t); if (r.f) { put(r.d, "l|" + r.l); } }); if (add.length) await redis(add); return say(204, null);
  } catch (e) { return say(e instanceof SyntaxError ? 400 : 503, null); }
}
