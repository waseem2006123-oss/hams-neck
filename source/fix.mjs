import v8 from "v8";
// node fix.mjs → takes the packed model in base/, names each nerve branch properly, adds extra.mjs, writes site/data
import fs from "fs"; import zlib from "zlib";
import { meta, layer, comps, packed } from "./read.mjs"; import { list as first, FREE, INNER, OFF, ALSO, RELAY, CUT, TUCK } from "./extra.mjs"; import { list as beyond, ALSO2, OFF2, FREE2 } from "./beyond.mjs"; import { list as neckBook } from "./neck.mjs"; const list = [...first, ...neckBook, ...beyond]; Object.assign(ALSO, ALSO2); OFF.push(...OFF2); import { out as free } from "./bone.mjs"; import { cut, stamp } from "./carve.mjs"; import { push, g as bony } from "./inside.mjs"; import { INBOOK, use, make, sub, dot, cross, unit, tube, clip, thin, COL } from "./shapes.mjs"; import { WARP } from "./behind.mjs"; import { wisdom } from "./wisdom.mjs";
const BASE = "./base/", OUT = "../site/data/";
const { lo, span } = meta, q16 = (v, a) => Math.max(0, Math.min(65535, Math.round(((v - lo[a]) / span) * 65535)));

// Pieces of one model item that are really several named structures. (piece index on the right side, centre in mm) → [name, group] | null = drop
const F7 = "Facial nerve (VII)", IA = "Inferior alveolar nerve", same = 0;
const SPLIT = {
  "nerves|Trigeminal nerve (V)": () => null, "nerves|Ophthalmic nerve": () => null, "nerves|Maxillary nerve": () => null, "nerves|Motor root of trigeminal nerve": () => null, "nerves|Sensory root of trigeminal nerve": () => null,
  "nerves|Inferior alveolar nerve": (c, p) => (c === 1 || (c > 1 && p[0] > -19.2) ? ["Incisive nerve", IA] : c > 1 ? ["Inferior dental branches", IA] : same),
  "nerves|Facial nerve (VII)": (c, p) => ({ 0: p[1] < 1555.8 && p[2] > 66.6 ? null : p[2] > 72 ? ["Zygomatic branches of facial nerve", F7] : p[0] > -42.4 && p[0] < -16.2 && p[1] > 1577 ? null : same, 1: ["Temporal branch of facial nerve", F7], 2: ["Buccal branches of facial nerve", F7], 3: ["Cervical branch of facial nerve", F7], 4: ["Temporal branch of facial nerve", F7], 5: null, 6: ["Zygomatic branches of facial nerve", F7], 7: null, 8: ["Buccal branches of facial nerve", F7], 9: null, 10: null })[c],
  "nerves|Vagus nerve (X)": (c) => (c === 1 ? ["Pharyngeal branch of vagus nerve", "Vagus nerve (X)"] : c === 5 ? ["Cardiac branch of vagus nerve", "Vagus nerve (X)"] : same),
  "nerves|Glossopharyngeal nerve (IX)": (c, p) => (p[0] > -31.8 && p[1] > 1564.4 ? null : c === 1 ? ["Lingual branch of glossopharyngeal nerve", "Glossopharyngeal nerve (IX)"] : c === 0 && p[1] < 1514 ? ["Carotid sinus branch of glossopharyngeal nerve", "Glossopharyngeal nerve (IX)"] : same),
  "nerves|Accessory nerve (XI)": (c, p) => (p[0] > -15.9 && p[1] > 1540 && p[2] > 20 ? [p[1] > 1565.3 ? "Cranial root of accessory nerve" : "Spinal root of accessory nerve", "Accessory nerve (XI)"] : ["Accessory nerve (XI)", "Cranial nerves"]),
  "nerves|Oculomotor nerve (III)": (c, p) => (c === 1 || c === 3 ? ["Inferior division of oculomotor nerve", "Oculomotor nerve (III)"] : (c === 0 || c === 4) && p[2] > 88.6 ? ["Superior division of oculomotor nerve", "Oculomotor nerve (III)"] : same),
  // the cervical part of the open model's sympathetic trunk lies in front of the vertebral bodies: it is drawn anew behind the carotid sheath
  "nerves|Sympathetic trunk": (c, p) => (p[1] > 1421 ? null : same), "nerves|Ganglia of sympathetic trunk": (c, p) => (p[1] > 1421 ? null : same),
  // the open model has these two names the wrong way round
  "lymph|Submandibular nodes": () => ["Submental nodes", "Lymph nodes of neck"], "lymph|Submental nodes": (c, p) => (p[2] < 120 ? ["Submandibular nodes", "Lymph nodes of neck"] : same), "nerves|Chorda tympani": () => null, "nerves|Choroid plexus": () => ["Choroid plexus", "Brain", "brain"],
  "nerves|Hypoglossal nerve (XII)": (c, p) => (c === 0 && (p[1] > 1524.9 && p[2] > 47 && p[2] < 84.6 || p[2] > 40.4 && p[0] < -17.6 && p[1] > 1540) || c === 1 && p[2] < 85 ? null : same),
  "nerves|Vestibulocochlear nerve (VIII)": (c, p) => (p[0] < -15.4 ? null : same), "nerves|Cochlear nerve": () => null, "nerves|Vestibular nerve": () => null, "nerves|Meningeal branch of maxillary nerve": () => null,
  "arteries|Maxillary artery": () => null, "arteries|Ascending pharyngeal artery": () => null, "arteries|Infra-orbital artery": () => null,
  "arteries|Posterior superior alveolar artery": () => null, "arteries|Artery of pterygoid canal": () => null, "arteries|Middle meningeal artery": () => null, "arteries|Accessory branch of middle meningeal artery": () => null, "arteries|Mental branch of inferior alveolar artery": () => null, 
  "arteries|Descending palatine artery": (c, p) => (p[1] > 1566 ? null : same), "arteries|Posterior septal branches of sphenopalatine artery": (c, p) => (p[0] < -4.5 ? null : ["Posterior septal branches of sphenopalatine artery", "Sphenopalatine artery"]), "arteries|Posterior lateral nasal branches of sphenopalatine artery": () => ["Posterior lateral nasal branches of sphenopalatine artery", "Sphenopalatine artery"],
  "arteries|Anterior communicating artery": () => null, "veins|Common facial vein": () => null, "veins|Straight sinus": () => null, "veins|Occipital sinus": () => null,
  "arteries|Angular artery": (c) => (c > 1 ? null : same),
  "veins|Posterior auricular vein": (c, p) => (p[1] < 1568 ? null : same),
  "veins|Maxillary veins": (c, p) => (p[2] > 91 ? ["Deep facial vein", "Facial vein"] : same),
};
// the open model has the two ends of these muscles the wrong way round: origin and insertion change places
for (const m of ["Descending part of trapezius muscle", "Anterior belly of digastric muscle", "Longus capitis muscle", "Obliquus inferior capitis muscle", "Obliquus superior capitis muscle", "Procerus muscle", "Rectus anterior capitis muscle", "Rectus lateralis capitis muscle", "Rectus posterior major capitis muscle", "Rectus posterior minor capitis muscle", "Scalenus anterior muscle", "Scalenus medius muscle", "Scalenus posterior muscle", "Thyrohyoid muscle"]) for (const [a, b, c] of [["origin", "insertion", "#3f7fd6"], ["insertion", "origin", "#d64545"]]) SPLIT[`attach|${m} (${a})`] = () => [`${m} (${b})`, `${m} (attachments)`, "", c];
const GROUP = { "External jugular vein": "Subclavian vein", "Vertebral vein": "Brachiocephalic vein", "Vertebral artery": "Subclavian artery", "Anterior division of mandibular nerve": "Mandibular nerve", "Posterior division of mandibular nerve": "Mandibular nerve" };

