// The layers of the deep cervical fascia and the spaces that lie between them, behind and in front of the pharynx, gullet and windpipe. Right side or middle, millimetres.
// Limits as in: Wikipedia "Deep cervical fascia", "Retropharyngeal space", "Danger space", "Fascial spaces of the head and neck"; Gray's Anatomy 1918 (The Pharynx).
import { layers } from "./behind.mjs"; import { hitsAll } from "./rays.mjs"; import { cast, level, hull, round, pipe, coat, sheet, slab } from "./shapes.mjs";
export const list = [];
const FS = "Fascial spaces of the head and neck", CF = "Cervical fasciae", HF = "Fasciae of head", put = (k, n, g, col, o) => list.push({ k, n, g, col, z: 1, ...o });
const mix = (P, u) => { let i = 0; while (i < P.length - 2 && (P[i + 1][0] - u) * (P[i][0] - u) > 0) i++; const [a, b] = [P[i], P[i + 1]], t = Math.max(0, Math.min(1, (u - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * t; }; // a value read off a broken line
const range = (a, b, n) => [...Array(n + 1)].map((_, i) => a + ((b - a) * i) / n), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- between the pharynx and the spine ---------- */
const WIDE = [[1567, 8.5], [1556, 14], [1546, 17], [1480, 17], [1468, 15.5], [1454, 13], [1430, 11.5], [1386, 11]], T = range(-1, 1, 8);
const grid = (top, low, n, z) => range(top, low, n).map((y) => T.map((t) => { const x = t * mix(WIDE, y); return [x, y, z(x, y)]; }));
const L = (x, y) => layers(x, y);
put("spaces", "Retropharyngeal space", FS, "#e2574c", { mid: 1, slab: [grid(1566, 1414, 19, (x, y) => L(x, y).f), grid(1566, 1414, 19, (x, y) => L(x, y).alar + 0.3)] });
put("fascia", "Alar fascia", CF, "#d9c7a0", { mid: 1, rows: grid(1567.5, 1412, 19, (x, y) => L(x, y).alar), t: 0.45 });
put("spaces", "Danger space", FS, "#f2a93b", { mid: 1, slab: [grid(1566, 1386, 21, (x, y) => L(x, y).alar - 0.3), grid(1566, 1386, 21, (x, y) => L(x, y).pre + 0.3)] });
const BODY = { bones: /^Occipital|^Vertebra|^Atlas|^Axis/, joints: /^Anterior longitudinal|disc C|disc T/ };
put("spaces", "Prevertebral space", FS, "#4f9ad6", { mid: 1, slab: [grid(1563, 1386, 21, (x, y) => L(x, y).pre - 0.3), grid(1563, 1386, 21, (x, y) => { const h = hitsAll([x, y, 100], [0, 0, -1], BODY)[0], z = h ? 100 - h[0] : 0, p = L(x, y).pre; return clamp(z, p - 13, p - 1); })] });

/* ---------- round the spine and its muscles ---------- */
const DEEP = { muscles: /^Longus|^Scalenus|^Levator scapulae|^Splenius|^Semispinalis|^Longissimus|^Iliocostalis|^Rectus (anterior|lateralis|posterior)|^Obliquus|^Spinalis|^Multifid/, bones: /^Atlas|^Axis|^Vertebra/, joints: /^Nuchal/ };
put("fascia", "Prevertebral fascia", CF, "#e3d3ab", { uses: DEEP, tri: () => { const ray = cast(DEEP), N = 26, M = 22, A = range(0, 180, N), G = [];
  const top = (a) => mix([[0, 1565], [25, 1565], [50, 1556], [80, 1548], [110, 1548], [150, 1566], [180, 1572]], a), low = (a) => mix([[0, 1392], [16, 1395], [45, 1415], [80, 1424], [120, 1418], [180, 1404]], a);
  for (let i = 0; i <= M; i++) G.push(A.map((a) => { const y = top(a) + ((low(a) - top(a)) * i) / M, c = [0, y, mix([[1572, 22], [1540, 28], [1500, 26], [1466, 20], [1440, 12], [1388, -4]], y)], s = Math.sin((a * Math.PI) / 180), k = Math.cos((a * Math.PI) / 180), h = ray(c, [-s, 0, k]).filter((t) => t < 62); return { c, s, k, r: h.length ? h.at(-1) : null }; }));
  // gaps are bridged; then the sheet is drawn tight, never inside the muscles
  let R = G.map((r) => r.map((v) => v.r)); R = R.map((r, i) => r.map((v, j) => { if (v !== null) return v; const o = []; for (let d = 1; d < 12 && o.length < 2; d++) for (const w of [r[j - d], r[j + d], R[i - d]?.[j], R[i + d]?.[j]]) if (w != null) o.push(w); return o.reduce((a, b) => a + b, 0) / (o.length || 1); }));
  const raw = R; for (let q = 0; q < 7; q++) R = R.map((r, i) => r.map((v, j) => Math.max(raw[i][j] - (q > 4 ? 0.8 : 0), v * 0.4 + ((R[i - 1] || r)[j] + (R[i + 1] || r)[j]) * 0.15 + ((r[j - 1] ?? r[j + 1]) + (r[j + 1] ?? r[j - 1])) * 0.15)));
  const rows = G.map((r, i) => r.map(({ c, s, k }, j) => { const q = R[i][j] + 0.6, x = -s * q, z = c[2] + k * q; if (-x < 19 && k > 0) { const p = L(x, c[1]).pre, w = clamp((19 + x) / 5, 0, 1); return [x, c[1], z * (1 - w) + p * w]; } return [x, c[1], z]; })); return sheet(rows, 0.45, 2); } });

/* ---------- round the great vessels ---------- */
const BIG = { arteries: /^(Common|Internal) carotid artery/, veins: /^Internal jugular vein/, nerves: /^Vagus nerve/ };
put("fascia", "Carotid sheath", CF, "#cfe0c0", { uses: BIG, tri: () => { const ys = range(1562, 1415, 21), rings = ys.map((y) => { const P = level(BIG, y).filter((p) => p[0] < -8 && p[1] > 38); return P.length > 5 ? round(hull(P), 0.9, 20).map(([x, z]) => [x, y, z]) : null; }).filter(Boolean);
  let R = rings; for (let q = 0; q < 2; q++) R = R.map((r, i) => (i && i < R.length - 1 ? r.map((p, j) => p.map((v, e) => v * 0.5 + (R[i - 1][j][e] + R[i + 1][j][e]) * 0.25)) : r)); return pipe(R, 0.45, 2); } });

/* ---------- in front of the windpipe ---------- */
const TUBE = { organs: /^Trachea|^Thyroid gland|^Esophagus/, bones: /^Cricoid|^Thyroid cart/, joints: /^Median cricothyroid/ };
put("fascia", "Pretracheal fascia", CF, "#c9d7e6", { mid: 1, uses: TUBE, tri: () => { const ray = cast(TUBE, 1), A = range(-128, 128, 34), ys = range(1492, 1388, 20), R0 = ys.map((y) => { const c = [0, y, mix([[1492, 66], [1466, 62], [1454, 57], [1430, 54], [1388, 44]], y)]; return A.map((a) => { const s = Math.sin((a * Math.PI) / 180), k = Math.cos((a * Math.PI) / 180), h = ray(c, [s, 0, k]).filter((t) => t < 34); return { c, s, k, r: h.length ? h.at(-1) : null }; }); });
  let R = R0.map((r) => { const v = r.map((q) => q.r); return v.map((x, j) => { if (x !== null) return x; for (let d = 1; d < 20; d++) { const a = v[j - d], b = v[j + d]; if (a != null || b != null) return a ?? b; } return 11; }); }); const raw = R; for (let q = 0; q < 4; q++) R = R.map((r, i) => r.map((v, j) => Math.max(raw[i][j], v * 0.4 + ((R[i - 1] || r)[j] + (R[i + 1] || r)[j]) * 0.15 + ((r[j - 1] ?? v) + (r[j + 1] ?? v)) * 0.15)));
  return sheet(R0.map((r, i) => r.map(({ c, s, k }, j) => { const q = R[i][j] + 0.7; return [c[0] + s * q, c[1], c[2] + k * q]; })), 0.45, 2); } });
put("spaces", "Pretracheal space", FS, "#58b7a5", { mid: 1, flood: { seed: [[0, 1430, 72], [0, 1405, 68]], box: [-20, 20, 1385, 1459, 40, 92], h: 1, wall: { organs: /^Trachea|^Thyroid gland|^Esophagus/, bones: /^Cricoid|^Thyroid cart|^Manubrium/, muscles: /^Sterno|^Omohyoid/, arteries: /^Common carotid|^Brachiocephalic/, veins: /^Internal jugular|^Brachiocephalic/, joints: /^Interclav/ }, keep: (p) => Math.min(mix([[1458, 80], [1440, 77], [1410, 76], [1386, 77]], p[1]) - p[2] - Math.abs(p[0]) * 0.35, p[2] - mix([[1458, 62], [1430, 56], [1386, 46]], p[1]) - 4, 1 - (Math.abs(p[0]) / 14) ** 3 - (Math.max(0, p[1] - 1420) / 36) ** 3) } });
put("spaces", "Suprasternal space", FS, "#b58ad6", { mid: 1, flood: { seed: [0, 1411, 97], box: [-20, 20, 1398, 1434, 84, 114], h: 0.8, iso: 0.45, wall: { bones: /^Manubrium|^Clavicle/, fascia: /^Superficial investing/, muscles: /^Sterno|^Platysma/, joints: /clavic/, skin: /./ }, keep: (p) => Math.min(p[2] - 90, mix([[1430, 91], [1425, 92.6], [1402, 107]], p[1]) - 0.7 - Math.abs(p[0]) * 0.15 - p[2], 1 - (Math.abs(p[0]) / 13) ** 3 - (Math.max(0, p[1] - 1400) / 27) ** 3) } });
put("spaces", "Parotid space", FS, "#d9a14e", { shell: [["organs|Parotid gland"], 1.1] });

/* ---------- head ---------- */
const lateral = (cx, cz) => (p, n) => n[0] * (p[0] - cx) + n[2] * (p[2] - cz); // > 0 on the face that looks away from the axis
put("fascia", "Pharyngobasilar fascia", HF, "#e8dcc0", { coat: [["organs|Nasopharynx"], 0.3, 0.75, (p, n) => Math.min(lateral(0, 80)(p, n), 1576.5 - p[1], p[1] - 1553, 88 - p[2])] });
put("fascia", "Deep layer of temporal fascia", HF, "#c8b98f", { coat: [["muscles|Temporalis muscle"], 1.9, 2.35, (p, n) => Math.min(-0.25 - n[0], p[1] - 1583, 1611 - p[1] + (p[2] - 80) * 0.1, p[2] - 56, 110 - p[2])] });
put("fascia", "Capsule of palatine tonsil", HF, "#efe3c8", { coat: [["organs|Palatine tonsil"], 0.12, 0.45, (p, n) => -0.12 - n[0]] });
