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
// one layer as bytes: points, normals and triangles, each kept as the difference from the one before. list: [{ it, tris: [[{ p, n, s }] x 3] }]; lit: with the light that reaches each point (the bones)
export function packed(list, { lo, span }, lit) {
  const q16 = (v, a) => Math.max(0, Math.min(65535, Math.round(((v - lo[a]) / span) * 65535))), items = [], pos = [], nor = [], idx = [], sun = [];
  for (const { it, tris } of list) { const i0 = idx.length, mn = [9, 9, 9], mx = [-9, -9, -9], map = new Map();
    for (const t of tris) for (const v of t) { const q = v.p.map(q16), key = q.join() + "," + v.n.join(); let r = map.get(key); if (r === undefined) { r = pos.length / 3; map.set(key, r); pos.push(...q); nor.push(...v.n.map(Math.round)); /* whole numbers only: a fraction would shift every normal after it */ sun.push(v.s ?? 255); } v.p.forEach((c, e) => { mn[e] = Math.min(mn[e], c); mx[e] = Math.max(mx[e], c); }); idx.push(r); }
    items.push({ ...it, i: i0, c: idx.length - i0, b: [...mn, ...mx].map((v) => +v.toFixed(4)) }); }
  const nv = pos.length / 3, ni = idx.length, W = new Uint8Array(nv * (lit ? 10 : 9) + ni * 3); if (lit) W.set(sun, nv * 9 + ni * 3); let o = 0;
  for (let a = 0; a < 3; a++) { let p = 0; for (let v = 0; v < nv; v++) { const d = ((pos[v * 3 + a] - p) << 16) >> 16, z = ((d << 1) ^ (d >> 31)) & 65535; p = pos[v * 3 + a]; W[o + v] = z & 255; W[o + nv + v] = z >> 8; } o += nv * 2; }
  for (let a = 0; a < 3; a++) { let p = 0; for (let v = 0; v < nv; v++) { const c = nor[v * 3 + a]; W[o + v] = (c - p) & 255; p = c; } o += nv; }
  let p = 0; for (let q = 0; q < ni; q++) { const d = idx[q] - p, z = d >= 0 ? d * 2 : -d * 2 - 1; p = idx[q]; W[o + q] = z & 255; W[o + ni + q] = (z >> 8) & 255; W[o + 2 * ni + q] = (z >> 16) & 255; }
  return { items, layer: lit ? { nv, ni, sh: 1 } : { nv, ni }, bin: zlib.gzipSync(W, { level: 9 }) };
}
