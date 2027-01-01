// Packs the finished model for the phone. Every layer goes out twice: a light one that looks the same from a normal distance (it comes first, and it is
// what moves under the finger), and the fine one that is added to it on devices that can hold it. Called by build.mjs; reads site/data, changes nothing there.
import fs from "fs"; import zlib from "zlib"; import { Q, octOf, pack, unpack } from "./codec.js"; import { MeshoptSimplifier as M } from "meshoptimizer";
await M.ready;
// how far (mm) the light surface may lie from the fine one, and how much its shading counts; layers that are small already have one part only
const HOW = { bones: [0.25, 0.1], teeth: [0.2, 0.2], muscles: [0.4, 0.1], arteries: [0.25, 0.1], veins: [0.25, 0.1], nerves: [0.25, 0.1], organs: [0.4, 0.1], senses: [0.25, 0.1], brain: [0.7, 0.08], skin: [0.4, 0.1], spaces: [0.4, 0.1], areas: [0.25, 0.1] };

const PIT = 2; // how much the darkness of an opening counts, in mm

// triangles in an order where each one shares an edge with one of the last few
function walk(tri) { const n = tri.length / 3, at = new Map(), done = new Uint8Array(n), out = new Uint32Array(tri.length), key = (a, b) => a * 4194304 + b, line = []; let o = 0, from = 0;
  for (let t = 0; t < n; t++) for (let e = 0; e < 3; e++) { const k = key(tri[t * 3 + e], tri[t * 3 + ((e + 1) % 3)]), l = at.get(k); if (l) l.push(t); else at.set(k, [t]); }
  const put = (t, r) => { done[t] = 1; const a = tri[t * 3 + r], b = tri[t * 3 + ((r + 1) % 3)], c = tri[t * 3 + ((r + 2) % 3)]; out[o++] = a; out[o++] = b; out[o++] = c; if (r === 0 && !line.length) line.push([a, b]); line.push([b, c], [c, a]); if (line.length > 16) line.splice(0, line.length - 16); };
  while (o < tri.length) { let hit = false; for (let i = line.length - 1; i >= 0 && !hit; i--) { const l = at.get(key(line[i][1], line[i][0])); const t = l && l.find((x) => !done[x]); if (t !== undefined) { let r = 0; while (!(tri[t * 3 + r] === line[i][1] && tri[t * 3 + ((r + 1) % 3)] === line[i][0])) r++; put(t, r); hit = true; } }
    if (!hit) { while (done[from]) from++; put(from, 0); } }
  return out; }

// the thin layers as they are, for the courses along them (courses.js)
export function whole(D) {
  const meta = JSON.parse(fs.readFileSync(D + "meta.json")), L = {}; for (const k of ["nerves", "arteries", "veins"]) { const W = zlib.gunzipSync(fs.readFileSync(D + k + ".bin")), { nv, ni } = meta.layers[k], pos = new Float32Array(nv * 3), idx = new Uint32Array(ni); let o = 0;
    for (let a = 0; a < 3; a++) { let p = 0; for (let v = 0; v < nv; v++) { const z = W[o + v] | (W[o + nv + v] << 8); p = (p + ((z >>> 1) ^ -(z & 1))) & 65535; pos[v * 3 + a] = meta.lo[a] + (p / 65535) * meta.span; } o += nv * 2; } o += nv * 3; let p = 0; for (let i = 0; i < ni; i++) { const z = W[o + i] | (W[o + ni + i] << 8) | (W[o + 2 * ni + i] << 16); p += z & 1 ? -(z + 1) / 2 : z / 2; idx[i] = p; } L[k] = { pos, idx }; }
  return { items: meta.items, L };
}