// The model has the palatine tonsil lateral to the pterygoids; the book (p. 129) puts it between palatoglossus and palatopharyngeus
const MOVE = { "organs|Palatine tonsil": [0.0115, -0.0165, -0.005], "lymph|Retropharyngeal nodes": [0, 0, -0.0062] }; // the nodes stood inside the wall of the pharynx: they lie behind it
const parts = new Map(); // key → { item, tris: [[p,n]x3] }
const put = (it, tri) => { const k = [it.k, it.n, it.s, it.g].join("|"); if (!parts.has(k)) parts.set(k, { it, tris: [] }); parts.get(k).tris.push(tri); };
const edited = new Set(["teeth", "joints", ...list.map((x) => x.k), ...Object.keys(SPLIT).map((x) => x.split("|")[0])]);
// the two sides of the open model spell some names differently
const SAME = (n) => n.replace("Ascending part of trapezius", "Descending part of trapezius").replace("(M2-segment)", "(M2)").replace("(M3 segment)", "(M3-segment)"); for (const it of meta.items) { it.n = SAME(it.n); it.g = SAME(it.g || ""); const x = it.b[0] + it.b[3]; if (it.s && Math.abs(x) > 0.0006) it.s = x > 0 ? "L" : "R"; }
for (const k of edited) { if (!meta.layers[k]) continue;
  const L = layer(k), W = zlib.gunzipSync(fs.readFileSync(BASE + k + ".bin")), nv = meta.layers[k].nv, nor = new Int8Array(nv * 3); let o = nv * 6;
  for (let a = 0; a < 3; a++) { let p = 0; for (let v = 0; v < nv; v++) { p = (p + W[o + v]) & 255; nor[v * 3 + a] = (p << 24) >> 24; } o += nv; }
  const vert = (i) => ({ p: [L.pos[i * 3], L.pos[i * 3 + 1], L.pos[i * 3 + 2]], n: [nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]] });
  for (const it of meta.items.filter((x) => x.k === k)) {
    const rule = SPLIT[k + "|" + it.n]; if (GROUP[it.n]) it.g = GROUP[it.n];
    const mir = rule && k === "nerves" && it.s === "R"; if (rule && k === "nerves" && it.s === "L") continue; // the left nerve is the right one mirrored, so both sides carry the same names
    let of = null;
    if (rule) { const right = it.s === "L" ? meta.items.find((x) => x.k === k && x.n === it.n && x.s === "R") || it : it, cen = (c) => c.p.reduce((s, p) => s.map((v, e) => v + p[e] / c.p.length), [0, 0, 0]);
      const R = comps(k, right, L).map(cen), C = comps(k, it, L), sg = it.s === "L" ? -1 : 1; of = new Map();
      C.forEach((c) => { const m = cen(c); m[0] *= sg; let b = 0, bd = 9; R.forEach((r, i) => { const d = Math.hypot(r[0] - m[0], r[1] - m[1], r[2] - m[2]); if (d < bd) { bd = d; b = i; } }); c.tris.forEach((t) => of.set(t, b)); }); }
    for (let q = 0; q < it.c; q += 3) { const t = [0, 1, 2].map((e) => vert(L.idx[it.i + q + e])); let to = it;
      if (rule) { const c = [0, 1, 2].map((e) => ((t[0].p[e] + t[1].p[e] + t[2].p[e]) / 3) * 1000); c[0] = it.s === "L" ? -c[0] : c[0]; const r = rule(of.get(q / 3), c); if (r === null) continue; if (r) to = { ...it, n: r[0], g: r[1], k: r[2] || it.k, col: r[3] || it.col, la: "" }; }
      const mv = MOVE[k + "|" + it.n]; put(to, mv ? t.map((v) => ({ p: [v.p[0] + (it.s === "L" ? -mv[0] : mv[0]), v.p[1] + mv[1], v.p[2] + mv[2]], n: v.n })) : t); if (mir) put({ ...to, s: "L" }, [t[0], t[2], t[1]].map((v) => ({ p: [-v.p[0], v.p[1], v.p[2]], n: [-v.n[0], v.n[1], v.n[2]] }))); }
  }
}
for (const o of [...parts.values()]) if (o.it.k === "attach" && o.it.s && ![...parts.values()].some((q) => q.it.k === "attach" && q.it.n === o.it.n && q.it.s && q.it.s !== o.it.s)) for (const t of o.tris) put({ ...o.it, s: o.it.s === "R" ? "L" : "R" }, [t[0], t[2], t[1]].map((v) => ({ p: [-v.p[0], v.p[1], v.p[2]], n: [-v.n[0], v.n[1], v.n[2]] })));
// ---------- the open model was taken off at y = 1385 mm with whole triangles: its lower end is cut straight ----------
{ const low = 1385.6; let n = 0; for (const o of parts.values()) if (/^(muscles|organs|nerves|arteries|veins|fascia)$/.test(o.it.k) && o.tris.some((t) => t.some((v) => v.p[1] * 1000 < low - 0.4))) { n++; o.tris = clip(o.tris.map((t) => t.map((v) => ({ p: v.p.map((c) => c * 1000), n: unit(v.n) }))), (p) => p[1] - low).map((t) => t.map((v) => ({ p: v.p.map((c) => c / 1000), n: v.n.map((c) => Math.round(c * 127)) }))); } console.log("lower ends cut straight", n); }
// ---------- parts of the open model that lie outside the book (pack2.mjs) ----------
for (const m of v8.deserialize(zlib.gunzipSync(fs.readFileSync(BASE + "more.bin")))) { const it = { n: m.n, la: "", g: m.g, s: m.s, k: m.k, col: m.col, ...(INBOOK.has(m.n) ? {} : { z: 1 }) }, v = (i) => ({ p: [m.P[i * 3], m.P[i * 3 + 1], m.P[i * 3 + 2]], n: [m.N[i * 3], m.N[i * 3 + 1], m.N[i * 3 + 2]] }); for (let q = 0; q < m.I.length; q += 3) put(it, [v(m.I[q]), v(m.I[q + 1]), v(m.I[q + 2])]); }
// ---------- new shapes ----------
use(parts);
export const report = [];
// ---------- stretches of the base model that are redrawn ----------
{ const drop = { "nerves|Facial nerve (VII)": (x, y, z) => y > 1569 && y < 1588 && x > -50 && z < 66 && z > 34, "arteries|Internal carotid artery": (x, y, z) => y > 1511, "veins|Internal jugular vein": (x, y) => y > 1443 && y < 1561, "veins|Superior thyroid vein": () => true, "veins|Transverse sinus": () => true, "veins|Sigmoid sinus": () => true, "veins|Superior sagittal sinus": () => true, "veins|Superior petrosal sinus": () => true, "veins|Inferior petrosal sinus": () => true, "nerves|Roots of brachial plexus": (x, y, z) => x < -24 && y > 1489 && z > 44.4 };
  for (const o of parts.values()) { const d = drop[o.it.k + "|" + o.it.n]; if (d && !o.it.x) o.tris = o.tris.filter((t) => { const c = [0, 1, 2].map((e) => (t[0].p[e] + t[1].p[e] + t[2].p[e]) * 1000 / 3); return !d(-Math.abs(c[0]), c[1], c[2]); }); } }
