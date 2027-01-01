import v8 from "v8";
// node fix.mjs → takes the packed model in base/, names each nerve branch properly, adds extra.mjs, writes site/data
import fs from "fs"; import zlib from "zlib";
import { meta, layer, comps } from "./read.mjs"; import { list, FREE, INNER, OFF, ALSO, RELAY } from "./extra.mjs"; import { out as free } from "./bone.mjs"; import { cut, stamp } from "./carve.mjs"; import { push, g as bony } from "./inside.mjs";
const BASE = "./base/", OUT = "../site/data/";
const { lo, span } = meta, q16 = (v, a) => Math.max(0, Math.min(65535, Math.round(((v - lo[a]) / span) * 65535)));

// Pieces of one model item that are really several named structures. (piece index on the right side, centre in mm) → [name, group] | null = drop
const F7 = "Facial nerve (VII)", IA = "Inferior alveolar nerve", same = 0;
const SPLIT = {
  "nerves|Trigeminal nerve (V)": () => null, "nerves|Ophthalmic nerve": () => null, "nerves|Maxillary nerve": () => null, "nerves|Motor root of trigeminal nerve": () => null, "nerves|Sensory root of trigeminal nerve": () => null,
  "nerves|Inferior alveolar nerve": (c, p) => (c === 1 || (c > 1 && p[0] > -19.2) ? ["Incisive nerve", IA] : c > 1 ? ["Inferior dental branches", IA] : same),
  "nerves|Facial nerve (VII)": (c, p) => ({ 0: p[1] < 1555.8 && p[2] > 66.6 ? null : p[2] > 72 ? ["Zygomatic branches of facial nerve", F7] : p[0] > -42.4 && p[0] < -16.2 && p[1] > 1577 ? null : same, 1: ["Temporal branch of facial nerve", F7], 2: ["Buccal branches of facial nerve", F7], 3: ["Cervical branch of facial nerve", F7], 4: ["Temporal branch of facial nerve", F7], 5: null, 6: ["Zygomatic branches of facial nerve", F7], 7: null, 8: ["Buccal branches of facial nerve", F7], 9: null, 10: null })[c],
  "nerves|Vagus nerve (X)": (c, p) => (c === 1 || c === 5 || p[1] < 1559 ? null : same),
  "nerves|Glossopharyngeal nerve (IX)": (c, p) => (c === 1 || p[1] < 1555 ? null : same),
  "nerves|Accessory nerve (XI)": () => ["Accessory nerve (XI)", "Cranial nerves"], "nerves|Chorda tympani": () => null, "nerves|Choroid plexus": () => ["Choroid plexus", "Brain", "brain"],
  "nerves|Hypoglossal nerve (XII)": (c, p) => (p[2] > 47 || p[0] < -17.6 ? null : same), // only its rootlets; the nerve is drawn in extra.mjs
  "nerves|Vestibulocochlear nerve (VIII)": (c, p) => (p[0] < -15.4 ? null : same), "nerves|Cochlear nerve": () => null, "nerves|Vestibular nerve": () => null, "nerves|Meningeal branch of maxillary nerve": () => null,
  "nerves|Sympathetic trunk": () => null, "nerves|Ganglia of sympathetic trunk": () => null, "veins|Lingual vein": () => null, "arteries|Inferior thyroid artery": () => null, "arteries|Ascending pharyngeal artery": () => null, "arteries|External carotid artery": () => null, "arteries|Facial artery": (c, p) => (p[2] < 86 ? null : same), "nerves|Roots of brachial plexus": (c) => (c < 5 ? null : ["Cervical plexus", "Cervical nerves"]), "nerves|Superior trunk of brachial plexus": () => null, "arteries|Deep cervical artery": () => null, "arteries|Transverse cervical artery": (c, p) => (p[1] < 1438 && p[0] > -56 ? null : same),
  "arteries|Maxillary artery": () => null, "arteries|Infra-orbital artery": () => null,
  "arteries|Posterior superior alveolar artery": () => null, "arteries|Artery of pterygoid canal": () => null, "arteries|Middle meningeal artery": () => null, "arteries|Accessory branch of middle meningeal artery": () => null, "arteries|Mental branch of inferior alveolar artery": () => null, 
  "arteries|Descending palatine artery": (c, p) => (p[1] > 1566 ? null : same), "arteries|Posterior septal branches of sphenopalatine artery": (c, p) => (p[0] < -4.5 ? null : ["Posterior septal branches of sphenopalatine artery", "Sphenopalatine artery"]), "arteries|Posterior lateral nasal branches of sphenopalatine artery": () => ["Posterior lateral nasal branches of sphenopalatine artery", "Sphenopalatine artery"],
  "arteries|Anterior communicating artery": () => null, "veins|Common facial vein": () => null, "veins|Straight sinus": () => null, "veins|Occipital sinus": () => null,
  "arteries|Angular artery": (c) => (c > 1 ? null : same),
  "veins|Posterior auricular vein": (c, p) => (p[1] < 1568 ? null : same),
  "veins|Maxillary veins": (c, p) => (p[2] > 91 ? ["Deep facial vein", "Facial vein"] : same),
};
const GROUP = { "External jugular vein": "Subclavian vein", "Vertebral vein": "Brachiocephalic vein", "Vertebral artery": "Subclavian artery", "Anterior division of mandibular nerve": "Mandibular nerve", "Posterior division of mandibular nerve": "Mandibular nerve" };

