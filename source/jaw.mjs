// node jaw.mjs  ->  site/data/jaw.bin: how far each point of the muscles, ligaments and gums follows the mandible (0 = the skull, 255 = the mandible).
// Run it after fix.mjs and before build.mjs. The app moves the points; see "the jaw" in app.js.
import fs from "fs"; import zlib from "zlib"; import path from "path"; import { fileURLToPath } from "url";
const D = path.join(path.dirname(fileURLToPath(import.meta.url)), "../site/data/"), meta = JSON.parse(fs.readFileSync(D + "meta.json")), items = meta.items;
function layer(k) {
  const W = zlib.gunzipSync(fs.readFileSync(D + k + ".bin")), { nv, ni } = meta.layers[k], pos = new Float32Array(nv * 3), idx = new Uint32Array(ni); let o = 0;
  for (let a = 0; a < 3; a++) { let p = 0; for (let v = 0; v < nv; v++) { const z = W[o + v] | (W[o + nv + v] << 8); p = (p + ((z >>> 1) ^ -(z & 1))) & 65535; pos[v * 3 + a] = (meta.lo[a] + (p / 65535) * meta.span) * 1000; } o += nv * 2; }
  o += nv * 3; let p = 0; for (let q = 0; q < ni; q++) { const z = W[o + q] | (W[o + ni + q] << 8) | (W[o + 2 * ni + q] << 16); p += z & 1 ? -(z + 1) / 2 : z / 2; idx[q] = p; }
  return { nv, pos, idx };
}
const B = layer("bones"), at = (l, v) => [l.pos[v * 3], l.pos[v * 3 + 1], l.pos[v * 3 + 2]], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// points spread over the surface of a bone, in a grid for a quick nearest search
function surface(test) {
  const C = 6, G = new Map(), put = (p) => { const k = p.map((x) => Math.floor(x / C)).join(); if (!G.has(k)) G.set(k, []); G.get(k).push(p); };
  items.forEach((it) => { if (it.k !== "bones" || !test(it)) return; for (let q = it.i; q < it.i + it.c; q += 3) { const a = at(B, B.idx[q]), b = at(B, B.idx[q + 1]), c = at(B, B.idx[q + 2]), n = Math.max(1, Math.ceil(Math.max(dist(a, b), dist(b, c), dist(a, c)) / 1.5)); for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) put([0, 1, 2].map((e) => a[e] + ((b[e] - a[e]) * i + (c[e] - a[e]) * j) / n)); } });
  return (p, far = 60) => { const g = p.map((x) => Math.floor(x / C)); let m = far; for (let r = 0; r * C - C < m && r < 12; r++) for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) for (let z = -r; z <= r; z++) { if (Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) !== r) continue; const l = G.get(`${g[0] + x},${g[1] + y},${g[2] + z}`); if (l) for (const q of l) { const d = dist(p, q); if (d < m) m = d; } } return m; };
}
const mandible = surface((it) => it.n === "Mandible"), skull = surface((it) => (/Bones of cranium/.test(it.g) || it.n === "Hyoid bone") && it.n !== "Mandible"), out = [];
const BLEND = { muscles: /masseter|^Temporalis|pterygoid muscle|^Anterior belly of digastric|^Mylohyoid|^Geniohyoid/, joints: /capsule of temporomandibular|temporomandibular ligament|^Sphenomandibular|^Stylomandibular/, organs: /^Gingiva/ };
for (const k of ["muscles", "joints", "organs"]) {
  const l = layer(k), W = new Uint8Array(l.nv);
  items.forEach((it) => {
    if (it.k !== k || !BLEND[k].test(it.n)) return;
    const vs = [...new Set(l.idx.subarray(it.i, it.i + it.c))], key = (v) => at(l, v).map((x) => Math.round(x * 20)).join(), id = new Map(), of = new Map(); vs.forEach((v) => { const q = key(v); if (!id.has(q)) id.set(q, id.size); of.set(v, id.get(q)); });
    const P = []; vs.forEach((v) => (P[of.get(v)] = at(l, v))); const N = P.map(() => new Set()); for (let q = it.i; q < it.i + it.c; q += 3) for (let e = 0; e < 3; e++) { const a = of.get(l.idx[q + e]), b = of.get(l.idx[q + ((e + 1) % 3)]); N[a].add(b); N[b].add(a); }
    let w;
    if (k === "organs") { // the gums of the lower teeth are one sheet, those of the upper teeth another
      const c = new Int32Array(P.length).fill(-1), S = []; let n = 0; P.forEach((_, i) => { if (c[i] >= 0) return; const todo = [i]; c[i] = n; let y = 0, m = 0; while (todo.length) { const a = todo.pop(); y += P[a][1]; m++; N[a].forEach((b) => { if (c[b] < 0) { c[b] = n; todo.push(b); } }); } S.push([y / m, m]); n++; });
      console.log("gum sheets", S.map((s) => s[0].toFixed(0) + "x" + s[1]).join(" ")); w = P.map((_, i) => (S[c[i]][0] < 1535 ? 1 : 0));
    } else {
      const strap = /^(Geniohyoid|Anterior belly)/.test(it.n) ? 1 : /lateral pterygoid/.test(it.n) ? -1 : 0; // straight bands: evenly from one end to the other, along z
      if (strap) { const z = P.map((p) => p[2] * strap), lo = Math.min(...z), hi = Math.max(...z); w = z.map((v) => Math.min(1, Math.max(0, ((v - lo) / (hi - lo) - 0.08) / 0.8))); }
      else w = P.map((p) => { const m = mandible(p), s = skull(p); return (s * s) / (s * s + m * m + 1e-6); });
      for (let n = 0; n < (strap ? 2 : k === "joints" || P.length < 350 ? 4 : 12); n++) w = w.map((x, i) => { let a = 0; N[i].forEach((j) => (a += w[j])); return N[i].size ? x * 0.4 + (a / N[i].size) * 0.6 : x; });
    }
    vs.forEach((v) => (W[v] = Math.round(w[of.get(v)] * 255))); console.log(it.n, it.s, "points", P.length, "mean", (w.reduce((a, b) => a + b, 0) / w.length).toFixed(2), "min", Math.min(...w).toFixed(2), "max", Math.max(...w).toFixed(2));
  });
  out.push(W);
}
{ const f = D + "meta.json", m = JSON.parse(fs.readFileSync(f)); let n = 0; m.items.forEach((i) => { const c = i.b[0] + i.b[3]; if (i.s && Math.abs(c) > 0.002 && (i.s === "L") !== c > 0) { i.s = c > 0 ? "L" : "R"; n++; } }); if (n) fs.writeFileSync(f, JSON.stringify(m)); console.log("side labels put right:", n); }
const b = zlib.gzipSync(Buffer.concat(out.map((x) => Buffer.from(x))), { level: 9 }); fs.writeFileSync(D + "jaw.bin", b); console.log("jaw.bin", b.length);