for (const [key, from, to, R] of RELAY) for (const o of parts.values()) { if (o.it.k + "|" + o.it.n !== key || o.it.x) continue; const sg = o.it.s === "L" ? -1 : 1, seen = new Set(); let n = 0;
  for (const t of o.tris) for (const v of t) { if (seen.has(v)) continue; seen.add(v); const q = [v.p[0] * 1000 * sg, v.p[1] * 1000, v.p[2] * 1000]; let b = R, d = null;
    for (let i = 0; i < from.length - 1; i++) { const u = sub(from[i + 1], from[i]), w = Math.max(0, Math.min(1, dot(sub(q, from[i]), u) / dot(u, u))), m = Math.hypot(...sub(q, from[i].map((c, e) => c + u[e] * w))); if (m < b) { b = m; d = [0, 1, 2].map((e) => (to[i][e] - from[i][e]) * (1 - w) + (to[i + 1][e] - from[i + 1][e]) * w); } }
    if (d) { n++; v.p = [v.p[0] + (d[0] * sg) / 1000, v.p[1] + d[1] / 1000, v.p[2] + d[2] / 1000]; } } if (!n) throw new Error("nothing to lay: " + key); }
// parts of one base item that get a name of their own, cut clean where f = 0
for (const [key, name, group, f] of CUT) for (const o of [...parts.values()]) { if (o.it.k + "|" + o.it.n !== key || o.it.x) continue; const T = o.tris.map((t) => t.map((v) => ({ p: v.p.map((c) => c * 1000), n: unit(v.n) }))), back = (v) => ({ p: v.p.map((c) => c / 1000), n: v.n.map((c) => Math.round(c * 127)) });
  for (const s of o.it.s ? [o.it.s] : ["R", "L"]) { const m = s === "L" ? -1 : 1; clip(T, (p) => Math.min(-p[0] * m, f([p[0] * m, p[1], p[2]]))).forEach((t) => put({ ...o.it, n: name, g: group, s, la: "", k: key.split("|")[0], x: 1 }, t.map(back))); }
  o.tris = clip(T, (p) => -f([o.it.s ? (o.it.s === "L" ? -p[0] : p[0]) : -Math.abs(p[0]), p[1], p[2]])).map((t) => t.map(back)); }