// The model has the palatine tonsil lateral to the pterygoids; the book (p. 129) puts it between palatoglossus and palatopharyngeus
const MOVE = { "organs|Palatine tonsil": [0.0115, -0.0165, -0.005] };
const parts = new Map(); // key → { item, tris: [[p,n]x3] }
const put = (it, tri) => { const k = [it.k, it.n, it.s, it.g].join("|"); if (!parts.has(k)) parts.set(k, { it, tris: [] }); parts.get(k).tris.push(tri); };
const edited = new Set([...list.map((x) => x.k), ...Object.keys(SPLIT).map((x) => x.split("|")[0])]);
// the two sides of the open model spell some names differently
const SAME = (n) => n.replace("(M2-segment)", "(M2)").replace("(M3 segment)", "(M3-segment)"); for (const it of meta.items) { it.n = SAME(it.n); it.g = SAME(it.g || ""); }
for (const k of edited) {
  const L = layer(k), W = zlib.gunzipSync(fs.readFileSync(BASE + k + ".bin")), nv = meta.layers[k].nv, nor = new Int8Array(nv * 3); let o = nv * 6;
  for (let a = 0; a < 3; a++) { let p = 0; for (let v = 0; v < nv; v++) { p = (p + W[o + v]) & 255; nor[v * 3 + a] = (p << 24) >> 24; } o += nv; }
  const vert = (i) => ({ p: [L.pos[i * 3], L.pos[i * 3 + 1], L.pos[i * 3 + 2]], n: [nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]] });
  for (const it of meta.items.filter((x) => x.k === k)) {
    const rule = SPLIT[k + "|" + it.n]; if (GROUP[it.n]) it.g = GROUP[it.n];
    const mir = rule && k === "nerves" && it.s === "R"; if (rule && k === "nerves" && it.s === "L") continue; // the left nerve is the right one mirrored, so both sides carry the same names
    let of = null;
    if (rule) { const right = it.s === "L" ? meta.items.find((x) => x.k === k && x.n === it.n && x.s === "R") : it, cen = (c) => c.p.reduce((s, p) => s.map((v, e) => v + p[e] / c.p.length), [0, 0, 0]);
      const R = comps(k, right, L).map(cen), C = comps(k, it, L), sg = it.s === "L" ? -1 : 1; of = new Map();
      C.forEach((c) => { const m = cen(c); m[0] *= sg; let b = 0, bd = 9; R.forEach((r, i) => { const d = Math.hypot(r[0] - m[0], r[1] - m[1], r[2] - m[2]); if (d < bd) { bd = d; b = i; } }); c.tris.forEach((t) => of.set(t, b)); }); }
    for (let q = 0; q < it.c; q += 3) { const t = [0, 1, 2].map((e) => vert(L.idx[it.i + q + e])); let to = it;
      if (rule) { const c = [0, 1, 2].map((e) => ((t[0].p[e] + t[1].p[e] + t[2].p[e]) / 3) * 1000); c[0] = it.s === "L" ? -c[0] : c[0]; const r = rule(of.get(q / 3), c); if (r === null) continue; if (r) to = { ...it, n: r[0], g: r[1], k: r[2] || it.k, la: "" }; }
      const mv = MOVE[k + "|" + it.n]; put(to, mv ? t.map((v) => ({ p: [v.p[0] + (it.s === "L" ? -mv[0] : mv[0]), v.p[1] + mv[1], v.p[2] + mv[2]], n: v.n })) : t); if (mir) put({ ...to, s: "L" }, [t[0], t[2], t[1]].map((v) => ({ p: [-v.p[0], v.p[1], v.p[2]], n: [-v.n[0], v.n[1], v.n[2]] }))); }
  }
}
// ---------- new shapes ----------
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
function smooth(P, step = 2.6) { // centripetal Catmull-Rom through the points
  const out = [P[0]], at = (i) => P[i] || (i < 0 ? P[0].map((v, e) => 2 * v - P[1][e]) : P[P.length - 1].map((v, e) => 2 * v - P[P.length - 2][e]));
  for (let i = 0; i < P.length - 1; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], g = (u, v) => Math.max(1e-3, Math.hypot(...sub(u, v)) ** 0.5), t1 = g(a, b), t2 = t1 + g(b, c), t3 = t2 + g(c, d), n = Math.max(1, Math.ceil(Math.hypot(...sub(c, b)) / step));
    for (let j = 1; j <= n; j++) { const t = t1 + ((t2 - t1) * j) / n, mix = (p, q, x, y) => p.map((v, e) => (v * (y - t) + q[e] * (t - x)) / (y - x)), A1 = mix(a, b, 0, t1), A2 = mix(b, c, t1, t2), A3 = mix(c, d, t2, t3), B1 = mix(A1, A2, 0, t2), B2 = mix(A2, A3, t1, t3); out.push(mix(B1, B2, t1, t2)); } }
  return out; }
