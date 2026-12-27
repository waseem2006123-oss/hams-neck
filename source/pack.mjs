// Cuts the head and neck out of the Z-Anatomy release and writes one small gzip file per layer + meta.json
import fs from 'fs'; import zlib from 'zlib';
import { load } from './glb.mjs';
const A = process.argv[2], OUT = process.argv[4], CUT = 1.385, TOP = 1.45;
const m = JSON.parse(fs.readFileSync(A + '/manifest.json', 'utf8')), en = JSON.parse(fs.readFileSync(A + '/en.json', 'utf8')).entries, la = JSON.parse(fs.readFileSync(A + '/la.json', 'utf8')).entries, box = JSON.parse(fs.readFileSync(A + '/box.json', 'utf8'));
const S = {}; m.structures.forEach(s => S[s.id] = s);
const chain = s => { const r = []; for (let p = S[s.parent]; p; p = S[p.parent]) r.push(en[p.id]?.name || ''); return r; };
const FIX = { 'Bucinator': 'Buccinator muscle', '(Accessory parotid gland)': 'Accessory parotid gland', 'Oesophagus': 'Esophagus', 'Lower medial incisor': 'Lower central incisor', 'Upper medial incisor': 'Upper central incisor', 'Lower first molar tooth': 'Lower first molar', 'Lower second molar tooth': 'Lower second molar', 'Upper first molar tooth': 'Upper first molar', 'Upper second molar tooth': 'Upper second molar', 'Bucinator node': 'Buccinator node' };
const clean = n => (FIX[n] || n).replace(/\*/g, '').replace(/^Bucinator \(/, 'Buccinator (').replace(/ \d\)$/, ')').replace(/\.$/, '').replace(/\s+/g, ' ').trim();
const SKIP = /Rhomboid|Serratus|Levatores|thoracis|Rotatores|Iliocostalis|Long thoracic|Suprascapular|Dorsal scapular|Subclavian nerve|Sympathetic nerves|^\?|Hairs|Eyelash|Eyebrow|tract$|fasciculus|horn of|nucleus$|Nucleus proprius|reticular process|intermediate substance|Central canal|White matter of spinal|sulcus and|Pretracheal nodes$/i;

