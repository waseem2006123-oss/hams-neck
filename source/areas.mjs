// Areas on the skin: which nerve feels where, the danger triangle, the lymph levels; and a window through the layers of the scalp. Right side, millimetres.
import { parts, piece, coat, smooth, inside } from "./shapes.mjs";
export const list = [];
const put = (n, g, col, o) => list.push({ k: "areas", n, g, col, z: 1, ...o }), SKIN = { skin: /./ };
const out = (p, n) => { const y = p[1] < 1480 ? p[1] + 10 : Math.max(1530, Math.min(1640, p[1])); return n[0] * p[0] + n[1] * (p[1] - y) + n[2] * (p[2] - 50); }; // > 0 on the outer face of the skin
const names = (re) => [...new Set([...parts.values()].filter((o) => o.it.k === "skin" && re.test(o.it.n)).map((o) => "skin|" + o.it.n))];
const lift = (T, d) => { const m = new Map(), up = (v) => m.get(v) || m.set(v, { p: v.p.map((c, e) => c + v.n[e] * d), n: v.n }).get(v); return T.map((t) => t.map(up)); };
const patch = (re, f, d, mid) => ({ uses: SKIN, tri: () => lift(piece([names(re), (p, n) => Math.min(out(p, n), f(p))], mid), d), ...(mid ? { mid: 1 } : {}) });

/* ---------- which nerve feels where: borders seen from the side, as [z, y] ---------- */
const N = { T: [98, 1630], C: [22, 1740], H: [32, 1660], D: [45, 1607], E: [97, 1512], F: [50, 1520], G: [46, 1498], I: [2, 1566], J: [2, 1516] };
const E = { // each border runs from its first to its last point
  v12: [[178, 1557], [164, 1561], [152, 1574], [141, 1588], [134, 1593], [128, 1591.5], [120, 1590], [112, 1597], [104, 1612], N.T], v13: [N.T, [90, 1652], [74, 1678], [48, 1700], [22, 1716], N.C], v23: [[178, 1532], [150, 1532], [134, 1531], [122, 1541], [108, 1556], [97, 1572], [90, 1586], [87, 1602], [90, 1618], N.T],
  v3gon: [N.C, [22, 1716], [25, 1696], N.H], v3lon: [N.H, [38, 1634], N.D], v3gan: [N.D, [52, 1598], [57, 1584], [58, 1572], [63, 1560], [74, 1551], [86, 1538], [94, 1524], N.E], v3tcn: [N.E, [106, 1499], [120, 1488], [140, 1483], [178, 1483]],
  gantcn: [N.E, [88, 1506], [76, 1505], [62, 1511], N.F], ganlon: [N.F, [38, 1538], [28, 1554], [23, 1572], [27, 1588], [36, 1600], N.D], tcnlon: [N.F, N.G], tcnscn: [N.G, [54, 1474], [70, 1452], [86, 1434], [102, 1422], [178, 1412]],
  longon: [N.H, [14, 1640], [5, 1610], [3, 1585], N.I], londr: [N.I, [5, 1545], N.J], gondr: [N.I, [-20, 1566], [-38, 1571], [-80, 1572]], lonscn: [N.G, [24, 1505], N.J], scndr: [N.J, [-4, 1490], [-14, 1462], [-32, 1440], [-80, 1428]] };
const way = (s) => { const back = s[0] === "-", P = smooth(E[back ? s.slice(1) : s].map((p) => [...p, 0]), 3).map((p) => [p[0], p[1]]); return back ? P.reverse() : P; }, poly = (...L) => inside(L.flatMap((s) => (typeof s === "string" ? way(s) : [s])));
const NAPE = poly("londr", "scndr", [-95, 1428], [-95, 1572], "-gondr"), C3 = (z) => (z > -20 ? 1534 + (z + 20) * 0.28 : z > -40 ? 1530 + (z + 40) * 0.2 : 1528 + (z + 95) * 0.036); // C3 ends at the upper part of the back of the neck
const TN = "Skin areas of trigeminal nerve", CP = "Skin areas of cervical plexus", DR = "Skin areas of posterior rami";
for (const [n, g, col, f] of [
  ["Skin area of ophthalmic nerve (V1)", TN, "#5b8def", poly("v12", "v13", [200, 1740], [200, 1557])],
  ["Skin area of maxillary nerve (V2)", TN, "#f0a040", poly("v23", "-v12", [200, 1557], [200, 1532])],
  ["Skin area of mandibular nerve (V3)", TN, "#5cb85c", poly("-v23", [200, 1532], [200, 1483], "-v3tcn", "-v3gan", "-v3lon", "-v3gon", "-v13")],
  ["Skin area of great auricular nerve", CP, "#c86fc9", poly("v3gan", "gantcn", "ganlon")],
  ["Skin area of lesser occipital nerve", CP, "#8a7be0", poly("v3lon", "-ganlon", "tcnlon", "lonscn", "-londr", "-longon")],
  ["Skin area of transverse cervical nerve", CP, "#e57373", poly("v3tcn", [200, 1483], [200, 1412], "-tcnscn", "-tcnlon", "-gantcn")],
  ["Skin area of supraclavicular nerves", CP, "#4db6ac", poly("tcnscn", [200, 1412], [200, 1340], [-95, 1340], [-95, 1428], "-scndr", "-lonscn")],
  ["Skin area of greater occipital nerve", DR, "#c9a227", poly("v3gon", "longon", "gondr", [-95, 1572], [-95, 1740])],
  ["Skin area of third occipital nerve", DR, "#93a03c", (z, y) => Math.min(NAPE(z, y), y - C3(z))],
  ["Skin area of posterior rami of lower cervical nerves", DR, "#a1887f", (z, y) => Math.min(NAPE(z, y), C3(z) - y)],
]) put(n, g, col, patch(/./, (p) => f(p[2], p[1]), 0.35));