// a radius for every given point, in between by the place along the line
const along = (P, R, c) => { let b = 1e9, w = R[0]; for (let i = 0; i < P.length - 1; i++) { const d = sub(P[i + 1], P[i]), t = Math.max(0, Math.min(1, dot(sub(c, P[i]), d) / (dot(d, d) || 1))), m = Math.hypot(...sub(c, P[i].map((v, e) => v + d[e] * t))); if (m < b) { b = m; w = R[i] + (R[i + 1] - R[i]) * t; } } return w; };
function tube(P, r, taper, flat, sides, rad, round) { const C = smooth(P), [rw, rt] = Array.isArray(r) ? r : [r, r], tris = []; let ref = flat || null, rings = [];
  C.forEach((c, i) => { const T = unit(sub(C[Math.min(C.length - 1, i + 1)], C[Math.max(0, i - 1)])); if (!ref) ref = Math.abs(T[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0]; const u0 = sub(ref, T.map((v) => v * dot(ref, T))), U = unit(u0), Vv = cross(T, U); ref = U;
    const f = i / (C.length - 1), k = Array.isArray(r) ? 0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, 0.15 + f * 0.7)) : rad ? along(P, rad, c) / rt : taper ? 1 - 0.45 * f : 1;
    rings.push([...Array(sides)].map((_, j) => { const a = (j / sides) * 2 * Math.PI, x = Math.cos(a), y = Math.sin(a), n = unit(U.map((v, e) => (v * x) / rw + (Vv[e] * y) / rt)); return { p: c.map((v, e) => v + U[e] * x * rw * k + Vv[e] * y * rt * k), n }; })); });
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < sides; j++) { const a = rings[i][j], b = rings[i][(j + 1) % sides], c = rings[i + 1][(j + 1) % sides], d = rings[i + 1][j]; tris.push([a, b, c], [a, c, d]); }
  if (round) { [[rings[0], C[0], sub(C[0], C[1])], [rings.at(-1), C.at(-1), sub(C.at(-1), C.at(-2))]].forEach(([R, c, d], e) => { const T = unit(d), r = Math.hypot(...sub(R[0].p, c)), at = (v, k, h) => v.map((x, i) => c[i] + (x - c[i]) * k + T[i] * r * h), Q = R.map((v) => ({ p: at(v.p, 0.76, 0.55), n: unit(v.n.map((x, i) => x * 0.76 + T[i] * 0.65)) })), m = { p: at(c, 0, 0.88), n: T };
    for (let j = 0; j < sides; j++) { const i = (j + 1) % sides, q = [[R[j], R[i], Q[i]], [R[j], Q[i], Q[j]], [Q[j], Q[i], m]]; tris.push(...(e ? q : q.map(([a, b, c]) => [a, c, b]))); } }); return tris; }
  [[rings[0], C[0], -1], [rings.at(-1), C.at(-1), 1]].forEach(([R, c, s], e) => { const T = unit(e ? sub(C.at(-1), C.at(-2)) : sub(C[0], C[1])), m = { p: c, n: T }; for (let j = 0; j < sides; j++) { const a = { p: R[j].p, n: T }, b = { p: R[(j + 1) % sides].p, n: T }; tris.push(s > 0 ? [m, a, b] : [m, b, a]); } });
  return tris; }