function layer(s, n, up) {
  const all = up.join('|');
  if (s.system === 'regions') return 'skin';
  if (s.system === 'insertions') return 'attach';
  if (s.system === 'lymphoid') return n === 'Palatine tonsil' ? 'organs' : 'lymph';
  if (s.system === 'joints') return 'joints';
  if (s.system === 'visceral') return /Hypophysis|Pineal/.test(all + n) ? 'brain' : 'organs';
  if (s.system === 'skeletal') return /teeth/i.test(all) ? 'teeth' : 'bones';
  if (s.system === 'cardiovascular') return /vein|venous|sinus/i.test(n + '|' + up[0] + '|' + up[1]) ? 'veins' : 'arteries';
  if (s.system === 'muscular') return /fascia|aponeurosis/i.test(n) ? 'fascia' : 'muscles';
  if (/ear|Cochlea|canals|Lacrimal|Eyeball|eyeball|visual/i.test(up.slice(0, 2).join('|')) && !/nerve/i.test(n)) return 'senses';
  if (/nerve|root|plexus|gangli|sympathetic|Chorda|trunk/i.test(n) && !/nucleus|Nuclei/i.test(n)) return 'nerves';
  return 'brain';
}
const V = (hex, k) => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); return '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0')).join(''); };
const BASE = { skin: '#d9a688', attach: '#d64545', lymph: '#6fae63', joints: '#d6dfe2', organs: '#d08a78', teeth: '#efe7d2', bones: '#e6d9ba', veins: '#3f6fc4', arteries: '#d2322d', fascia: '#e9e0d2', muscles: '#b0483f', senses: '#cfd8e6', nerves: '#f2c531', brain: '#dfb6ab' };
const SPECIAL = [[/gland/i, '#e0a458'], [/duct/i, '#cbbf6a'], [/Tongue|Gingiva|Uvula|palate|tonsil/i, '#d3726f'], [/cartilage|Epiglottis|Trachea/i, '#a9cfd6'], [/Sclera|Lens/i, '#f3f3ee'], [/Iris/i, '#5a7f9c'], [/tendon|ring|tarsus/i, '#e4d8c4'], [/\(insertion/i, '#3f7fd6'], [/White matter|callosum|Fornix/i, '#efe7dc'], [/dura|Falx|Tentorium/i, '#b9c3cf'], [/ventricle|Aqueduct/i, '#6db4d8'], [/disc|pulposus/i, '#9fc7cf']];

const by = {}, cache = {};
for (const s of m.structures) {
  const ms = (s.meshes || []).filter(i => box[i]); if (!ms.length) continue;
  if (Math.max(...ms.map(i => box[i].b[1])) < TOP) continue;
  const raw = en[s.id]?.name || s.id, up = chain(s); if (SKIP.test(raw)) continue;
  const n = clean(raw), k = layer(s, n, up); (by[k] ??= []).push({ s, n, ms, up });
}
const lo = [-0.17, CUT - 0.03, -0.13], span = 0.40; // metres → 0..65535
const seen = new Map(), meta = { lo, span, layers: {}, items: [] };
fs.mkdirSync(OUT, { recursive: true });
const get = id => { if (cache[id]) return cache[id]; const { j, acc } = load(id), nd = j.nodes.find(x => x.mesh !== undefined), p = j.meshes[0].primitives[0];
  const P = acc(p.attributes.POSITION), I = acc(p.attributes._ID), X = acc(p.indices).o, N = acc(p.attributes.NORMAL), tri = {};
  for (let k = 0; k < X.length; k += 3) (tri[I.o[X[k] * I.w]] ??= []).push(X[k], X[k + 1], X[k + 2]);
  return cache[id] = { P, N, tri, s: nd.scale || [1, 1, 1], t: nd.translation || [0, 0, 0] }; };
let total = 0, bytes = 0;
for (const k of Object.keys(BASE)) {
  const pos = [], nor = [], idx = []; let shade = 0;
  for (const it of by[k] || []) {
    const i0 = idx.length, v0 = pos.length / 3, mn = [9, 9, 9], mx = [-9, -9, -9];
    for (const id of it.ms) { const g = get(box[id].c), map = new Map(), t = g.tri[id] || [];
      const co = v => [0, 1, 2].map(e => g.P.o[v * g.P.w + e] / 32767 * g.s[e] + g.t[e]);
      for (let q = 0; q < t.length; q += 3) { const c = [co(t[q]), co(t[q + 1]), co(t[q + 2])]; if (c[0][1] + c[1][1] + c[2][1] < 3 * CUT) continue;
        for (let e = 0; e < 3; e++) { let r = map.get(t[q + e]); if (r === undefined) { r = pos.length / 3; map.set(t[q + e], r);
          for (let a = 0; a < 3; a++) { pos.push(Math.max(0, Math.min(65535, Math.round((c[e][a] - lo[a]) / span * 65535)))); nor.push(Math.round(g.N.o[t[q + e] * g.N.w + a] / 32767 * 127)); mn[a] = Math.min(mn[a], c[e][a]); mx[a] = Math.max(mx[a], c[e][a]); } } idx.push(r); } } }
    if (idx.length === i0) continue;
    const side = /_l$/.test(it.s.id) ? 'L' : /_r$/.test(it.s.id) ? 'R' : '', key = it.n + it.up[0];
    if (!seen.has(key)) seen.set(key, shade++);
    const sp = SPECIAL.find(([r]) => r.test(it.n)), f = [1, .88, 1.1, .94, 1.05, .82][seen.get(key) % 6];
    const L = la[it.s.id]?.name || '';
    meta.items.push({ n: it.n, la: L.toLowerCase() === it.n.toLowerCase() ? '' : clean(L), g: clean(it.up[0] || ''), s: side, k, i: i0, c: idx.length - i0, col: V(sp ? sp[1] : BASE[k], ['teeth', 'nerves'].includes(k) ? 1 : f), b: [...mn, ...mx].map(v => +v.toFixed(4)) });
  }
  const nv = pos.length / 3, ni = idx.length, W = new Uint8Array(nv * 9 + ni * 3); let o = 0;
  for (let a = 0; a < 3; a++) { let p = 0; for (let v = 0; v < nv; v++) { const d = (pos[v * 3 + a] - p) << 16 >> 16, z = ((d << 1) ^ (d >> 31)) & 65535; p = pos[v * 3 + a]; W[o + v] = z & 255; W[o + nv + v] = z >> 8; } o += nv * 2; }
  for (let a = 0; a < 3; a++) { let p = 0; for (let v = 0; v < nv; v++) { const c = nor[v * 3 + a]; W[o + v] = (c - p) & 255; p = c; } o += nv; }
  let p = 0; for (let q = 0; q < ni; q++) { const d = idx[q] - p, z = d >= 0 ? d * 2 : -d * 2 - 1; p = idx[q]; W[o + q] = z & 255; W[o + ni + q] = (z >> 8) & 255; W[o + 2 * ni + q] = (z >> 16) & 255; }
  const z = zlib.gzipSync(W, { level: 9 }); fs.writeFileSync(`${OUT}/${k}.bin`, z); meta.layers[k] = { nv, ni }; total += ni / 3; bytes += z.length;
  console.log(k, meta.items.filter(x => x.k === k).length, 'items', Math.round(ni / 3), 'tris', Math.round(z.length / 1024), 'KB');
}
fs.writeFileSync(OUT + '/meta.json', JSON.stringify(meta)); console.log('total', Math.round(total), 'tris', (bytes / 1048576).toFixed(2), 'MB', meta.items.length, 'items');
