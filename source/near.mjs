// Shared: rays and nearest points on the finished model, fast (a box tree for every structure). Millimetres, x negative = right.
import fs from "fs"; import { layer } from "./read.mjs";
export function open(dir) {
  const meta = JSON.parse(fs.readFileSync(dir + "meta.json")), Ls = {}, get = (k) => (Ls[k] ??= layer(k, dir, meta)), trees = new Map();
  // a box tree over triangles: T nine numbers each
  function tree(sel) { // sel: list of items
    const n = sel.reduce((s, it) => s + it.c / 3, 0), T = new Float32Array(n * 9), who = new Int32Array(n); let o = 0;
    for (const it of sel) { const L = get(it.k), id = meta.items.indexOf(it); for (let q = it.i; q < it.i + it.c; q += 3, o++) { who[o] = id; for (let e = 0; e < 3; e++) for (let a = 0; a < 3; a++) T[o * 9 + e * 3 + a] = L.pos[L.idx[q + e] * 3 + a] * 1000; } }
    return plant(T, who); }
  const raw = (T) => plant(T, new Int32Array(T.length / 9)); // the same for loose triangles, nine numbers each
  function plant(T, who) { const n = who.length;
    const ord = new Uint32Array(n).map((_, i) => i), cen = (i, a) => T[i * 9 + a] + T[i * 9 + 3 + a] + T[i * 9 + 6 + a], box = [], kid = [];
    const make = (a, b) => { const id = box.length / 6, B = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = a; i < b; i++) for (let e = 0; e < 9; e++) { const v = T[ord[i] * 9 + e], x = e % 3; if (v < B[x]) B[x] = v; if (v > B[x + 3]) B[x + 3] = v; }
      box.push(...B); kid.push(0, 0); if (b - a <= 6) { kid[id * 2] = -a - 1; kid[id * 2 + 1] = b; return id; }
      const ax = [0, 1, 2].sort((p, q) => B[q + 3] - B[q] - (B[p + 3] - B[p]))[0], part = ord.slice(a, b).sort((p, q) => cen(p, ax) - cen(q, ax)); ord.set(part, a); const m = (a + b) >> 1, l = make(a, m), r = make(m, b); kid[id * 2] = l; kid[id * 2 + 1] = r; return id; };
    if (n) make(0, n); return { T, who, ord, box: Float32Array.from(box), kid, n };
  }
  const of = (key, test) => { if (!trees.has(key)) trees.set(key, tree(meta.items.filter(test))); return trees.get(key); };
  function rayAll(t, o, d, far) { // every crossing: [distance, item, does the surface face the ray]
    const out = []; if (!t.n) return out; const iv = d.map((x) => 1 / (x || 1e-12)), st = [0];
    while (st.length) { const n = st.pop(); let a = 0, b = far; for (let e = 0; e < 3; e++) { const p = (t.box[n * 6 + e] - o[e]) * iv[e], q = (t.box[n * 6 + 3 + e] - o[e]) * iv[e]; a = Math.max(a, Math.min(p, q)); b = Math.min(b, Math.max(p, q)); } if (a > b) continue;
      if (t.kid[n * 2] >= 0) { st.push(t.kid[n * 2], t.kid[n * 2 + 1]); continue; }
      for (let i = -t.kid[n * 2] - 1; i < t.kid[n * 2 + 1]; i++) { const k = t.ord[i] * 9, T = t.T, ax = T[k], ay = T[k + 1], az = T[k + 2], x1 = T[k + 3] - ax, y1 = T[k + 4] - ay, z1 = T[k + 5] - az, x2 = T[k + 6] - ax, y2 = T[k + 7] - ay, z2 = T[k + 8] - az;
        const px = d[1] * z2 - d[2] * y2, py = d[2] * x2 - d[0] * z2, pz = d[0] * y2 - d[1] * x2, det = x1 * px + y1 * py + z1 * pz; if (Math.abs(det) < 1e-10) continue; const f = 1 / det, tx = o[0] - ax, ty = o[1] - ay, tz = o[2] - az, u = (tx * px + ty * py + tz * pz) * f; if (u < 0 || u > 1) continue;
        const qx = ty * z1 - tz * y1, qy = tz * x1 - tx * z1, qz = tx * y1 - ty * x1, v = (d[0] * qx + d[1] * qy + d[2] * qz) * f; if (v < 0 || u + v > 1) continue; const r = (x2 * qx + y2 * qy + z2 * qz) * f; if (r > 0 && r <= far) out.push([r, t.who[t.ord[i]], det > 0 ? 1 : -1]); } }
    return out.sort((a, b) => a[0] - b[0]); }
  function nearest(t, p, far = 1e9) { // the closest point of the surface: [distance, point, item]
    let best = far * far, at = null, w = -1; if (!t.n) return [Infinity, null, -1]; const gap = (n) => { let s = 0; for (let e = 0; e < 3; e++) { const a = t.box[n * 6 + e] - p[e], b = p[e] - t.box[n * 6 + 3 + e], c = a > 0 ? a : b > 0 ? b : 0; s += c * c; } return s; }, st = [[0, gap(0)]];
    while (st.length) { const [n, g] = st.pop(); if (g >= best) continue; if (t.kid[n * 2] >= 0) { const l = t.kid[n * 2], r = t.kid[n * 2 + 1], a = gap(l), b = gap(r); if (a < b) st.push([r, b], [l, a]); else st.push([l, a], [r, b]); continue; }
      for (let i = -t.kid[n * 2] - 1; i < t.kid[n * 2 + 1]; i++) { const k = t.ord[i] * 9, T = t.T, A = [T[k], T[k + 1], T[k + 2]], B = [T[k + 3] - A[0], T[k + 4] - A[1], T[k + 5] - A[2]], C = [T[k + 6] - A[0], T[k + 7] - A[1], T[k + 8] - A[2]], P = [p[0] - A[0], p[1] - A[1], p[2] - A[2]], dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
        const d1 = dt(B, P), d2 = dt(C, P), bb = dt(B, B), cc = dt(C, C), bc = dt(B, C), dn = bb * cc - bc * bc; let u = dn > 1e-12 ? (cc * d1 - bc * d2) / dn : -1, v = dn > 1e-12 ? (bb * d2 - bc * d1) / dn : -1;
        if (u < 0 || v < 0 || u + v > 1) { let m = Infinity; const tr = (x, y) => { const q = [B[0] * x + C[0] * y - P[0], B[1] * x + C[1] * y - P[1], B[2] * x + C[2] * y - P[2]], s = dt(q, q); if (s < m) { m = s; u = x; v = y; } }; const c1 = (x) => Math.max(0, Math.min(1, x)); tr(c1(d1 / (bb || 1)), 0); tr(0, c1(d2 / (cc || 1))); const E = [C[0] - B[0], C[1] - B[1], C[2] - B[2]], w2 = c1(dt([P[0] - B[0], P[1] - B[1], P[2] - B[2]], E) / (dt(E, E) || 1)); tr(1 - w2, w2); }
        const q = [A[0] + B[0] * u + C[0] * v, A[1] + B[1] * u + C[1] * v, A[2] + B[2] * u + C[2] * v], s = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2; if (s < best) { best = s; at = q; w = t.who[t.ord[i]]; } } }
    return [Math.sqrt(best), at, w]; }
  return { meta, get, tree, raw, of, rayAll, nearest };
}
// the line of a tube-like structure as evenly spread points, each the mean of the skin of the tube around it
export function spine(M, it, step = 1.5) { const L = M.get(it.k), m = new Map(), seen = new Set(); for (let q = it.i; q < it.i + it.c; q++) { const v = L.idx[q]; if (seen.has(v)) continue; seen.add(v); const p = [0, 1, 2].map((e) => L.pos[v * 3 + e] * 1000), k = p.map((c) => Math.round(c / step)).join(), o = m.get(k) || m.set(k, [0, 0, 0, 0]).get(k); p.forEach((c, e) => (o[e] += c)); o[3]++; }
  const a = [...m.values()].map((o) => [o[0] / o[3], o[1] / o[3], o[2] / o[3]]); return a; }