function ball([c, r]) { const N = 14, H = 9, tris = [], at = (i, j) => { const a = (i / N) * 2 * Math.PI, b = (j / H) * Math.PI, d = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; return { p: d.map((v, e) => c[e] + v * r[e]), n: unit(d.map((v, e) => v / r[e])) }; };
  for (let i = 0; i < N; i++) for (let j = 0; j < H; j++) { const a = at(i, j), b = at(i + 1, j), e = at(i + 1, j + 1), d = at(i, j + 1); if (j) tris.push([a, b, e]); if (j < H - 1) tris.push([a, e, d]); } return tris; }
const COL = { nerves: "#f2c531", arteries: "#d2322d", veins: "#3f6fc4", muscles: "#b0483f" };
export const report = [];
// ---------- stretches of the base model that are redrawn ----------
{ const drop = { "nerves|Facial nerve (VII)": (x, y, z) => y > 1569 && y < 1588 && x > -50 && z < 66 && z > 34, "arteries|Internal carotid artery": () => true, "veins|Internal jugular vein": (x, y) => y < 1561, "veins|Superior thyroid vein": () => true, "veins|Transverse sinus": () => true, "veins|Sigmoid sinus": () => true, "veins|Superior sagittal sinus": () => true, "veins|Superior petrosal sinus": () => true, "veins|Inferior petrosal sinus": () => true, "nerves|Roots of brachial plexus": (x, y, z) => x < -24 && y > 1489 && z > 44.4 };
  for (const o of parts.values()) { const d = drop[o.it.k + "|" + o.it.n]; if (d && !o.it.x) o.tris = o.tris.filter((t) => { const c = [0, 1, 2].map((e) => (t[0].p[e] + t[1].p[e] + t[2].p[e]) * 1000 / 3); return !d(-Math.abs(c[0]), c[1], c[2]); }); } }
for (const [key, from, to, R] of RELAY) for (const o of parts.values()) { if (o.it.k + "|" + o.it.n !== key || o.it.x) continue; const sg = o.it.s === "L" ? -1 : 1, seen = new Set(); let n = 0;
  for (const t of o.tris) for (const v of t) { if (seen.has(v)) continue; seen.add(v); const q = [v.p[0] * 1000 * sg, v.p[1] * 1000, v.p[2] * 1000]; let b = R, d = null;
    for (let i = 0; i < from.length - 1; i++) { const u = sub(from[i + 1], from[i]), w = Math.max(0, Math.min(1, dot(sub(q, from[i]), u) / dot(u, u))), m = Math.hypot(...sub(q, from[i].map((c, e) => c + u[e] * w))); if (m < b) { b = m; d = [0, 1, 2].map((e) => (to[i][e] - from[i][e]) * (1 - w) + (to[i + 1][e] - from[i + 1][e]) * w); } }
    if (d) { n++; v.p = [v.p[0] + (d[0] * sg) / 1000, v.p[1] + d[1] / 1000, v.p[2] + d[2] / 1000]; } } if (!n) throw new Error("nothing to lay: " + key); }
