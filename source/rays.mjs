// Shared: ray hits on the packed model, used to lay new nerves and vessels on real surfaces (all in millimetres)
import { meta, layer } from "./read.mjs";
const Ls = {}; export const get = (k) => (Ls[k] ??= layer(k));
export function hits(o, d, sel) { const out = []; for (const it of meta.items) { const re = sel[it.k]; if (!re || !re.test(it.n)) continue; const L = get(it.k), P = L.pos;
  let a = -1e9, b = 1e9; for (let e = 0; e < 3; e++) { const iv = 1 / (d[e] || 1e-12), p = (it.b[e] * 1000 - .2 - o[e]) * iv, q = (it.b[e + 3] * 1000 + .2 - o[e]) * iv; a = Math.max(a, Math.min(p, q)); b = Math.min(b, Math.max(p, q)); } if (a > b) continue;
  for (let q = it.i; q < it.i + it.c; q += 3) { const v = [0, 1, 2].map((e) => { const i = L.idx[q + e] * 3; return [P[i] * 1000, P[i + 1] * 1000, P[i + 2] * 1000]; }), e1 = v[1].map((x, i) => x - v[0][i]), e2 = v[2].map((x, i) => x - v[0][i]);
    const p = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]], det = e1[0] * p[0] + e1[1] * p[1] + e1[2] * p[2]; if (Math.abs(det) < 1e-12) continue; const t = o.map((x, i) => x - v[0][i]), u = (t[0] * p[0] + t[1] * p[1] + t[2] * p[2]) / det; if (u < 0 || u > 1) continue;
    const w = [t[1] * e1[2] - t[2] * e1[1], t[2] * e1[0] - t[0] * e1[2], t[0] * e1[1] - t[1] * e1[0]], y = (d[0] * w[0] + d[1] * w[1] + d[2] * w[2]) / det; if (y < 0 || u + y > 1) continue; const r = (e2[0] * w[0] + e2[1] * w[1] + e2[2] * w[2]) / det; if (r > 0) out.push([+r.toFixed(2), it.n]); } }
  return out.sort((a, b) => a[0] - b[0]); }
