// Real holes and grooves cut into the outside of the bones, where the open model is smooth (the inside of the skull is inner.mjs). Right side, millimetres; mirrored for the left.
import fs from "fs"; import { hits } from "./rays.mjs";
const M = JSON.parse(fs.readFileSync(new URL("./marks.json", import.meta.url))), at = (n) => M.find((m) => m.n === n);
const mk = (n) => at(n).p[0].map((v, e) => (e ? v : -Math.abs(v)) * 1000), ln = (n) => { const m = at(n); return [m.p, ...(m.q || [])].map((l) => l.map((p) => p.map((v, e) => (e ? v : -Math.abs(v)) * 1000))); };
const MX = "Maxilla", TE = "Temporal bone", SP = "Sphenoid bone", OC = "Occipital bone", PL = "Palatine bone", MA = "Mandible";
export const CUTS = [], VERSION = 3;
const groove = (b, p, r, depth, o = {}) => CUTS.push({ b, p, r, depth, ...o }), pit = (b, p, r, depth, dir, o = {}) => CUTS.push({ b, p: [p], r, depth, dir, pit: 1, ...o });
// infraorbital groove: from the inferior orbital fissure forward, then it goes under the floor as the canal and opens on the face
groove(MX, [[-28.6, 1573.5, 97.5], [-28.6, 1575, 101], [-28.4, 1575.2, 106], [-28.2, 1574.3, 111]], 2.1, 2.3);
pit(MX, [-28.2, 1572.9, 111.6], 1.75, 7, [0.05, -0.3, 0.95], { reach: 3 });
pit(MX, [-27,1566.3,124.8], 1.7, 5, [-0.05, 0.45, -0.89], { reach: 3.5 });
for (const [n, r, d, dir] of [["Zygomaticofacial foramen", 0.75, 2.5], ["Zygomaticotemporal foramen", 0.75, 2], ["Mastoid foramen", 0.9, 4], ["Parietal foramen", 0.7, 3], ["Posterior superior alveolar foramen", 0.75, 3], ["Greater palatine foramen", 1.6, 5, [0, 1, -0.35]], ["Lesser palatine foramen", 0.8, 3, [0, 1, 0]], ["Stylomastoid foramen", 1.1, 5, [0.1, 1, 0]], ["Incisive fossa", 1.8, 5, [0, 1, -0.2]], ["Opening of pterygoid canal", 1, 5, [0.1, 0, -1]], ["Anterior ethmoidal foramen", 0.7, 2], ["Posterior ethmoidal foramen", 0.65, 2], ["Mental foramen", 1.3, 4, [0.8, -0.35, -0.5]], ["Sphenopalatine foramen", 1.9, 3], ["Palatovaginal canal", 0.7, 2, [0, 1, 0]], ["Zygomatico-orbital foramen", 0.55, 2], ["Opening of sphenoidal sinus", 1.2, 3], ["Opening of nasolacrimal canal", 1.3, 3], ["Vomerovaginal canal", 0.6, 1.5], ["Tympanic canaliculus", 0.5, 2]]) { if (!at(n)) { console.log("no mark to cut:", n); continue; } pit(at(n).b, mk(n), r, d, dir, n === "Incisive fossa" ? { mid: 1 } : {}); }
pit(MA, [-37.3,1542.6,76.5], 1.6, 4, [-0.75, -0.6, 0.3]);
pit(SP, [-29, 1569.9, 61], 0.95, 4, [0, 1, 0]);
for (const [n, r, d] of [["Groove for greater palatine vessels", 1.1, 0.8], ["Groove for auditory tube", 1.3, 0.8], ["Occipital groove", 1, 0.7], ["Mylohyoid groove", 0.8, 0.6], ["Groove for lingual nerve", 0.8, 0.5], ["Squamotympanic fissure", 0.5, 0.9], ["Petrotympanic fissure", 0.5, 1.1], ["Tympanomastoid fissure", 0.45, 0.9]]) { if (!at(n)) { console.log("no mark to cut:", n); continue; } for (const l of ln(n)) groove(at(n).b, l, r, d); }

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], un = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const key = (p) => p[0].toFixed(3) + "," + p[1].toFixed(3) + "," + p[2].toFixed(3);
function near(P, p) { let b = 1e9, w = P[0], s = 0; if (P.length === 1) return [Math.hypot(...sub(p, P[0])), P[0], 0]; for (let i = 0; i < P.length - 1; i++) { const d = sub(P[i + 1], P[i]), t = Math.max(0, Math.min(1, dot(sub(p, P[i]), d) / (dot(d, d) || 1))), q = add(P[i], d, t), m = Math.hypot(...sub(p, q)); if (m < b) { b = m; w = q; s = i + t; } } return [b, w, s]; }
// tris: [[{p (metres), n (int8)} x3]...] of one bone item. Returns the new list; pits get [x,y,z,r] for the dark inside
export const stamp = (n) => VERSION + JSON.stringify(CUTS.filter((c) => new RegExp("^(" + c.b + ")$").test(n)));
export function cut(tris, name, side, pits) {
  // the left bones are mirror copies: their triangles and normals both face inward. Turn both outward for good
  const C = [0, 0, 0]; let nn = 0; for (const t of tris) for (const v of t) { v.p.forEach((x, e) => (C[e] += x)); nn++; } C.forEach((x, e) => (C[e] = x / nn));
  let vw = 0, vn = 0; for (const t of tris) { const f = cr(sub(t[1].p, t[0].p), sub(t[2].p, t[0].p)), o = sub(t[0].p, C); vw += dot(f, o); vn += Math.hypot(...f) * dot(t[0].n, o); }
  tris = tris.map((t) => (vw < 0 ? [t[0], t[2], t[1]] : t).map((v) => (vn < 0 ? { p: v.p, n: v.n.map((x) => -x) } : v)));
  for (const c of CUTS) { if (!new RegExp("^(" + c.b + ")$").test(name)) continue; for (const s of side === "" ? (c.mid ? [1] : [1, -1]) : [side === "L" ? -1 : 1]) {
    const P = c.p.map((p) => [p[0] * s, p[1], p[2]]), R = c.r, box = [0, 1, 2].map((e) => [Math.min(...P.map((p) => p[e])) - R - 5, Math.max(...P.map((p) => p[e])) + R + 5]), T = [], rest = [];
    for (const t of tris) { const q = t.map((v) => [v.p[0] * 1000, v.p[1] * 1000, v.p[2] * 1000]); if ([0, 1, 2].some((e) => Math.max(q[0][e], q[1][e], q[2][e]) < box[e][0] || Math.min(q[0][e], q[1][e], q[2][e]) > box[e][1])) rest.push(t); else T.push(q.map((p, i) => ({ p, n: t[i].n }))); }
    if (!T.length) continue; const face = (t) => un(cr(sub(t[1].p, t[0].p), sub(t[2].p, t[0].p)));
    // the outward normal near the path, from the stored normals
    const nrm = P.map((p) => { let m = [0, 0, 0]; for (const t of T) for (const v of t) { const d = Math.hypot(...sub(v.p, p)); if (d < R + 3 && (!c.dir || dot(v.n, [c.dir[0] * s, c.dir[1], c.dir[2]]) < 0)) m = add(m, v.n, Math.exp(-d * d / 4)); } return un(m); });
    const wide = c.pit ? (c.reach || 1.6) : R, lim = c.pit ? Math.min(0.55, Math.max(0.3, R * 0.4)) : Math.min(1.3, Math.max(0.55, R * 0.6)); let L = T;
    const close = (a, b) => { for (let i = 0; i <= 8; i++) if (near(P, a.map((v, e) => v + ((b[e] - v) * i) / 8))[0] < Math.hypot(R * 1.25, c.pit ? wide * 0.7 : 0) + 0.15) return true; return false; };
    for (let k = 0; k < 9; k++) { let did = 0; const memo = new Map(), id2 = (a, b) => { const x = key(a.p), y = key(b.p); return x < y ? x + y : y + x; };
      // a hole can sit wholly inside one big triangle: split it on all sides, its neighbours follow
      for (const t of L) { if (Math.max(...[0, 1, 2].map((i) => Math.hypot(...sub(t[i].p, t[(i + 1) % 3].p)))) < R) continue; const n = face(t); for (const p of P) { const h = dot(sub(p, t[0].p), n); if (Math.abs(h) > wide) continue; const q = add(p, n, -h); if ([0, 1, 2].every((i) => dot(cr(sub(t[(i + 1) % 3].p, t[i].p), sub(q, t[i].p)), n) >= 0)) { for (let i = 0; i < 3; i++) { const a = t[i], b = t[(i + 1) % 3]; memo.set(id2(a, b), a.p.map((v, e) => (v + b.p[e]) / 2)); } break; } } }
      const mid = (a, b) => { const l = Math.hypot(...sub(a.p, b.p)); if (l < lim) return null; const x = key(a.p), y = key(b.p), id = x < y ? x + y : y + x; let m = memo.get(id); if (m === undefined) { m = close(a.p, b.p) ? a.p.map((v, e) => (v + b.p[e]) / 2) : null; memo.set(id, m); } return m && { p: m, n: a.n.map((v, e) => (v + b.n[e]) / 2) }; };
      const O = []; for (const t of L) { const m = [mid(t[0], t[1]), mid(t[1], t[2]), mid(t[2], t[0])], n = m.filter(Boolean).length; if (!n) { O.push(t); continue; } did = 1;
        if (n === 3) O.push([t[0], m[0], m[2]], [m[0], t[1], m[1]], [m[2], m[1], t[2]], [m[0], m[1], m[2]]); else if (n === 1) { const i = m.findIndex(Boolean), a = t[i], b = t[(i + 1) % 3], d = t[(i + 2) % 3]; O.push([a, m[i], d], [m[i], b, d]); } else { const i = m.findIndex((x) => !x), a = t[i], b = t[(i + 1) % 3], d = t[(i + 2) % 3], x = m[(i + 1) % 3], y = m[(i + 2) % 3]; O.push([x, d, y], [a, b, x], [a, x, y]); } } L = O; if (!did) break; }
    const dirAt = (u) => { const i = Math.min(P.length - 1, Math.floor(u)), j = Math.min(P.length - 1, i + 1), f = u - i; return un(nrm[i].map((v, e) => -(v * (1 - f) + nrm[j][e] * f))); };
    const D0 = c.pit ? (c.dir ? un([c.dir[0] * s, c.dir[1], c.dir[2]]) : un(nrm[0].map((v) => -v))) : null;
    // never deeper than the bone is thick (the outer wall must stay)
    let deep = c.depth; const ts = []; P.forEach((p, i) => { if (P.length > 6 && i % 4) return; const d = D0 || dirAt(i), o = add(p, d, -1.5).map((v, e) => (e ? v : v * s)), hh = hits(o, [d[0] * s, d[1], d[2]], { bones: new RegExp("^(" + name + ")$") }); if (hh.length > 1) ts.push(hh[1][0] - hh[0][0]); }); ts.sort((a, b) => a - b); if (ts.length) deep = Math.min(deep, ts[ts.length >> 2] * 0.88);
    const moved = new Map(); let mx = null, md = 0;
    for (const t of L) for (const v of t) { const id = key(v.p); if (moved.has(id)) { continue; } const [, w, u] = near(P, v.p), D = D0 || dirAt(u), o = sub(v.p, w), ax = dot(o, D), rd = Math.hypot(...add(o, D, -ax)); let f = 0;
      if (rd < R && Math.abs(ax) < wide && dot(v.n, D) < 12) f = c.pit ? deep * Math.min(1, (1 - rd / R) / 0.22) : deep * Math.sqrt(Math.max(0, 1 - (rd / R) ** 2)); moved.set(id, f > 0 ? add(v.p, D, f) : v.p); if (f > md) { md = f; mx = add(v.p, D, f); } }
    const hot = new Set(); L = L.map((t) => { let h = 0; const r = t.map((v) => { const q = moved.get(key(v.p)); if (q !== v.p) h = 1; return { p: q, n: v.n }; }); if (h) r.forEach((v) => hot.add(key(v.p))); return r; });
    const sum = new Map(); for (const t of L) { const n = cr(sub(t[1].p, t[0].p), sub(t[2].p, t[0].p)), g = dot(n, add(add(t[0].n, t[1].n, 1), t[2].n, 1)); for (const v of t) { const k = key(v.p); if (!hot.has(k)) continue; const o = sum.get(k); sum.set(k, o ? add(o, n, 1) : n); } }
    tris = rest; for (const t of L) if (Math.hypot(...cr(sub(t[1].p, t[0].p), sub(t[2].p, t[0].p))) > 1e-7) tris.push(t.map((v) => { const n = sum.get(key(v.p)); return { p: v.p.map((x) => x / 1000), n: n ? un(n).map((x) => Math.round(x * 127)) : v.n.map(Math.round) }; }));
    if (mx && c.pit) pits.push([...mx.map((v) => +(v / 1000).toFixed(4)), +((R + deep * 0.75) / 1000).toFixed(4), 1]); else if (mx) for (let i = 0; i < P.length; i += Math.max(1, Math.round((R * 1.5) / Math.max(0.5, P[1] ? Math.hypot(...sub(P[1], P[0])) : 1)))) pits.push([...add(P[i], dirAt(i), deep).map((v) => +(v / 1000).toFixed(4)), +((R * 1.05) / 1000).toFixed(4), 0.45]);
    if (!mx) console.log("nothing cut:", name, c.p[0].map((v) => v.toFixed(0)).join(), s); } }
  return tris; }