for (const [key, f] of TUCK) for (const o of parts.values()) if (o.it.k + "|" + o.it.n === key && !o.it.x) { const m = o.it.s === "L" ? -1 : 1, seen = new Set(); for (const t of o.tris) for (const v of t) if (!seen.has(v)) { seen.add(v); const p = f([v.p[0] * 1000 * m, v.p[1] * 1000, v.p[2] * 1000]); if (p) v.p = [(p[0] * m) / 1000, p[1] / 1000, p[2] / 1000]; } }
// ---------- the pharynx and the muscles behind it are drawn apart (behind.mjs) ----------
const warp = (k, n) => WARP.find((r) => r[0] === k && r[1].test(n))?.[2];
{ let n = 0; for (const o of parts.values()) { const f = warp(o.it.k, o.it.n); if (!f || o.it.x) continue; const seen = new Set(); for (const t of o.tris) for (const v of t) if (!seen.has(v)) { seen.add(v); const d = f(v.p.map((c) => c * 1000)); if (d) { v.p = [v.p[0], v.p[1], v.p[2] + d / 1000]; n++; } } } console.log("points moved behind the pharynx", n); }
// real parts (pack3.mjs) stand in for the drawn ones; of two nerves the drawn end on the scalp stays, where the real one stops
const REAL = v8.deserialize(zlib.gunzipSync(fs.readFileSync(BASE + "real.bin"))), taken = new Set(REAL.map((r) => r.n)), KEEP = { "Supraorbital nerve": 1631, "Supratrochlear nerve": 1623 };
for (const m of REAL) for (const s of m.mid ? [""] : ["R", "L"]) { const w = s === "L" ? -1 : 1, it = { n: m.n, la: "", g: m.g, s, k: m.k, col: m.col }, v = (i) => ({ p: [(m.P[i * 3] * w) / 1000, m.P[i * 3 + 1] / 1000, m.P[i * 3 + 2] / 1000], n: [m.N[i * 3] * w, m.N[i * 3 + 1], m.N[i * 3 + 2]] }); for (let q = 0; q < m.I.length; q += 3) put(it, w > 0 ? [v(m.I[q]), v(m.I[q + 1]), v(m.I[q + 2])] : [v(m.I[q]), v(m.I[q + 2]), v(m.I[q + 1])]); }
for (const x of list) { if (taken.has(x.n) && !KEEP[x.n]) continue;
  if (x.copy) { for (const s of ["R", "L"]) { const it = { n: x.n, la: "", g: x.g, s, k: x.k, col: x.col || COL[x.k], x: 1, ...(x.z && !INBOOK.has(x.n) ? { z: 1 } : {}) }, m = s === "L" ? -1 : 1; let c = 0; for (const p of [...parts.values()]) if (p.it.s === s && x.copy.includes(p.it.k + "|" + p.it.n)) for (const t of p.tris) { c++; put(it, t.map((v) => ({ p: [v.p[0] + (x.d[0] * m) / 1000, v.p[1] + x.d[1] / 1000, v.p[2] + x.d[2] / 1000], n: v.n }))); } if (!c) throw new Error("nothing to copy for " + x.n); } continue; }
  const THIN = x.z && { spaces: 0.2, fascia: 0.12 }[x.k]; let tris = THIN ? thin(make(x), THIN) : make(x); if (KEEP[x.n]) tris = tris.filter((t) => t.every((v) => v.p[1] > KEEP[x.n])); let left = x.lr ? make(x, x.lr) : tris; const wf = x.z ? null : warp(x.k, x.n); if (wf) [tris, left] = [tris, left].map((T) => { const memo = new Map(); return T.map((t) => t.map((v) => memo.get(v) || memo.set(v, { p: [v.p[0], v.p[1], v.p[2] + wf(v.p)], n: v.n }).get(v))); }); // lr: how thick the left one is
  for (const s of x.mid ? [""] : ["R", "L"]) { const it = { n: x.n, la: "", g: s === "L" ? x.g.replace("Right common", "Left common") : x.g, s, k: x.k, col: x.col || COL[x.k], x: 1, ...(x.z && !INBOOK.has(x.n) ? { z: 1 } : {}) }, m = s === "L" ? -1 : 1;
    (m < 0 ? left : tris).forEach((t) => put(it, (m < 0 ? [t[0], t[2], t[1]] : t).map((v) => ({ p: [(v.p[0] * m) / 1000, v.p[1] / 1000, v.p[2] / 1000], n: [v.n[0] * m, v.n[1], v.n[2]].map((a) => Math.round(a * 127)) })))); }
}
// ---------- holes and grooves ----------
const CARVED = "./base/carved.bin", kept = fs.existsSync(CARVED) ? v8.deserialize(fs.readFileSync(CARVED)) : {}; let anew = 0; const pits = [], INSIDE = v8.deserialize(fs.readFileSync(BASE + "inner.bin")); for (const o of parts.values()) if (o.it.k === "bones" && !o.it.x) { const id = o.it.n + "|" + o.it.s; if (INSIDE[id]) { o.tris = INSIDE[id].tris; pits.push(...INSIDE[id].pits); continue; } const sig = stamp(o.it.n) + o.tris.length, k = kept[id]; if (k && k.sig === sig) { o.tris = k.tris; pits.push(...k.pits); } else { const p = []; o.tris = cut(o.tris, o.it.n, o.it.s, p); pits.push(...p); kept[id] = { sig, tris: o.tris, pits: p }; anew = 1; } }
if (anew) fs.writeFileSync(CARVED, v8.serialize(kept)); console.log("cut", pits.length);
wisdom(parts, put);
// ---------- lines lying in a bone move out of it ----------
{ const shifts = new Map(), S = 1.5, done = (k, n) => k + "|" + n;
  for (const pass of ["R", "L"]) for (const { it, tris } of parts.values()) { const inner = INNER[it.k]?.test(it.n); const mus = OFF.find((r) => r[0] === it.k && r[1].test(it.n)); if ((it.s !== pass && !(pass === "R" && it.s === "")) || !(mus || inner || FREE[it.k]?.test(it.n) || FREE2[it.k]?.test(it.n))) continue; const id = done(it.k, it.n), sg = it.s === "L" ? -1 : 1;
    const mm = (v) => [v.p[0] * 1000 * sg, v.p[1] * 1000, v.p[2] * 1000];
    for (let round = 0; round < 3; round++) { let P = shifts.get(id + round);
      if (pass === "R") { const m = new Map(); for (const t of tris) for (const v of t) { const q = mm(v), key = q.map((c) => Math.floor(c / S)).join(), o = m.get(key) || m.set(key, [0, 0, 0, 0]).get(key); q.forEach((c, e) => (o[e] += c)); o[3]++; }
        P = [...m.values()].map((o) => { const c = [o[0] / o[3], o[1] / o[3], o[2] / o[3]]; return { c, d: mus ? mus[4] && !mus[4](c) ? [0, 0, 0] : free(c, mus[5] || 0.7, (d) => d[0] * mus[3][0] + d[1] * mus[3][1] + d[2] * mus[3][2] > 0.3, 9, "off" + mus[3], mus[2]) : inner ? push(c, 0.6) : free(c, 0.7, () => true, 6, "") }; }); shifts.set(id + round, P); }
      if (!P || P.every((x) => !x.d.some(Boolean))) break; const memo = new Map();
      for (const t of tris) for (const v of t) { const q = mm(v), key = q.map((c) => c.toFixed(2)).join(); let d = memo.get(key); if (!d) { let w = 0; d = [0, 0, 0]; for (const x of P) { const r = (x.c[0] - q[0]) ** 2 + (x.c[1] - q[1]) ** 2 + (x.c[2] - q[2]) ** 2; if (r > (mus ? 150 : 36)) continue; const g = Math.exp(-r / (mus ? 22 : 5)); w += g; x.d.forEach((c, e) => (d[e] += c * g)); } d = d.map((c) => (w ? c / w : 0)); memo.set(key, d); } v.q = [v.p[0] + (d[0] * sg) / 1000, v.p[1] + d[1] / 1000, v.p[2] + d[2] / 1000]; }
      for (const t of tris) for (const v of t) if (v.q) { v.p = v.q; delete v.q; } } } }
