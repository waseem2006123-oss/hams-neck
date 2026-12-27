// Shared: read a packed layer in Node
import fs from "fs"; import zlib from "zlib";
const dir = "./base/";
export const meta = JSON.parse(fs.readFileSync(dir + "meta.json"));
export function layer(k, from = dir, meta = JSON.parse(fs.readFileSync(from + "meta.json"))) {
  const W = zlib.gunzipSync(fs.readFileSync(from + k + ".bin")), { nv, ni } = meta.layers[k], pos = new Float64Array(nv * 3), idx = new Uint32Array(ni); let o = 0;
  for (let a = 0; a < 3; a++) { let p = 0; for (let v = 0; v < nv; v++) { const z = W[o + v] | (W[o + nv + v] << 8); p = (p + ((z >>> 1) ^ -(z & 1))) & 65535; pos[v * 3 + a] = meta.lo[a] + (p / 65535) * meta.span; } o += nv * 2; }
  o += nv * 3; let p = 0; for (let q = 0; q < ni; q++) { const z = W[o + q] | (W[o + ni + q] << 8) | (W[o + 2 * ni + q] << 16); p += z & 1 ? -(z + 1) / 2 : z / 2; idx[q] = p; }
  return { pos, idx };
}
export function comps(k, it, L = layer(k)) {
  const id = new Map(), par = [], find = (a) => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; }, pts = [];
  const key = (v) => { const s = [0, 1, 2].map((e) => Math.round(L.pos[v * 3 + e] * 20000)).join(); if (!id.has(s)) { id.set(s, par.length); par.push(par.length); pts.push([0, 1, 2].map((e) => L.pos[v * 3 + e])); } return id.get(s); };
  const tris = []; for (let q = it.i; q < it.i + it.c; q += 3) { const t = [0, 1, 2].map((e) => key(L.idx[q + e])); tris.push(t); par[find(t[0])] = find(t[1]); par[find(t[1])] = find(t[2]); }
  const g = new Map(); tris.forEach((t, i) => { const r = find(t[0]); if (!g.has(r)) g.set(r, { tris: [], v: new Set() }); g.get(r).tris.push(i); t.forEach((v) => g.get(r).v.add(v)); });
  return [...g.values()].map((c) => ({ n: c.tris.length, tris: c.tris, p: [...c.v].map((v) => pts[v]) })).sort((a, b) => b.n - a.n);
}