for (const x of list) {
  if (x.copy) { for (const s of ["R", "L"]) { const it = { n: x.n, la: "", g: x.g, s, k: x.k, col: COL[x.k], x: 1 }, m = s === "L" ? -1 : 1; let c = 0; for (const p of [...parts.values()]) if (p.it.s === s && x.copy.includes(p.it.k + "|" + p.it.n)) for (const t of p.tris) { c++; put(it, t.map((v) => ({ p: [v.p[0] + (x.d[0] * m) / 1000, v.p[1] + x.d[1] / 1000, v.p[2] + x.d[2] / 1000], n: v.n }))); } if (!c) throw new Error("nothing to copy for " + x.n); } continue; }
  const make = (f) => (x.blob ? ball(x.blob) : x.paths.flatMap((p) => tube(p, f === 1 ? x.r : x.r * f, x.k !== "veins" || p.length > 5, x.flat, x.rad ? 14 : x.k === "muscles" || x.k === "brain" ? 10 : 7, x.rad && x.rad.map((v) => v * f), !x.flat && !Array.isArray(x.r) && /^(nerves|arteries|veins)$/.test(x.k)))), tris = make(1), left = x.lr ? make(x.lr) : tris; // lr: how thick the left one is
  for (const s of x.mid ? [""] : x.only ? [x.only] : ["R", "L"]) { const it = { n: x.n, la: "", g: s === "L" ? x.g.replace("Right common", "Left common") : x.g, s, k: x.k, col: x.col || COL[x.k], x: 1 }, m = s === "L" ? -1 : 1;
    (m < 0 ? left : tris).forEach((t) => put(it, (m < 0 ? [t[0], t[2], t[1]] : t).map((v) => ({ p: [(v.p[0] * m) / 1000, v.p[1] / 1000, v.p[2] / 1000], n: [v.n[0] * m, v.n[1], v.n[2]].map((a) => Math.round(a * 127)) })))); }
}
// ---------- holes and grooves ----------
const CARVED = "./base/carved.bin", kept = fs.existsSync(CARVED) ? v8.deserialize(fs.readFileSync(CARVED)) : {}; let anew = 0; const pits = [], INSIDE = v8.deserialize(fs.readFileSync(BASE + "inner.bin")); for (const o of parts.values()) if (o.it.k === "bones" && !o.it.x) { const id = o.it.n + "|" + o.it.s; if (INSIDE[id]) { o.tris = INSIDE[id].tris; pits.push(...INSIDE[id].pits); continue; } const sig = stamp(o.it.n) + o.tris.length, k = kept[id]; if (k && k.sig === sig) { o.tris = k.tris; pits.push(...k.pits); } else { const p = []; o.tris = cut(o.tris, o.it.n, o.it.s, p); pits.push(...p); kept[id] = { sig, tris: o.tris, pits: p }; anew = 1; } }
if (anew) fs.writeFileSync(CARVED, v8.serialize(kept)); console.log("cut", pits.length);
// ---------- lines lying in a bone move out of it ----------
{ const shifts = new Map(), S = 1.5, done = (k, n) => k + "|" + n;
  for (const pass of ["R", "L"]) for (const { it, tris } of parts.values()) { const inner = INNER[it.k]?.test(it.n); const mus = OFF.find((r) => r[0] === it.k && r[1].test(it.n)); if ((it.s !== pass && !(pass === "R" && it.s === "")) || !(mus || inner || FREE[it.k]?.test(it.n))) continue; const id = done(it.k, it.n), sg = it.s === "L" ? -1 : 1;
    const mm = (v) => [v.p[0] * 1000 * sg, v.p[1] * 1000, v.p[2] * 1000];
    for (let round = 0; round < 3; round++) { let P = shifts.get(id + round);
      if (pass === "R") { const m = new Map(); for (const t of tris) for (const v of t) { const q = mm(v), key = q.map((c) => Math.floor(c / S)).join(), o = m.get(key) || m.set(key, [0, 0, 0, 0]).get(key); q.forEach((c, e) => (o[e] += c)); o[3]++; }
        P = [...m.values()].map((o) => { const c = [o[0] / o[3], o[1] / o[3], o[2] / o[3]]; return { c, d: mus ? mus[4] && !mus[4](c) ? [0, 0, 0] : free(c, mus[5] || 0.7, (d) => d[0] * mus[3][0] + d[1] * mus[3][1] + d[2] * mus[3][2] > 0.3, 9, "off" + mus[3], mus[2]) : inner ? push(c, 0.6) : free(c, 0.7, () => true, 6, "") }; }); shifts.set(id + round, P); }
      if (!P || P.every((x) => !x.d.some(Boolean))) break; const memo = new Map();
      for (const t of tris) for (const v of t) { const q = mm(v), key = q.map((c) => c.toFixed(2)).join(); let d = memo.get(key); if (!d) { let w = 0; d = [0, 0, 0]; for (const x of P) { const r = (x.c[0] - q[0]) ** 2 + (x.c[1] - q[1]) ** 2 + (x.c[2] - q[2]) ** 2; if (r > (mus ? 150 : 36)) continue; const g = Math.exp(-r / (mus ? 22 : 5)); w += g; x.d.forEach((c, e) => (d[e] += c * g)); } d = d.map((c) => (w ? c / w : 0)); memo.set(key, d); } v.q = [v.p[0] + (d[0] * sg) / 1000, v.p[1] + d[1] / 1000, v.p[2] + d[2] / 1000]; }
      for (const t of tris) for (const v of t) if (v.q) { v.p = v.q; delete v.q; } } } }