// ---------- the brain and its folds of dura stay within the bone ----------
{ const memo = new Map(); let n = 0; for (const { it, tris } of parts.values()) { if (it.k !== "brain" || it.x) continue; const rim = /^(Falx|Tentorium|Dura|Diaphragma)/.test(it.n) ? 0 : 0.35; for (const t of tris) for (const v of t) { if (v.p[1] < 1.557) continue; const q = v.p.map((c) => c * 1000), key = rim + q.map((c) => c.toFixed(2)).join(); let p = memo.get(key); if (!p) { p = v.p; if (bony(q) > -rim) { const d = push(q, rim); p = v.p.map((c, e) => c + d[e] / 1000); n++; } memo.set(key, p); } v.p = p; } } console.log("brain points moved", n); }
// ---------- no branch may hang loose: a short root ties it to its parent ----------
{ const thick = (V, p) => { const sq = (a) => Math.hypot(...a), l = V.filter((v) => sq(sub(v, p)) < 3.2); if (l.length < 8) return 0; const m = [0, 1, 2].map((e) => l.reduce((s, v) => s + v[e], 0) / l.length); let a = [1, 0.3, 0.2]; for (let n = 0; n < 24; n++) { const s = [0, 0, 0]; for (const v of l) { const d = sub(v, m), h = d[0] * a[0] + d[1] * a[1] + d[2] * a[2]; d.forEach((c, e) => (s[e] += c * h)); } a = unit(s); } const r = l.map((v) => { const d = sub(v, m), h = d[0] * a[0] + d[1] * a[1] + d[2] * a[2]; return sq(d.map((c, e) => c - a[e] * h)); }).sort((x, y) => x - y); return r[r.length >> 1]; };
  const mmv = (v) => v.p.map((c) => c * 1000), cl = (p) => p.map((c) => Math.floor(c / 1.5)).join(), ST = 0.6;
  for (const k of ["arteries", "nerves", "veins"]) for (const side of ["R", "L"]) { const C = [];
    for (const o of parts.values()) { if (o.it.k !== k || (o.it.s && o.it.s !== side)) continue; const id = new Map(), up = [], root = (a) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; }, ix = o.tris.map((t) => t.map((v) => { const q = v.p.map((c) => Math.round(c * 50000)).join(); let i = id.get(q); if (i === undefined) { i = up.push(up.length) - 1; id.set(q, i); } return i; }));
      ix.forEach((t) => { up[root(t[1])] = root(t[0]); up[root(t[2])] = root(t[0]); }); const by = new Map(); o.tris.forEach((t, i) => { const r = root(ix[i][0]); (by.get(r) || by.set(r, []).get(r)).push(t); });
      for (const T of by.values()) { const P = new Map(); for (const t of T) { const [a, b, c] = t.map(mmv), n = Math.min(10, Math.max(1, Math.ceil(Math.max(Math.hypot(...sub(a, b)), Math.hypot(...sub(b, c)), Math.hypot(...sub(c, a))) / ST))); for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const p = a.map((v, e) => (v * i + b[e] * j + c[e] * (n - i - j)) / n); P.set(p.map((v) => Math.round(v * 3)).join(), p); } } C.push({ o, P: [...P.values()], V: T.flat().map(mmv) }); } }
    const G = new Map(); C.forEach((c, i) => c.P.forEach((p) => { const q = cl(p); (G.get(q) || G.set(q, []).get(q)).push([i, p]); }));
    const near = (i, ok, far) => { let b = [far]; const R = Math.ceil(far / 1.5); for (const p of C[i].P) { const q = p.map((c) => Math.floor(c / 1.5)); for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) for (let z = -R; z <= R; z++) for (const [j, w] of G.get(q[0] + x + "," + (q[1] + y) + "," + (q[2] + z)) || []) { if (!ok(j)) continue; const d = Math.hypot(p[0] - w[0], p[1] - w[1], p[2] - w[2]); if (d < b[0]) b = [d, p, w, j]; } if (b[0] < 0.22) break; } return b; };
    const mean = (V, p, r) => { const m = [0, 0, 0]; let n = 0; for (const v of V) if (Math.hypot(...sub(v, p)) < r) { v.forEach((c, e) => (m[e] += c)); n++; } return n ? m.map((c) => c / n) : p; };
    const names = new Set(C.map((c) => c.o.it.n)), good = new Set(C.map((c, i) => (names.has(c.o.it.g) ? -1 : i)).filter((i) => i >= 0)); let more = true, guard = 0;
    while (more && guard++ < 12) { more = false; for (let i = 0; i < C.length; i++) { if (good.has(i)) continue; const { n, g } = C[i].o.it, ok = (j) => j !== i && (C[j].o.it.n === g || ALSO[n]?.includes(C[j].o.it.n) || (C[j].o.it.n === n && good.has(j))), b = near(i, ok, 3.4); if (b.length === 1) continue; good.add(i); more = true; if (b[0] < 0.22) continue;
        const a = mean(C[i].V, b[1], 1.6), z = mean(C[b[3]].V, b[2], 2.6), rr = C[i].V.filter((v) => Math.hypot(...sub(v, b[1])) < 1.6).map((v) => Math.hypot(...sub(v, a))), r = Math.max(0.1, Math.min(1, thick(C[i].V, b[1]) || (rr.length ? Math.min(...rr) : 0.25))) * 0.97;
        const U = unit(sub(z, a)), tr = tube([a.map((v, e) => v - U[e] * 0.4), a.map((v, e) => (v + z[e]) / 2), z], r, false, null, 7); for (const t of tr) C[i].o.tris.push(t.map((v) => ({ p: v.p.map((c) => c / 1000), n: v.n.map((c) => Math.round(c * 127)) }))); if (side === "R") console.log("tied", n, "→", C[b[3]].o.it.n, b[0].toFixed(1), b[1].map((v) => v.toFixed(0)).join()); } }
    if (side === "R") C.forEach((c, i) => { if (!good.has(i)) console.log("LOOSE", k, c.o.it.n, "<" + c.o.it.g + ">", c.V[0].map((v) => v.toFixed(0)).join(), "size", c.V.length / 3); }); } }
// ---------- write ----------
const items = [], layers = { ...meta.layers };
for (const k of [...new Set([...Object.keys(meta.layers), ...edited])]) {
  if (!edited.has(k)) { items.push(...meta.items.filter((i) => i.k === k)); fs.copyFileSync(BASE + k + ".bin", OUT + k + ".bin"); continue; }
  const { items: its, layer: l, bin } = packed([...parts.values()].filter((p) => p.it.k === k), meta, k === "bones"); items.push(...its); fs.writeFileSync(OUT + k + ".bin", bin); layers[k] = l; console.log(k, Math.round(l.ni / 3), "tris", Math.round(bin.length / 1024), "KB");
}
fs.copyFileSync(BASE + "cap.bin", OUT + "cap.bin"); const SK = JSON.parse(fs.readFileSync(BASE + "inside.json")); fs.writeFileSync(OUT + "meta.json", JSON.stringify({ ...meta, layers, items, pits, cap: { lo: SK.LO, step: SK.H * 2, n: SK.N.map((n) => (n + 1) >> 1) } })); console.log("added", list.length, "structures; items", meta.items.length, "→", items.length);
