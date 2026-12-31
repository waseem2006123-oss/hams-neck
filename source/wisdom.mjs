// The four third molars. Real teeth (University of Dundee, School of Dentistry, CC BY 4.0; base/molars.bin, made by pack3.mjs), and the room they need:
// the tuberosity of the maxilla grows a little backwards, the mandibular canal passes under the roots, and the retromolar ridge opens round the crown. Millimetres, right side.
import fs from "fs"; import zlib from "zlib"; import v8 from "v8";
const g = (p, c, r) => { const q = ((p[0] - c[0]) / r[0]) ** 2 + ((p[1] - c[1]) / r[1]) ** 2 + ((p[2] - c[2]) / r[2]) ** 2; return q >= 1 ? 0 : (1 - q) ** 2; };
const ramp = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// where a point of the right side goes to, or null
const TUBER = /^(Maxilla|Palatine bone|Gingiva)/;
export function room(p, k, n) { let [x, y, z] = p, hit = false;
  // the fold of gum that closes the row stands behind the third molars, not behind the second
  if (/^Gingiva/.test(n)) { if (z > 97 || x > -14) return null; const w = ramp(97, 88, z); return [x - 1.6 * w * ramp(1546, 1538, y), y, z - (7.5 * ramp(1546, 1536, y) + 5.5 * ramp(1540, 1548, y)) * w]; }
  if (y > 1538 && y < 1572 && z < 101 && z > 76 && x < -10 && x > -40 && !(k === "bones" && !TUBER.test(n))) { const w = g(p, [-24.5, 1552, 95], [13, 15, 17]) * ramp(100.5, 96, z); if (w > 0) { z -= 7.4 * w; hit = true; } }
  if (y > 1512 && y < 1542 && x < -24 && k !== "organs") { const w = g(p, [-32, 1526, 88.5], [10, 13, 13]); if (w > 0) { y -= 6 * w; hit = true; } }
  if (k === "bones" && n === "Mandible") { const w = g(p, [-28, 1529.5, 87], [7, 9, 9]); if (w > 0) { x += 4.6 * w; hit = true; } } // the thin plate on the tongue side of the roots
  return hit ? [x, y, z] : null; }
// the gum comes down round the crown to its neck
const gum = (p) => { if (!near(p) || p[1] < NECK) return p; const w = ramp(7.2, 5, Math.hypot(p[0] - C[0], p[2] - C[1])); return w ? [p[0], p[1] - w * (p[1] - NECK), p[2]] : p; };
// and the upper gum goes up round the upper crown to its neck
const UC = [-24.3, 95], UNECK = 1544.8, gumUp = (p) => { if (p[0] > -14 || p[1] > 1556) return p; const out = 3.4 * ramp(-24.5, -27, p[0]) * ramp(104, 97, p[2]) * ramp(1556, 1549, p[1]), w = p[1] < UNECK ? ramp(7.4, 5.4, Math.hypot(p[0] - UC[0], p[2] - UC[1])) : 0; return out || w ? [p[0] - out, p[1] + w * (UNECK - p[1]), p[2]] : p; };
// which points belong to the upper gum: whole pieces, by their middle height
function upper(T) { const id = new Map(), par = [], k = (v) => v.p.map((c) => Math.round(c * 1e5)).join(), of = (v) => { const q = k(v); let i = id.get(q); if (i === undefined) { i = par.push(par.length) - 1; id.set(q, i); } return i; }, f = (i) => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }; for (const t of T) { const [a, b, c] = t.map(of); par[f(a)] = f(b); par[f(b)] = f(c); }
  const S = new Map(); for (const t of T) for (const v of t) { const r = f(of(v)), s = S.get(r) || S.set(r, [0, 0]).get(r); s[0] += v.p[1]; s[1]++; } const R = new Map(); for (const t of T) for (const v of t) { const s = S.get(f(of(v))); R.set(v, s[0] / s[1] > 1.5385); } return R; }
