// The new inner surface of the skull (made by inner.build.mjs), for laying vessels, nerves and landmarks on it. Millimetres.
import fs from "fs";
const DIR = new URL("./base/", import.meta.url), { LO, H, N, lines } = JSON.parse(fs.readFileSync(new URL("inside.json", DIR))), S = new Int8Array(fs.readFileSync(new URL("inside.bin", DIR)).buffer), SY = N[0], SW = N[0] * N[1];
export const LINES = lines;
// below zero in the cranial cavity, above zero in the bone; true millimetres up to 6
export const g = (p) => { const a = [0, 1, 2].map((e) => Math.max(0, Math.min(N[e] - 1.001, (p[e] - LO[e]) / H))), i = a.map(Math.floor), f = a.map((v, e) => v - i[e]), q = i[0] + i[1] * SY + i[2] * SW; let s = 0; for (let e = 0; e < 8; e++) s += S[q + (e & 1) + ((e >> 1) & 1) * SY + (e >> 2) * SW] * (e & 1 ? f[0] : 1 - f[0]) * (e & 2 ? f[1] : 1 - f[1]) * (e & 4 ? f[2] : 1 - f[2]); return s / 20; };
export const grad = (p, r = 0.6) => { const d = [0, 1, 2].map((e) => { const a = [...p], b = [...p]; a[e] += r; b[e] -= r; return g(a) - g(b); }), l = Math.hypot(...d) || 1; return d.map((v) => v / l); };
// the point of the surface nearest to p, then off millimetres into the cavity
export const land = (p, off = 0) => { let q = [...p]; for (let n = 0; n < 24; n++) { const v = g(q); if (Math.abs(v) < 0.03) break; const d = grad(q); q = q.map((x, e) => x - d[e] * Math.max(-1.2, Math.min(1.2, v))); } const d = grad(q); return q.map((x, e) => x - d[e] * off); };
export const side = (y, z, off = 0.6) => { let x = y < 1615 ? -33 : -1; while (x > -76 && g([x, y, z]) < 0) x -= 0.3; return land([x, y, z], off); };
export const floor = (x, z, off = 0.6) => { let y = 1608; while (y > 1550 && g([x, y, z]) < 0) y -= 0.3; return land([x, y, z], off); };
export const push = (p, r) => { let q = [...p], n = 0; while (g(q) > -r && n++ < 12) { const d = grad(q), v = Math.min(1.5, g(q) + r + 0.05); q = q.map((x, e) => x - d[e] * v); } return q.map((x, e) => x - p[e]); };