// ---------- the brain and its folds of dura stay within the bone ----------
{ const memo = new Map(); let n = 0; for (const { it, tris } of parts.values()) { if (it.k !== "brain" || it.x) continue; const rim = /^(Falx|Tentorium|Dura|Diaphragma)/.test(it.n) ? 0 : 0.35; for (const t of tris) for (const v of t) { if (v.p[1] < 1.557) continue; const q = v.p.map((c) => c * 1000), key = rim + q.map((c) => c.toFixed(2)).join(); let p = memo.get(key); if (!p) { p = v.p; if (bony(q) > -rim) { const d = push(q, rim); p = v.p.map((c, e) => c + d[e] / 1000); n++; } memo.set(key, p); } v.p = p; } } console.log("brain points moved", n); }
// ---------- a tube of the base model that was cut through ends in teeth and is open: its end is made even and closed ----------
{ let n = 0; for (const o of parts.values()) { if (!/^(nerves|arteries|veins)$/.test(o.it.k) || o.it.x) continue; const id = (v) => v.p.map((c) => Math.round(c * 50000)).join(), E = new Map(), at = new Map(), all = new Map();
    for (const t of o.tris) { const q = t.map(id); t.forEach((v, e) => { at.set(q[e], v.p.map((c) => c * 1000)); (all.get(q[e]) || all.set(q[e], []).get(q[e])).push(v); }); if (new Set(q).size === 3) q.forEach((a, e) => E.set(a + "|" + q[(e + 1) % 3], 1)); }
    const open = [...E.keys()].map((k) => k.split("|")).filter(([a, b]) => !E.has(b + "|" + a)), nb = new Map(); for (const [a, b] of open) { (nb.get(a) || nb.set(a, []).get(a)).push(b); (nb.get(b) || nb.set(b, []).get(b)).push(a); }
    const seen = new Set(); for (const s of nb.keys()) { if (seen.has(s)) continue; const l = [s]; seen.add(s); for (let i = 0; i < l.length; i++) for (const b of nb.get(l[i])) if (!seen.has(b)) { seen.add(b); l.push(b); } if (l.length < 3) continue;
      const P = l.map((k) => at.get(k)), m = [0, 1, 2].map((e) => P.reduce((a, p) => a + p[e], 0) / P.length), rad = P.reduce((a, p) => a + Math.hypot(...sub(p, m)), 0) / P.length; if (rad > 7) continue;
      const near = [...at.values()].filter((p) => Math.hypot(...sub(p, m)) < rad * 2 + 5), body = [0, 1, 2].map((e) => near.reduce((a, p) => a + p[e], 0) / near.length); let v = sub(m, body); if (Math.hypot(...v) < 0.05) continue; v = unit(v); // the way the tube pointed
      const h = P.map((p) => dot(sub(p, m), v)), top = Math.max(...h); if (top - Math.min(...h) > rad * 3.2) continue; l.forEach((k, i) => { const q = P[i].map((c, e) => c + v[e] * (top - h[i])); at.set(k, q); all.get(k).forEach((x) => { x.p = q.map((c) => c / 1000); }); });
      const c = [0, 1, 2].map((e) => l.reduce((a, k) => a + at.get(k)[e], 0) / l.length), r = l.reduce((a, k) => a + Math.hypot(...sub(at.get(k), c)), 0) / l.length, tip = { p: c.map((x, e) => (x + v[e] * r * 0.6) / 1000), n: v.map((x) => Math.round(x * 127)) }, set = new Set(l); n++;
      for (const [a, b] of open) if (set.has(a)) { const V = (k) => ({ p: at.get(k).map((x) => x / 1000), n: unit(sub(at.get(k), c).map((x, e) => x + v[e] * r * 0.6)).map((x) => Math.round(x * 127)) }); o.tris.push([V(b), V(a), tip]); } } }
  console.log("ends made even and closed", n); }
