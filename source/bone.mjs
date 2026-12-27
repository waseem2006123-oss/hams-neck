// Shared: is a point inside a bone, and which way is the nearest way out (millimetres)
import fs from "fs"; import { meta, layer } from "./read.mjs";
const field = (LAYER) => { const B = layer(LAYER), G = 2, grid = [new Map(), new Map(), new Map()], tris = [];
meta.items.forEach((it, n) => { if (it.k !== LAYER) return; for (let q = it.i; q < it.i + it.c; q += 3) { const t = [0, 1, 2].map((e) => { const i = B.idx[q + e] * 3; return [B.pos[i] * 1000, B.pos[i + 1] * 1000, B.pos[i + 2] * 1000]; }), id = tris.push([t, n]) - 1;
  for (let a = 0; a < 3; a++) { const u = (a + 1) % 3, v = (a + 2) % 3, f = (e, w) => Math.floor(Math[w](t[0][e], t[1][e], t[2][e]) / G); for (let x = f(u, "min"); x <= f(u, "max"); x++) for (let y = f(v, "min"); y <= f(v, "max"); y++) { const k = x * 10000 + y; (grid[a].get(k) || grid[a].set(k, []).get(k)).push(id); } } } });
return function inside(p, re = /./) { const vote = {}, near = {};
  for (let a = 0; a < 3; a++) { const u = (a + 1) % 3, v = (a + 2) % 3, l = grid[a].get(Math.floor(p[u] / G) * 10000 + Math.floor(p[v] / G)) || [], up = {}, dn = {};
    for (const id of l) { const [t, n] = tris[id]; if (!re.test(meta.items[n].n)) continue; const d = (t[1][u] - t[0][u]) * (t[2][v] - t[0][v]) - (t[2][u] - t[0][u]) * (t[1][v] - t[0][v]); if (Math.abs(d) < 1e-9) continue; const b = ((p[u] - t[0][u]) * (t[2][v] - t[0][v]) - (t[2][u] - t[0][u]) * (p[v] - t[0][v])) / d, c = ((t[1][u] - t[0][u]) * (p[v] - t[0][v]) - (p[u] - t[0][u]) * (t[1][v] - t[0][v])) / d; if (b < 0 || c < 0 || b + c > 1) continue;
      const h = t[0][a] + b * (t[1][a] - t[0][a]) + c * (t[2][a] - t[0][a]) - p[a]; const w = h > 0 ? up : dn; w[n] = (w[n] || 0) + 1; near[n] = Math.min(near[n] ?? 99, Math.abs(h)); }
    for (const n of new Set([...Object.keys(up), ...Object.keys(dn)])) vote[n] = (vote[n] || 0) + ((up[n] || 0) % 2) + ((dn[n] || 0) % 2); }
  return Object.entries(vote).filter(([, v]) => v >= 4).map(([n]) => [meta.items[n].n, near[n]]); }; };
export const inside = field("bones"); let flesh;
const DIRS = []; for (let i = 0; i < 90; i++) { const y = 1 - (2 * i + 1) / 90, r = Math.sqrt(1 - y * y), f = i * 2.39996; DIRS.push([r * Math.cos(f), y, r * Math.sin(f)]); }
// the shortest move that brings a tube of radius r out of the bone; only: allowed directions
function find(p, r, only = () => true, far = 6, mus) { if (mus) flesh ??= field("muscles"); const bad = (q) => inside(q).length > 0 || (mus && flesh(q, mus).length > 0); if (!bad(p) && !DIRS.some((d, i) => i % 6 === 0 && bad(p.map((v, e) => v + d[e] * r)))) return [0, 0, 0];
  const D = DIRS.filter(only), quick = D.length < 90; for (let s = 0.3; s <= far; s += quick ? Math.max(0.3, s * 0.25) : 0.3) for (let n = 0; n < D.length; n += quick ? 2 : 1) { const d = D[n]; const q = p.map((v, e) => v + d[e] * s); if (bad(q)) continue; let k = 0; for (let i = 0; i < 90; i += 6) if (bad(q.map((v, e) => v + DIRS[i][e] * r))) k++; if (k < 2) return d.map((v) => v * s); }
  return [0, 0, 0]; }
// the search is slow, so its answers are kept beside the base model (delete free.json when the bones change)
const KEEP = "./base/free.json", freed = fs.existsSync(KEEP) ? JSON.parse(fs.readFileSync(KEEP)) : {}; let fresh = 0;
export function out(p, r, only, far, tag = "", mus) { const k = tag + p.map((v) => v.toFixed(2)).join() + "/" + r; if (!freed[k]) { freed[k] = find(p, r, only, far, mus).map((v) => +v.toFixed(3)); if (++fresh % 1500 === 0) fs.writeFileSync(KEEP, JSON.stringify(freed)); } return freed[k]; }
process.on("exit", () => { if (fresh) fs.writeFileSync(KEEP, JSON.stringify(freed)); });