// D: the folder with the model. Gives { files: name -> bytes, meta }
export function lighten(D, log = console.log) {
  const meta = JSON.parse(fs.readFileSync(D + "meta.json")), un = (k) => zlib.gunzipSync(fs.readFileSync(D + k + ".bin")), files = {}, moved = {};
  const fibs = {}; if (fs.existsSync(D + "fib.bin")) { const W = un("fib"); let o = 0; for (const k of ["muscles", "fascia"]) { const n = meta.layers[k].nv, F = new Uint16Array(n * 4); for (let a = 0; a < 4; a++) { let p = 0; for (let v = 0; v < n; v++) { const z = W[o + v] | (W[o + n + v] << 8); p = (p + ((z >>> 1) ^ -(z & 1))) & 65535; F[v * 4 + a] = p; } o += n * 2; } fibs[k] = { fib: F, ten: W.slice(o, (o += n)) }; } }
  const jaws = {}; if (fs.existsSync(D + "jaw.bin")) { const W = un("jaw"); let o = 0; for (const k of ["muscles", "joints", "organs"]) jaws[k] = W.slice(o, (o += meta.layers[k].nv)); }
  for (const k of Object.keys(meta.layers)) {
    const W = un(k), { nv, ni, sh } = meta.layers[k], q = new Uint16Array(nv * 3), n = new Uint16Array(nv), N = new Float32Array(nv * 3), idx = new Uint32Array(ni); let o = 0;
    for (let a = 0; a < 3; a++) { let p = 0; for (let v = 0; v < nv; v++) { const z = W[o + v] | (W[o + nv + v] << 8); p = (p + ((z >>> 1) ^ -(z & 1))) & 65535; q[v * 3 + a] = Math.round((p * Q) / 65535); } o += nv * 2; }
    for (let a = 0; a < 3; a++) { let p = 0; for (let v = 0; v < nv; v++) { p = (p + W[o + v]) & 255; N[v * 3 + a] = ((p << 24) >> 24) / 127; } o += nv; } for (let v = 0; v < nv; v++) n[v] = octOf(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]);
    let p = 0; for (let i = 0; i < ni; i++) { const z = W[o + i] | (W[o + ni + i] << 8) | (W[o + 2 * ni + i] << 16); p += z & 1 ? -(z + 1) / 2 : z / 2; idx[i] = p; } o += ni * 3;
    const d = { q, n }, jaw = jaws[k]; if (sh) d.lit = W.slice(o, o + nv); if (fibs[k]) Object.assign(d, fibs[k]);
    // points that are the same in everything become one
    const one = new Map(), to = new Uint32Array(nv); for (let v = 0; v < nv; v++) { const s = `${q[v * 3]},${q[v * 3 + 1]},${q[v * 3 + 2]},${n[v]},${d.lit ? d.lit[v] : ""},${jaw ? jaw[v] : ""},${d.fib ? d.fib.subarray(v * 4, v * 4 + 4).join() + "," + d.ten[v] : ""}`; let w = one.get(s); if (w === undefined) one.set(s, (w = v)); to[v] = w; }
    const mm = Float32Array.from(q, (x) => (x / Q) * meta.span * 1000), list = meta.items.filter((it) => it.k === k), full = [], light = [], [err, wn] = HOW[k] || [0, 0];
    // the small openings of the bones are dark because their points are painted dark (geo.js). How dark a point is counts as part of its shape, so an opening is never smeared
    let AT = N, wide = 3, W2 = [wn, wn, wn]; if (k === "bones" && meta.pits) { const dark = new Float32Array(nv).fill(1); for (const [x, y, z, r, w] of meta.pits) { const a = (x - meta.lo[0]) * 1000, b = (y - meta.lo[1]) * 1000, c = (z - meta.lo[2]) * 1000, R = r * 1000; for (let v = 0; v < nv; v++) { if (Math.abs(mm[v * 3] - a) > R) continue; const m = Math.hypot(mm[v * 3] - a, mm[v * 3 + 1] - b, mm[v * 3 + 2] - c) / R; if (m < 1) dark[v] *= 1 - w * 0.8 * Math.min(1, (1 - m) * 2.2); } }
      AT = new Float32Array(nv * 4); wide = 4; W2 = [wn, wn, wn, PIT]; for (let v = 0; v < nv; v++) { AT.set(N.subarray(v * 3, v * 3 + 3), v * 4); AT[v * 4 + 3] = dark[v]; } }
    for (const it of list) { const t = []; for (let i = it.i; i < it.i + it.c; i += 3) { const a = to[idx[i]], b = to[idx[i + 1]], c = to[idx[i + 2]]; if (a !== b && b !== c && a !== c) t.push(a, b, c); } const T = Uint32Array.from(t); full.push(walk(T)); if (!err) continue;
      // a thin branch must not close up: the thinner the part, the less it may change
      let V = 0, A = 0; const O = T[0] * 3; for (let i = 0; i < T.length; i += 3) { const [a, b, c] = [0, 1, 2].map((e) => T[i + e] * 3), u = [0, 1, 2].map((e) => mm[a + e] - mm[O + e]), x = [0, 1, 2].map((e) => mm[b + e] - mm[a + e]), y = [0, 1, 2].map((e) => mm[c + e] - mm[a + e]), r = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; V += u[0] * r[0] + u[1] * r[1] + u[2] * r[2]; A += Math.sqrt(r[0] ** 2 + r[1] ** 2 + r[2] ** 2); }
      const thick = Math.abs(V / 6 / (A / 2 || 1)) * 2, tube = k === "arteries" || k === "veins" || k === "nerves", e = tube ? Math.min(err, Math.max(0.03, thick * 0.3)) : err; const [r] = M.simplifyWithAttributes(T, mm, 3, AT, wide, W2, null, 0, e, ["ErrorAbsolute"]); light.push(walk(r.length < Math.min(T.length, 36) ? T : r)); } // a very small part stays as it is
    const join = (l) => { const a = new Uint32Array(l.reduce((s, x) => s + x.length, 0)); let at = 0; for (const x of l) { a.set(x, at); at += x.length; } return a; }, L = join(err ? light : full), A = pack(L, d); let src = A.src; list.forEach((it, i) => { it.c = full[i].length; if (err) it.m = light[i].length; delete it.i; });
    files[k] = A.bytes; const was = [zlib.gzipSync(A.bytes, { level: 9 }).length]; let B = null;
    if (err) { const of = new Map(); A.src.forEach((v, i) => of.set(v, i)); B = pack(join(full), d, { of, nv: A.src.length }); files[k + "+"] = B.bytes; src = [...A.src, ...B.src]; was.push(zlib.gzipSync(B.bytes, { level: 9 }).length); }
    if (jaw) moved[k] = Uint8Array.from(src, (v) => jaw[v]); meta.layers[k] = { nv: src.length, ...(err ? { n0: A.src.length } : {}) };
    // read it back: every triangle must come out as it went in
    const a = unpack(A.bytes), b = B ? unpack(B.bytes, a) : a, same = (I, O, X) => { if (I.length !== O.length) throw new Error(k + ": triangles lost"); for (let i = 0; i < I.length; i += 3) { let ok = false; for (let r = 0; r < 3 && !ok; r++) ok = [0, 1, 2].every((e) => { const v = O[i + e], w = I[i + ((e + r) % 3)]; return src[v] === w; }); if (!ok) throw new Error(k + ": a triangle came out wrong at " + i); } for (let v = 0; v < X.nv; v++) { const w = src[v]; for (let e = 0; e < 3; e++) if (X.q[v * 3 + e] !== q[w * 3 + e]) throw new Error(k + ": a point moved"); if (X.n[v] !== n[w] || (X.lit && X.lit[v] !== d.lit[w]) || (X.ten && X.ten[v] !== d.ten[w]) || (X.fib && [0, 1, 2, 3].some((e) => X.fib[v * 4 + e] !== d.fib[w * 4 + e]))) throw new Error(k + ": a point changed"); } }; same(L, a.idx, a); if (B) same(join(full), b.idx, b);
    log(k.padEnd(9), "points", String(nv).padStart(6), "->", String(src.length).padStart(6), "light", String(A.src.length).padStart(6), "| triangles", String(ni / 3).padStart(6), "light", String(L.length / 3).padStart(6), "| KB", String(Math.round(fs.statSync(D + k + ".bin").size / 1024)).padStart(5), "-> light", Math.round(was[0] / 1024), was[1] ? "+ fine " + Math.round(was[1] / 1024) : "");
  }
  if (Object.keys(moved).length) files.jaw = Buffer.concat(["muscles", "joints", "organs"].map((k) => Buffer.from(moved[k])));
  if (fs.existsSync(D + "cap.bin")) files.cap = un("cap");
  return { files, meta };
}
if (process.argv[1] && process.argv[1].endsWith("light.mjs")) { const t = Date.now(); lighten("../site/data/"); console.log(((Date.now() - t) / 1000).toFixed(1) + " s"); }