// ---------- no branch may hang loose: a short root ties it to its parent ----------
{ const mmv = (v) => v.p.map((c) => c * 1000), cl = (p) => p.map((c) => Math.floor(c / 1.5)).join(), ST = 0.6;
  for (const k of ["arteries", "nerves", "veins"]) for (const side of ["R", "L"]) { const C = [];
    for (const o of parts.values()) { if (o.it.k !== k || (o.it.s && o.it.s !== side)) continue; const id = new Map(), up = [], root = (a) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; }, ix = o.tris.map((t) => t.map((v) => { const q = v.p.map((c) => Math.round(c * 50000)).join(); let i = id.get(q); if (i === undefined) { i = up.push(up.length) - 1; id.set(q, i); } return i; }));
      ix.forEach((t) => { up[root(t[1])] = root(t[0]); up[root(t[2])] = root(t[0]); }); const by = new Map(); o.tris.forEach((t, i) => { const r = root(ix[i][0]); (by.get(r) || by.set(r, []).get(r)).push(t); });
      for (const T of by.values()) { const P = new Map(); for (const t of T) { const [a, b, c] = t.map(mmv), n = Math.min(10, Math.max(1, Math.ceil(Math.max(Math.hypot(...sub(a, b)), Math.hypot(...sub(b, c)), Math.hypot(...sub(c, a))) / ST))); for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const p = a.map((v, e) => (v * i + b[e] * j + c[e] * (n - i - j)) / n); P.set(p.map((v) => Math.round(v * 3)).join(), p); } } C.push({ o, P: [...P.values()], V: T.flat().map(mmv) }); } }
    const G = new Map(); C.forEach((c, i) => c.P.forEach((p) => { const q = cl(p); (G.get(q) || G.set(q, []).get(q)).push([i, p]); }));
    const near = (i, ok, far) => { let b = [far]; const R = Math.ceil(far / 1.5); for (const p of C[i].P) { const q = p.map((c) => Math.floor(c / 1.5)); for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) for (let z = -R; z <= R; z++) for (const [j, w] of G.get(q[0] + x + "," + (q[1] + y) + "," + (q[2] + z)) || []) { if (!ok(j)) continue; const d = Math.hypot(p[0] - w[0], p[1] - w[1], p[2] - w[2]); if (d < b[0]) b = [d, p, w, j]; } if (b[0] < 0.22) break; } return b; };
    const mean = (V, p, r) => { const m = [0, 0, 0]; let n = 0; for (const v of V) if (Math.hypot(...sub(v, p)) < r) { v.forEach((c, e) => (m[e] += c)); n++; } return n ? m.map((c) => c / n) : p; };
    const names = new Set(C.map((c) => c.o.it.n)), good = new Set(C.map((c, i) => (names.has(c.o.it.g) ? -1 : i)).filter((i) => i >= 0)); let more = true, guard = 0;
    while (more && guard++ < 12) { more = false; for (let i = 0; i < C.length; i++) { if (good.has(i)) continue; const { n, g } = C[i].o.it, ok = (j) => j !== i && (C[j].o.it.n === g || ALSO[n]?.includes(C[j].o.it.n) || (C[j].o.it.n === n && good.has(j))), b = near(i, ok, 3.4); if (b.length === 1) continue; good.add(i); more = true; if (b[0] < 0.22) continue;
        const a = mean(C[i].V, b[1], 1.6), z = mean(C[b[3]].V, b[2], 2.6), rr = C[i].V.filter((v) => Math.hypot(...sub(v, b[1])) < 1.6).map((v) => Math.hypot(...sub(v, a))), r = Math.max(0.2, Math.min(1, rr.length ? rr.reduce((s, v) => s + v, 0) / rr.length : 0.3)) * 0.92;
        const U = unit(sub(z, a)), tr = tube([a.map((v, e) => v - U[e] * 0.4), a.map((v, e) => (v + z[e]) / 2), z], r, false, null, 7, null, true); for (const t of tr) C[i].o.tris.push(t.map((v) => ({ p: v.p.map((c) => c / 1000), n: v.n.map((c) => Math.round(c * 127)) }))); if (side === "R") console.log("tied", n, "→", C[b[3]].o.it.n, b[0].toFixed(1), b[1].map((v) => v.toFixed(0)).join()); } }
    if (side === "R") C.forEach((c, i) => { if (!good.has(i)) console.log("LOOSE", k, c.o.it.n, "<" + c.o.it.g + ">", c.V[0].map((v) => v.toFixed(0)).join(), "size", c.V.length / 3); }); } }
