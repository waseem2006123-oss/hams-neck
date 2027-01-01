// The maxillary sinus: the real hollow of the maxilla, felt from its middle in every direction and lined 0.8 mm inside the bone
import { hits } from "./rays.mjs"; import { unit } from "./shapes.mjs";
const C = [-25, 1562, 107], WALL = { bones: /^(Maxilla|Palatine bone|Zygomatic bone|Inferior nasal concha|Ethmoid bone|Lacrimal bone|Sphenoid bone)$/, teeth: /^Upper/ };
export function sinus(N = 40, H = 22, c = C) {
  const dir = (i, j) => { const a = (i / N) * 2 * Math.PI, b = (j / H) * Math.PI; return [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; };
  let D = Array.from({ length: H + 1 }, (_, j) => Array.from({ length: N }, (_, i) => Math.min(24, (hits(c, dir(i, j), WALL)[0] || [24])[0]) - 0.8));
  const near = (j, i, r) => { const o = []; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { let jj = j + y, ii = i + x; if (jj < 0) { jj = -jj; ii += N / 2; } if (jj > H) { jj = 2 * H - jj; ii += N / 2; } o.push(D[jj][((ii % N) + N) % N]); } return o; };
  const run = (f) => { D = D.map((R, j) => R.map((d, i) => f(d, j, i))); D[0].fill(Math.min(...D[0])); D[H].fill(Math.min(...D[H])); };
  const raw = D.map((R) => [...R]); run((d, j, i) => Math.min(d, near(j, i, 2).sort((a, b) => a - b)[12] * 1.05)); // a hole in the bone does not let it out
  for (let k = 0; k < 3; k++) { run((d, j, i) => { const n = near(j, i, 1); return n.reduce((a, b) => a + b) / n.length; }); run((d, j, i) => Math.min(d, raw[j][i])); }
  const P = D.map((R, j) => R.map((d, i) => dir(i, j).map((v, e) => c[e] + v * Math.max(1, d)))), M = P.map((R) => R.map(() => [0, 0, 0])), Q = [];
  for (let j = 0; j < H; j++) for (let i = 0; i < N; i++) { const k = (i + 1) % N, a = [j, i], b = [j, k], x = [j + 1, i], y = [j + 1, k]; if (j) Q.push([a, b, x]); if (j < H - 1) Q.push([b, y, x]); }
  const mid = c; for (const t of Q) { const [a, b, x] = t.map(([j, i]) => P[j][i]), u = b.map((v, e) => v - a[e]), w = x.map((v, e) => v - a[e]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; if (n[0] * (a[0] - mid[0]) + n[1] * (a[1] - mid[1]) + n[2] * (a[2] - mid[2]) < 0) { t.reverse(); n.forEach((_, e) => (n[e] *= -1)); } for (const [j, i] of t) n.forEach((v, e) => (M[j][i][e] += v)); }
  for (const j of [0, H]) { const n = [0, 0, 0]; M[j].forEach((m) => m.forEach((v, e) => (n[e] += v))); M[j] = M[j].map(() => n); }
  return Q.map((t) => t.map(([j, i]) => ({ p: P[j][i], n: unit(M[j][i]) }))); }