// the pocket round the lower crown: open upwards and towards the tongue
const C = [-29.8, 91.4], HX = 5.3, HZ = 5.3, FLOOR = 1531.6, NECK = 1532.8, smax = (a, b, k) => { const h = Math.max(0, Math.min(1, 0.5 + (0.5 * (a - b)) / k)); return b + (a - b) * h + k * h * (1 - h); };
const pocket = (p) => smax(smax(C[0] - HX + 0.95 * Math.max(0, p[1] - 1539) - p[0], FLOOR - p[1], 3.4), Math.hypot(p[2] - C[1], 1.5) - HZ, 3);
const near = (p) => p[0] < -22 && p[0] > -40 && p[1] > 1528 && p[1] < 1552 && Math.abs(p[2] - C[1]) < 8;
const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// long edges near the pocket get a point in the middle; both triangles of an edge decide alike
export function refine(T, most) { for (let r = 0; r < 6; r++) { const out = []; let more = 0; for (const t of T) { const m = [0, 1, 2].map((e) => { const a = t[e], b = t[(e + 1) % 3]; if (len(a.p, b.p) <= most || !(near(a.p) || near(b.p))) return null; return { p: a.p.map((v, i) => (v + b.p[i]) / 2), n: a.n.map((v, i) => Math.round((v + b.n[i]) / 2)), ...(a.s === undefined ? {} : { s: Math.round((a.s + b.s) / 2) }) }; }), c = m.filter(Boolean).length; if (!c) { out.push(t); continue; } more++;
      if (c === 3) out.push([t[0], m[0], m[2]], [m[0], t[1], m[1]], [m[2], m[1], t[2]], [m[0], m[1], m[2]]); else if (c === 1) { const e = m.findIndex(Boolean); out.push([t[e], m[e], t[(e + 2) % 3]], [m[e], t[(e + 1) % 3], t[(e + 2) % 3]]); } else { const e = m.findIndex((x) => !x), a = t[e], b = t[(e + 1) % 3], q = t[(e + 2) % 3], mb = m[(e + 1) % 3], mc = m[(e + 2) % 3]; out.push([a, b, mb], [a, mb, mc], [mc, mb, q]); } } T = out; if (!more) break; } return T; }
const D = [-0.72, -0.69, 0];
export function open(p) { if (!near(p) || pocket(p) >= 0) return p; let a = 0, b = 14; for (let i = 0; i < 26; i++) { const t = (a + b) / 2; if (pocket(p.map((v, e) => v + D[e] * t)) < 0) a = t; else b = t; } return p.map((v, e) => v + D[e] * b); }
export function wisdom(parts, put) { let n = 0, m = 0; const mm = (v, s) => [v.p[0] * 1000 * s, v.p[1] * 1000, v.p[2] * 1000], back = (p, s) => [(p[0] * s) / 1000, p[1] / 1000, p[2] / 1000];
  for (const o of parts.values()) { if (/^(teeth|skin|brain|senses|areas|spaces)$/.test(o.it.k)) continue; const jaw = o.it.k === "bones" && o.it.n === "Mandible", soft = /^Gingiva/.test(o.it.n), box = o.tris.some((t) => { const p = t[0].p; return Math.abs(p[0]) > 0.009 && Math.abs(p[0]) < 0.05 && p[1] > 1.505 && p[1] < 1.58 && p[2] > 0.065 && p[2] < 0.11; }); if (!box) continue;
    if (jaw || soft) o.tris = refineBoth(o.tris); const memo = new Map(), up = soft ? upper(o.tris) : null;
    for (const t of o.tris) for (const v of t) { if (memo.has(v)) continue; memo.set(v, 1); const s = v.p[0] > 0 ? -1 : 1; let p = mm(v, s), q = room(p, o.it.k, o.it.n); if (q) { p = q; n++; } if (jaw || soft) { const w = jaw ? open(p) : up.get(v) ? gumUp(p) : gum(p); if (w !== p) { p = w; q = w; m++; } } if (q) v.p = back(p, s); } if (jaw) even(o.tris, 8); }
  const M = v8.deserialize(zlib.gunzipSync(fs.readFileSync(new URL("./base/molars.bin", import.meta.url))));
  for (const [key, name] of [["up", "Upper third molar"], ["low", "Lower third molar"]]) { const T = M[key]; if (!T) throw new Error("no " + key); const col = [...parts.values()].find((o) => o.it.n === name.replace("third", "second"))?.it.col || "#efe9da", N = normals(T); T.forEach((t, i) => { const r = t.map((p, e) => ({ p: p.map((c) => c / 1000), n: N[i][e].map((c) => Math.round(c * 127)) })); put({ n: name, la: "", g: "Posterior teeth", s: "R", k: "teeth", col }, r); put({ n: name, la: "", g: "Posterior teeth", s: "L", k: "teeth", col }, [r[0], r[2], r[1]].map((v) => ({ p: [-v.p[0], v.p[1], v.p[2]], n: [-v.n[0], v.n[1], v.n[2]] }))); }); }
  console.log("room for the third molars: points moved", n, "pocket", m); }