// ---------- write ----------
const items = [], layers = { ...meta.layers };
for (const k of Object.keys(meta.layers)) {
  if (!edited.has(k)) { items.push(...meta.items.filter((i) => i.k === k)); fs.copyFileSync(BASE + k + ".bin", OUT + k + ".bin"); continue; }
  const pos = [], nor = [], idx = [], lit = []; // lit: how much light reaches the point (bones only)
  for (const { it, tris } of [...parts.values()].filter((p) => p.it.k === k)) { const i0 = idx.length, mn = [9, 9, 9], mx = [-9, -9, -9], map = new Map();
    for (const t of tris) for (const v of t) { const q = v.p.map(q16), key = q.join() + "," + v.n.join(); let r = map.get(key); if (r === undefined) { r = pos.length / 3; map.set(key, r); pos.push(...q); nor.push(...v.n); lit.push(v.s ?? 255); } v.p.forEach((c, e) => { mn[e] = Math.min(mn[e], c); mx[e] = Math.max(mx[e], c); }); idx.push(r); }
    items.push({ ...it, i: i0, c: idx.length - i0, b: [...mn, ...mx].map((v) => +v.toFixed(4)) }); }
  const nv = pos.length / 3, ni = idx.length, sh = k === "bones", W = new Uint8Array(nv * (sh ? 10 : 9) + ni * 3); if (sh) W.set(lit, nv * 9 + ni * 3); let o = 0;
  for (let a = 0; a < 3; a++) { let p = 0; for (let v = 0; v < nv; v++) { const d = ((pos[v * 3 + a] - p) << 16) >> 16, z = ((d << 1) ^ (d >> 31)) & 65535; p = pos[v * 3 + a]; W[o + v] = z & 255; W[o + nv + v] = z >> 8; } o += nv * 2; }
  for (let a = 0; a < 3; a++) { let p = 0; for (let v = 0; v < nv; v++) { const c = nor[v * 3 + a]; W[o + v] = (c - p) & 255; p = c; } o += nv; }
  let p = 0; for (let q = 0; q < ni; q++) { const d = idx[q] - p, z = d >= 0 ? d * 2 : -d * 2 - 1; p = idx[q]; W[o + q] = z & 255; W[o + ni + q] = (z >> 8) & 255; W[o + 2 * ni + q] = (z >> 16) & 255; }
  const z = zlib.gzipSync(W, { level: 9 }); fs.writeFileSync(OUT + k + ".bin", z); layers[k] = sh ? { nv, ni, sh: 1 } : { nv, ni }; console.log(k, Math.round(ni / 3), "tris", Math.round(z.length / 1024), "KB");
}
fs.copyFileSync(BASE + "cap.bin", OUT + "cap.bin"); const SK = JSON.parse(fs.readFileSync(BASE + "inside.json")); fs.writeFileSync(OUT + "meta.json", JSON.stringify({ ...meta, layers, items, pits, cap: { lo: SK.LO, step: SK.H * 2, n: SK.N.map((n) => (n + 1) >> 1) } })); console.log("added", list.length, "structures; items", meta.items.length, "→", items.length);