/* ---------- the dangerous area (danger triangle) ---------- */
const DT = inside([[0, 1610], [-7, 1602], [-35, 1529], [35, 1529], [7, 1602]]);
put("Dangerous area of face", "Regions of face", "#e2342f", patch(/./, (p) => Math.min(DT(p[0], p[1]), p[2] - 118), 0.7));

/* ---------- lymph levels of the neck (American Academy of Otolaryngology, 2002) ---------- */
const LL = "Lymph levels of neck", HY = 1493, CR = 1457.3;
put("Level IA (submental)", LL, "#f2c14e", patch(/^Submental triangle/, () => 1, 0.5));
put("Level IB (submandibular)", LL, "#f08a4b", patch(/^Submandibular triangle/, () => 1, 0.5));
put("Level II (upper jugular)", LL, "#e4572e", patch(/^(Sternocleidomastoid region|Carotid triangle)/, (p) => p[1] - HY, 0.5));
put("Level III (middle jugular)", LL, "#c13c76", patch(/^(Sternocleidomastoid region|Carotid triangle)/, (p) => Math.min(HY - p[1], p[1] - CR), 0.5));
put("Level IV (lower jugular)", LL, "#7b4fb0", patch(/^(Sternocleidomastoid region|Carotid triangle)/, (p) => CR - p[1], 0.5));
put("Level VA (posterior triangle, upper)", LL, "#3f7fd2", patch(/^(Lateral region of neck|Greater supraclavicular)/, (p) => p[1] - CR, 0.5));
put("Level VB (posterior triangle, lower)", LL, "#39a7b5", patch(/^(Lateral region of neck|Greater supraclavicular)/, (p) => CR - p[1], 0.5));
put("Level VI (anterior compartment)", LL, "#58b368", patch(/^Muscular triangle/, () => 1, 0.5));

/* ---------- the triangles of the neck: digastric, omohyoid and sternocleidomastoid are the borders ---------- */
const TR = "Triangles of neck", OMO = (z) => 1406.5 + z * 0.49; // the inferior belly of omohyoid, as a line in the posterior triangle
put("Digastric triangle", TR, "#f08a4b", patch(/^Submandibular triangle/, () => 1, 0.45));
put("Submental triangle of neck", TR, "#f2c14e", patch(/^Submental triangle/, () => 1, 0.45));
put("Carotid triangle of neck", TR, "#e4572e", patch(/^Carotid triangle/, () => 1, 0.45));
put("Muscular triangle of neck", TR, "#58b368", patch(/^Muscular triangle/, () => 1, 0.45));
put("Occipital triangle", TR, "#3f7fd2", patch(/^(Lateral region of neck|Greater supraclavicular)/, (p) => p[1] - OMO(p[2]), 0.45));
put("Supraclavicular triangle", TR, "#39a7b5", patch(/^(Lateral region of neck|Greater supraclavicular)/, (p) => OMO(p[2]) - p[1], 0.45));
/* ---------- a window through the scalp: every deeper layer reaches further forward ---------- */
const SC = "Layers of scalp";
for (const [n, col, a, b, z1] of [["Skin of scalp", "#e3b596", 5.6, 7, 6], ["Connective tissue of scalp", "#e9cf7a", 3.2, 5.4, 20], ["Aponeurotic layer of scalp", "#d8dde0", 2.3, 3, 34], ["Loose areolar tissue of scalp", "#e7a3a0", 0.9, 2.1, 48], ["Pericranium", "#b9c7a5", 0.12, 0.7, 62]])
  put(n, SC, col, { coat: [["bones|Parietal bone", "bones|Frontal bone"], a, b, (p, n) => { const f = (Math.atan2(p[1] - 1612, -p[0]) * 180) / Math.PI; return Math.min(n[0] * p[0] + n[1] * (p[1] - 1620), f - 38, 74 - f, p[2] + 8, z1 - p[2]); }] });