const refineBoth = (T) => { const f = (s) => (t) => t.map((v) => ({ ...v, p: [v.p[0] * 1000 * s, v.p[1] * 1000, v.p[2] * 1000] })), b = (s) => (t) => t.map((v) => ({ ...v, p: [(v.p[0] * s) / 1000, v.p[1] / 1000, v.p[2] / 1000] })); return [1, -1].reduce((X, s) => refine(X.map(f(s)), 0.6).map(b(s)), T); };
// a few rounds of evening out where the bone was opened, so that no saw edge stays
function even(T, rounds) { for (const s of [1, -1]) { const id = new Map(), P = [], V = [], N = []; const of = (v) => { const k = v.p.map((c) => Math.round(c * 1e5)).join(); let i = id.get(k); if (i === undefined) { i = P.push(v.p.map((c, e) => c * 1000 * (e ? 1 : s))) - 1; id.set(k, i); N.push(new Set()); V.push([]); } V[i].push(v); return i; };
    for (const t of T) { const q = t[0].p; if (q[0] * s > -0.02 || q[1] < 1.52 || q[1] > 1.56 || q[2] < 0.074 || q[2] > 0.1) continue; const [a, b, c] = t.map(of); N[a].add(b).add(c); N[b].add(a).add(c); N[c].add(a).add(b); }
    const w = P.map((p) => (near(p) ? ramp(2.2, 0.6, Math.abs(pocket(p))) : 0)); for (let r = 0; r < rounds; r++) { const Q = P.map((p, i) => { if (!w[i] || N[i].size < 4) return p; const m = [0, 0, 0]; for (const j of N[i]) P[j].forEach((c, e) => (m[e] += c / N[i].size)); return p.map((c, e) => c + (m[e] - c) * 0.55 * w[i]); }); Q.forEach((q, i) => (P[i] = q)); }
    P.forEach((p, i) => { if (w[i]) for (const v of V[i]) v.p = [(p[0] * s) / 1000, p[1] / 1000, p[2] / 1000]; }); } }
export function normals(T) { const N = new Map(), k = (p) => p.map((c) => Math.round(c * 500)).join(), F = T.map(([a, b, c]) => { const u = b.map((v, e) => v - a[e]), w = c.map((v, e) => v - a[e]); return [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; }); T.forEach((t, i) => t.forEach((p) => { const q = k(p), n = N.get(q) || N.set(q, [0, 0, 0]).get(q); F[i].forEach((v, e) => (n[e] += v)); })); return T.map((t) => t.map((p) => { const n = N.get(k(p)), l = Math.hypot(...n) || 1; return n.map((v) => v / l); })); }
