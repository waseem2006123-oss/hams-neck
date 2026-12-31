// Structures the student's book names but the open model lacks. Paths are drawn by us along the course the book gives,
// on the model's own bones and vessels. Right side, millimetres, x negative = right; mirrored for the left.
import { hits } from "./rays.mjs"; import { side, floor, land, g as bony, LINES } from "./inside.mjs";
const BONE = { bones: /Temporal|Sphenoid|Occipital|Parietal|Frontal bone|Ethmoid|Zygom|^Maxilla|Palatine|Lacrimal|Nasal bone|Mandible/ };
const ray = (o, d, sel) => hits(o, d, sel)[0];
const need = (h, what) => { if (!h) throw new Error("no surface: " + what); return h[0]; };
// on the outside of the skull / neck / face, looking in from the right, the front, the back or down on the skull base
const out = (y, z, off = 1, sel = BONE) => [-110 + need(ray([-110, y, z], [1, 0, 0], sel), `out ${y} ${z}`) - off, y, z];
const NECK = { muscles: /^Sternocl|^Scal|^Levator scap|^Splenius|^Semisp/, bones: /Vertebra|Temporal|Occipital/ };
const neck = (y, z, off = 1.2) => out(y, z, off, NECK);
const inn = side; // on the inside of the skull wall
const frt = (x, y, off = 1, sel = BONE) => [x, y, 180 - need(ray([x, y, 180], [0, 0, -1], sel), `frt ${x} ${y}`) + off];
const bck = (x, y, off = 1.5, sel = { bones: /Occipital|Parietal|Vertebra/, muscles: /^Semisp|^Splenius|trapez/ }) => [x, y, -130 + need(ray([x, y, -130], [0, 0, 1], sel), `bck ${x} ${y}`) - off];
const top = (x, z, off = 1) => bony([x, 1608, z]) < 0 ? floor(x, z, off) : [x, 1610 - need(ray([x, 1610, z], [0, -1, 0], BONE), `top ${x} ${z}`) + off, z];

export const list = [];
const add = (k, n, g, r, paths, o = {}) => list.push({ k, n, g, r, paths, ...o });
const N = (...a) => add("nerves", ...a), A = (...a) => add("arteries", ...a), V = (...a) => add("veins", ...a), Mu = (...a) => add("muscles", ...a);
const blob = (k, n, g, c, r, o = {}) => list.push({ k, n, g, blob: [c, r], ...o });
const gang = (n, g, c, r) => blob("nerves", n, g, c, r, { col: "#e8871e" });

/* ---------- trigeminal nerve, pp. 49-64 ---------- */
const T = "Trigeminal nerve (V)", V1 = "Ophthalmic nerve", V2 = "Maxillary nerve", V3 = "Mandibular nerve", AD = "Anterior division of mandibular nerve", PD = "Posterior division of mandibular nerve";
const GG = [-17, 1587, 58], F3 = [-23, 1577, 69];
N("Sensory root of trigeminal nerve", T, 1.5, [[[-9, 1589, 42], [-13, 1589.5, 47], [-16, 1588, 54]]]);
N("Motor root of trigeminal nerve", T, 0.6, [[[-8.5, 1586.8, 42], [-13, 1586.5, 48], [-17, 1584.9, 57], [-21, 1582.5, 63], [-24.4, 1577.5, 67.5]]]);
gang("Trigeminal ganglion", T, GG, [3.6, 2, 4]);
N(V1, T, 0.95, [[[-15.5, 1588, 61], [-15.6, 1593.5, 69], [-18, 1600, 78], [-19.5, 1602.5, 83]]]);
N("Frontal nerve", V1, 0.75, [[[-19.5, 1602.5, 83], [-21.5, 1607, 91], [-23.5, 1610.5, 102], [-24, 1612, 112]]]);
N("Supraorbital nerve", "Frontal nerve", 0.5, [[[-24, 1612, 112], [-24.5, 1613, 124], [-22.5, 1614, 135], frt(-23, 1624), frt(-24, 1638), frt(-26, 1655), frt(-29, 1670)], [frt(-23, 1624), frt(-29, 1636), frt(-34, 1650)]]);
N("Supratrochlear nerve", "Frontal nerve", 0.4, [[[-24, 1612, 112], [-18, 1611, 123], [-13.5, 1611, 134], frt(-12, 1620), frt(-11, 1634), frt(-12, 1648)]]);
N("Lacrimal nerve", V1, 0.4, [[[-19.5, 1602.5, 83], [-25, 1604.5, 90], [-32.5, 1605, 100], [-38.5, 1604, 111], [-41.5, 1601.5, 119], [-43, 1600, 126], [-44.5, 1597, 129]]]);
N("Nasociliary nerve", V1, 0.5, [[[-19.5, 1602.5, 83], [-19.5, 1601.5, 89], [-17, 1603.5, 96], [-13.5, 1603, 104], [-12.3, 1602, 114]]]);
N("Posterior ethmoidal nerve", "Nasociliary nerve", 0.3, [[[-16.6, 1603.5, 97], [-14, 1599.8, 97.6], [-12.1, 1596.9, 97.6], [-8, 1597.6, 98.2]]]);
N("Anterior ethmoidal nerve", "Nasociliary nerve", 0.35, [[[-13.2, 1602.9, 106], [-12.7, 1599.6, 107.2], [-11.2, 1597.3, 107.4], [-7, 1598.4, 109.5], [-4, 1599.2, 114], [-4, 1599.5, 119], [-3, 1596, 126], [-3, 1590, 134], [-3.5, 1584, 141]]]);
N("External nasal nerve", "Anterior ethmoidal nerve", 0.3, [[[-3.5, 1584, 141], [-4, 1578, 151], frt(-4.5, 1573, 1, { bones: /nasal|alar|Nasal/ }), frt(-3.5, 1567, 1, { bones: /nasal|alar|Nasal/ })]]);
N("Infratrochlear nerve", "Nasociliary nerve", 0.35, [[[-12.3, 1602, 114], [-12, 1603, 125], [-11.5, 1603, 134], [-9.5, 1601, 139.5]], [[-11.5, 1603, 134], [-14, 1606, 137.5]]]);
N("Long ciliary nerves", "Nasociliary nerve", 0.25, [[[-17, 1603.5, 96], [-20, 1601.5, 101], [-25, 1597.5, 106.5]], [[-15, 1603.4, 100], [-18, 1598, 104], [-22, 1594, 108]]]);
gang("Ciliary ganglion", "Nasociliary nerve", [-25, 1596, 96], [0.9, 0.9, 1.4]);
N("Communicating branch to ciliary ganglion", "Nasociliary nerve", 0.25, [[[-19.5, 1601.6, 89], [-22.5, 1599, 92.5], [-25, 1596, 95.5]]]);
N("Short ciliary nerves", "Ciliary ganglion", 0.22, [[[-25, 1596.5, 97], [-28, 1597, 102], [-30, 1595.5, 106]], [[-25, 1595.5, 97], [-28.5, 1592.5, 101.5], [-31, 1589.5, 105.5]], [[-25, 1596, 97], [-29, 1594.5, 102], [-33, 1592.5, 106]]]);

N(V2, T, 1, [[[-17.6, 1588, 62], [-16.8, 1591.6, 72], [-16.4, 1592, 84], [-18, 1588, 90], [-22, 1583, 95], [-27.8, 1576, 100.5]]]);
N("Ganglionic branches", V2, 0.35, [[[-18, 1588, 90], [-17.5, 1584.5, 91], [-16.6, 1581, 91]], [[-19.2, 1586.4, 91.4], [-18.7, 1583.5, 92], [-17.4, 1581, 92]]]);
gang("Sphenopalatine (pterygopalatine) ganglion", V2, [-17, 1580, 91.5], [1.3, 1.8, 1.6]);
N("Zygomatic nerve", V2, 0.45, [[[-20, 1585.2, 92.6], [-28, 1582, 99], [-37, 1582.5, 106], [-42, 1586, 112]]]);
N("Zygomaticotemporal nerve", "Zygomatic nerve", 0.35, [[[-42, 1586, 112], [-44.5, 1592, 111], [-47, 1597, 107], out(1606, 104), out(1618, 102), out(1630, 98)]]);
const ZG = { bones: /^Zygom/ };
N("Zygomaticofacial nerve", "Zygomatic nerve", 0.35, [[[-41.6, 1585.7, 111.6], [-42, 1580.4, 111.9], [-46, 1577, 111], [-50.5, 1574.8, 110.2], [-52.8, 1573.8, 110.2], out(1571, 112.2, 0.8, ZG), out(1568, 114.6, 0.8, ZG)]]);
N("Posterior superior alveolar nerve", V2, 0.45, [[[-20.5, 1584.7, 93.2], [-24, 1577, 95], [-28, 1568, 97], [-28.5, 1562, 101], [-26.5, 1559, 106]], [[-28, 1568, 97], [-27.5, 1561, 99], [-24.5, 1557, 102]], [[-28.5, 1562, 101], [-27, 1558, 110], [-25.5, 1555, 113]]]);
N("Infraorbital nerve", V2, 0.8, [[[-27.8, 1576, 100.5], [-27.6, 1575, 103], [-27.5, 1574.4, 107], [-27.4, 1573.2, 111.5], [-27.3, 1570.8, 118], [-27, 1566.6, 125.5]]]);
N("Middle superior alveolar nerve", "Infraorbital nerve", 0.35, [[[-28.8, 1574.3, 107], [-34, 1569, 109], [-33, 1562, 113], [-26, 1558, 119], [-23, 1555.5, 121.5]], [[-26, 1558, 119], [-23, 1558, 125], [-20.5, 1556.5, 128]]]);
N("Anterior superior alveolar nerve", "Infraorbital nerve", 0.35, [[[-28.4, 1572.4, 115], [-24, 1570, 123], [-19, 1567.5, 129.5], [-17.8, 1562, 131], [-17.5, 1558, 135]], [[-19, 1567.5, 129.5], [-14, 1562, 134], [-11.5, 1555.5, 138]], [[-14, 1562, 134], [-8.5, 1558, 138], [-5, 1553.5, 140]]]);
N("Superior dental plexus", "Infraorbital nerve", 0.25, [[[-24.5, 1558.5, 103], [-26, 1558.6, 109], [-26, 1558.3, 116], [-23.5, 1558, 122], [-21, 1558, 128], [-17.5, 1559, 134], [-11.5, 1556.5, 137.5], [-4.8, 1554.5, 140]]]);
const face = { bones: /^Maxilla|^Zygomatic|^Nasal bone/, muscles: /^Levator anguli/ };
N("Palpebral branches of infraorbital nerve", "Infraorbital nerve", 0.3, [[[-27, 1566.6, 125.5], [-28.5, 1570.5, 127.3], [-31, 1575, 127.6], [-33, 1579, 127.8]], [[-27, 1566.6, 125.5], [-25, 1571, 128.5], [-22.5, 1576, 130.5]]]);
N("Nasal branches of infraorbital nerve", "Infraorbital nerve", 0.3, [[[-27, 1566.6, 125.5], [-23, 1567, 130], [-18.5, 1568.5, 133.6], [-14.5, 1569, 138]], [[-27, 1566.6, 125.5], [-23, 1564.5, 130], [-17.5, 1563, 136], [-14, 1562, 141]]]);
N("Labial branches of infraorbital nerve", "Infraorbital nerve", 0.35, [[[-27, 1566.6, 125.5], frt(-27, 1558, 2, face), frt(-26, 1551, 2.5, face), [-25, 1544, 131]], [[-27, 1566.6, 125.5], frt(-23, 1557, 2, face), [-18.5, 1549.5, 139.5], [-15, 1543.5, 143]], [[-27, 1566.6, 125.5], [-31.5, 1558, 125.5], [-34, 1550, 124]]]);
const SP = "Sphenopalatine (pterygopalatine) ganglion";
N("Greater palatine nerve", SP, 0.5, [[[-17, 1578.5, 92], [-17, 1568, 95], [-16.3, 1557, 99.5], [-15.6, 1549.5, 104.5], [-14.6, 1547.4, 112], [-11.5, 1546.6, 121], [-7, 1545.4, 127.5]]]);
N("Lesser palatine nerves", SP, 0.35, [[[-17.6, 1578.5, 91.6], [-18, 1567, 94], [-17, 1554, 97.5], [-15.8, 1546.5, 97], [-12, 1546.5, 90], [-8, 1547, 84]], [[-15.8, 1546.5, 97], [-17.5, 1549, 90], [-22, 1553, 85]]]);
N("Nasopalatine (long sphenopalatine) nerve", SP, 0.4, [[[-16.2, 1580.8, 91.6], [-13.4, 1583.2, 92], [-9.5, 1583.2, 90], [-4, 1583, 90.4], [-1.8, 1579, 97], [-1.6, 1567, 113], [-1.6, 1554.5, 123.5], [-1.4, 1546.5, 127.5]]]);
N("Lateral nasal (short sphenopalatine) nerves", SP, 0.3, [[[-16, 1580.8, 91.8], [-13.2, 1583.4, 92.4], [-11, 1585, 93], [-10, 1587, 101], [-9.6, 1587, 110]], [[-13.2, 1583.4, 92.4], [-11, 1579, 92.4], [-10.6, 1576, 99], [-10.4, 1574.6, 111]]]);
N("Pharyngeal branch of sphenopalatine ganglion", SP, 0.3, [[[-15.8, 1579.5, 90.5], [-12, 1577.5, 83], [-9.5, 1575, 74], [-8.5, 1571, 69]]]);
N("Orbital branches of sphenopalatine ganglion", SP, 0.25, [[[-17.5, 1581.4, 92.5], [-22, 1586, 97], [-25, 1589.5, 100.5]]]);
N("Nerve of pterygoid canal (Vidian nerve)", SP, 0.5, [[[-13.5, 1581.5, 64.5], [-14.5, 1580, 72], [-15.5, 1579.8, 81], [-16.5, 1580, 90]]]);
N("Greater superficial petrosal nerve", "Facial nerve (VII)", 0.4, [[[-42.8, 1585.4, 55.2], [-37, 1586.3, 58.5], [-31, 1584.4, 59.5], [-25, 1583.6, 60.5], [-19, 1583.2, 62], [-13.5, 1581.5, 64.5]]]);
N("Deep petrosal nerve", SP, 0.35, [[[-19.5, 1580.5, 63], [-16, 1580.6, 63.5], [-13.5, 1581.5, 64.5]]]);

N(V3, T, 1.15, [[[-18.6, 1586, 61], [-21.5, 1582.5, 64.3], [-23.4, 1579, 67], F3]]);
N("Nerve to medial pterygoid", V3, 0.4, [[[-23, 1577.4, 68.6], [-22.4, 1572, 70.5], [-24.5, 1565, 73], [-26.5, 1556, 75.5]]]);
N("Nerve to tensor palati", "Nerve to medial pterygoid", 0.25, [[[-21, 1573, 68], [-19.5, 1569, 71], [-18, 1564.5, 75]]]);
N("Nerve to tensor tympani", "Nerve to medial pterygoid", 0.25, [[[-21, 1573.2, 66.6], [-23, 1575, 62.5], [-26, 1577.4, 60]]]);
gang("Otic ganglion", V3, [-21, 1573, 67.4], [0.9, 1.7, 1.5]);
N("Motor root of otic ganglion", "Otic ganglion", 0.25, [[[-23, 1576.6, 68.6], [-22, 1574.8, 68], [-21.2, 1573.6, 67.6]], [[-22.6, 1572.8, 70.2], [-21.8, 1572.6, 69], [-21.2, 1572.6, 68]]]);
N("Nervus spinosus", V3, 0.25, [[[-23.4, 1577.4, 67.8], [-26, 1573.6, 65], [-28.6, 1576, 61.5], [-28.6, 1582.8, 61.3], top(-34, 66, 0.9), top(-42, 70, 0.9)]]);
const TF = { bones: /Temporal|Sphenoid|Parietal|Frontal bone/ };
N("Posterior deep temporal nerve", AD, 0.35, [[[-24.4, 1575.4, 69.8], [-27, 1575.5, 72.5], [-33, 1579.5, 76], [-40, 1580.5, 78.5], [-46, 1582.5, 81], [-52.5, 1588, 82], out(1597, 82, 1, TF), out(1609, 82, 1, TF), out(1620, 82, 1, TF)]]);
N("Anterior deep temporal nerve", AD, 0.35, [[[-27, 1575.5, 72.5], [-30, 1579, 79], [-37, 1583, 85], [-44, 1586.5, 89], out(1600, 92, 1, TF), out(1612, 94, 1, TF)]]);
N("Masseteric nerve", AD, 0.4, [[[-24.4, 1575.4, 69.8], [-27, 1574, 72.5], [-32, 1577.4, 74.5], [-39, 1577.5, 76.5], [-44, 1571, 79.5], [-47.5, 1562, 84], [-51.5, 1553, 86]]]);
N("Nerve to lateral pterygoid", AD, 0.3, [[[-28.5, 1569, 73.6], [-31.5, 1571.5, 75], [-34.5, 1573.5, 75]], [[-28.5, 1569, 73.6], [-32, 1566, 77]]]);
N("Auriculotemporal nerve", PD, 0.5, [[[-25.5, 1575.4, 69.6], [-29.5, 1573, 66], [-33.5, 1569.6, 60.5], [-37, 1568.5, 57.5]], [[-25.5, 1575.4, 69.6], [-26, 1571, 65], [-29, 1567.4, 59.5], [-37, 1568.5, 57.5]], [[-37, 1568.5, 57.5], [-46, 1568, 54.5], [-54.5, 1573, 53], out(1586, 54, 1.4), out(1598, 55, 3)]]);
N("Superficial temporal branches of auriculotemporal nerve", "Auriculotemporal nerve", 0.45, [[out(1598, 55, 3), out(1615, 57, 3), out(1632, 56, 3)], [out(1598, 55, 3), out(1612, 68, 3), out(1626, 76, 3)], [out(1615, 57, 3), out(1628, 44, 3), out(1640, 36, 3)]]);
N("Parotid branches of auriculotemporal nerve", "Auriculotemporal nerve", 0.25, [[[-46, 1568, 54.5], [-51, 1562, 56.5], [-54, 1555, 60]], [[-54.5, 1573, 53], [-58, 1566, 58], [-59, 1560, 64]]]);
gang("Submandibular ganglion", "Lingual nerve", [-17.2, 1516.6, 95.4], [1, 1.2, 1.8]);
N("Roots of submandibular ganglion", "Lingual nerve", 0.25, [[[-18.6, 1524.8, 98.6], [-18.6, 1521, 96], [-17.6, 1517.4, 94.8]], [[-15.6, 1522, 99.8], [-15.8, 1519.6, 98.2], [-16.8, 1517.2, 96.4]]]);

/* ---------- facial and lower cranial nerves ---------- */
const F7 = "Facial nerve (VII)";
gang("Geniculate ganglion", F7, [-43, 1585.2, 54.8], [1, 0.9, 1.3]);
N("Posterior auricular nerve", F7, 0.4, [[[-47.5, 1564.5, 45], [-53, 1563, 48.5], [-59.5, 1568, 47], out(1577, 40, 2.5), out(1586, 28, 2), out(1593, 14, 2), out(1597, 0, 2)]]);
N("Nerve to posterior belly of digastric and stylohyoid", F7, 0.35, [[[-47.5, 1563.6, 46], [-48, 1558, 46.5], [-47, 1552, 47]], [[-48, 1558, 46.5], [-43.5, 1551.5, 52]]]);
const M = { muscles: /masseter|^Buccinator|^Depressor anguli|^Mentalis|^Depressor labii/, bones: /^Mandible/ };
N("Marginal mandibular branch of facial nerve", F7, 0.45, [[[-54, 1561, 67], out(1546, 71, 1.4, M), out(1530, 76, 1.4, M), out(1518, 86, 1.4, M), out(1511, 98, 1.4, M), out(1510, 108, 1.4, M), frt(-24, 1514, 1.5, M), frt(-15, 1518, 1.5, M)]]);
const G9 = "Glossopharyngeal nerve (IX)", X = "Vagus nerve (X)";
N("Tympanic nerve and plexus", G9, 0.3, [[[-30.6, 1567, 43.8], [-31, 1570.5, 44.3], [-31.2, 1574, 45], [-34, 1576.6, 48], [-38, 1577.5, 50.5], [-39.5, 1581.5, 52]], [[-38, 1577.5, 50.5], [-40.5, 1579, 49.5]], [[-38, 1577.5, 50.5], [-37, 1580.5, 53]]]);
N("Lesser superficial petrosal nerve", G9, 0.3, [[[-39.5, 1581.5, 52], [-37.5, 1586, 58], top(-33, 62.5, 0.8), top(-28.5, 64, 0.8), [-25, 1578.5, 66], [-22.6, 1575.6, 66.6], [-21, 1573.6, 67]]]);
N("Superior laryngeal nerve", X, 0.45, [[[-26, 1545, 54], [-27, 1530, 55.5], [-26, 1516, 59], [-24.5, 1508, 62]]]);
N("Internal laryngeal nerve", "Superior laryngeal nerve", 0.4, [[[-24.5, 1508, 62], [-23.5, 1502, 67], [-19.5, 1499.5, 74], [-14.5, 1498.5, 80]]]);
N("External laryngeal nerve", "Superior laryngeal nerve", 0.3, [[[-24.5, 1508, 62], [-24, 1496, 65], [-22, 1482, 69], [-18.5, 1470, 74], [-13, 1464, 80]]]);
N("Recurrent laryngeal nerve", X, 0.45, [[[-17.8, 1384, 52.5], [-15.5, 1383.5, 52], [-13.6, 1388, 51.5], [-12, 1410, 50], [-11.5, 1430, 50.5], [-12.5, 1447, 53], [-14, 1458, 55.5], [-14.5, 1466, 58]]]);

/* ---------- cervical plexus and dorsal rami, p. 76 and the neck ---------- */
const CP = "Cervical plexus";
N("Lesser occipital nerve", CP, 0.45, [[[-33, 1488, 38], neck(1502, 32), neck(1522, 24), neck(1545, 15), neck(1562, 8), out(1582, 2, 2), out(1598, -4, 2)]]);
N("Great auricular nerve", CP, 0.55, [[[-33, 1484, 40], neck(1488, 47), neck(1505, 50), neck(1524, 52), neck(1540, 53, 5), neck(1553, 53, 6)], [neck(1524, 52), neck(1542, 45, 3), neck(1558, 40, 3)]]);
N("Transverse cervical nerve", CP, 0.45, [[[-32, 1480, 42], neck(1478, 52), neck(1480, 62), neck(1484, 72), [-31, 1488, 82], [-25, 1491, 92]], [neck(1484, 72), [-29, 1478, 83], [-21, 1472, 91]]]);
N("Supraclavicular nerves", CP, 0.45, [[[-33, 1476, 42], [-43, 1458, 50], [-47, 1430, 61], [-42, 1404, 74]], [[-43, 1458, 50], [-60, 1430, 54], [-66, 1404, 60]], [[-43, 1458, 50], [-72, 1440, 40], [-94, 1422, 30]]]);
N("Phrenic nerve", CP, 0.5, [[[-32, 1482, 50], [-36, 1466, 58], [-39, 1448, 64.5], [-37, 1428, 67], [-31, 1408, 66], [-25, 1388, 65]]]);
N("Ansa cervicalis", CP, 0.4, [[[-35, 1523.6, 53.2], [-37, 1514, 53], [-37.6, 1503, 52], [-37.6, 1491, 55.6], [-35, 1480, 61], [-32.6, 1470, 66], [-30, 1460, 70], [-28, 1454, 72]], [[-34, 1494, 43.5], [-41, 1488, 47.5], [-42.3, 1480, 54], [-40.5, 1470, 61.5], [-34, 1458, 71], [-28, 1454, 72]], [[-28, 1454, 72], [-22, 1452, 79]], [[-30, 1460, 70], [-25, 1466, 80]]]);
N("Greater occipital nerve", "Cervical nerves", 0.55, [[[-15.6, 1529, 24], [-20, 1530.6, 16], [-21, 1532, 6], [-19, 1534.4, -6], [-18, 1541, -18], bck(-19, 1558), bck(-22, 1578), bck(-26, 1600), bck(-30, 1625)], [bck(-22, 1578), bck(-34, 1596), bck(-44, 1612)]]);
N("Third occipital nerve", "Cervical nerves", 0.4, [[[-14.6, 1517, 35], [-21, 1513.6, 28], [-24, 1513, 20], [-20, 1514, 9], [-14, 1516, -3], [-12, 1519, -12], [-10, 1530, -20], bck(-8, 1548), bck(-8, 1565), bck(-9, 1582)]]);

/* ---------- arteries, pp. 67-78, 85, 115, 121, 129, 149 ---------- */
const EC = "External carotid artery", MX = "Maxillary artery", FA = "Facial artery", OA = "Ophthalmic artery", MM = "Middle meningeal artery";
A("Superior thyroid artery", EC, 0.8, [[[-29.5, 1489, 51], [-28, 1494, 57], [-26, 1490, 65], [-24, 1480, 72], [-20.5, 1471, 80], [-16, 1464, 85]]]);
A("Superior laryngeal artery", "Superior thyroid artery", 0.45, [[[-27.4, 1493.6, 60], [-22.5, 1497.6, 69], [-17.5, 1496.8, 77], [-13.5, 1496, 81]]]);
A("Lingual artery", EC, 0.95, [[[-31.4, 1499, 51], [-31, 1507, 55], [-28, 1510, 61], [-23, 1506, 67], [-15.5, 1505.5, 76], [-9.5, 1507, 87], [-6.8, 1511, 97]]]);
A("Deep lingual artery", "Lingual artery", 0.6, [[[-6.8, 1511, 97], [-6.2, 1518, 107], [-5.4, 1525, 117], [-4, 1530.5, 126]]]);
A("Dorsal lingual arteries", "Lingual artery", 0.4, [[[-14, 1505.4, 78], [-12.5, 1514, 79], [-9.5, 1523, 81], [-7, 1530, 84]], [[-10.5, 1506.6, 85], [-10, 1516, 87], [-8, 1526, 90]]]);
A("Sublingual artery", "Lingual artery", 0.45, [[[-6.8, 1511, 97], [-10, 1510, 104], [-11, 1510, 113], [-8, 1510, 121]]]);
A("Posterior auricular artery", EC, 0.7, [[[-41, 1553, 56], [-46.5, 1558, 48], [-54.5, 1561, 41.5], out(1566, 37), out(1578, 27), out(1590, 14, 3), out(1606, 4, 3)]]);
const TWIG = [0.6, 0.45, 0.42, 0.34, 0.42, 0.44, 0.34, 0.3, 0.55, 0.42, 0.36, 0.36, 0.36]; // the branches lie half sunk in the grooves of the bone
LINES.tree.forEach((l, i) => A(i < 8 ? "Anterior branch of middle meningeal artery" : "Posterior branch of middle meningeal artery", MM, TWIG[i], [l.filter((_, j) => j % 2 === 0 || j === l.length - 1).map((p) => land(p, TWIG[i] * 0.55))]));
// the third part of the maxillary artery: through the pterygomaxillary fissure into the pterygopalatine fossa, where its last branches arise
const PF = [-19.8, 1577.8, 91.4];
A(MX, EC, 1.6, [[[-43.5, 1559.5, 55.5], [-39.4, 1562, 59], [-37, 1564.8, 62.6], [-36.8, 1567.4, 67], [-37, 1570.6, 73], [-36.8, 1572.6, 78], [-34.6, 1574.6, 84.5], [-30.5, 1576, 88.5], [-25.5, 1577, 91], PF]]);
A("Middle meningeal artery", MX, 0.7, [[[-36, 1565, 62.8], [-32.5, 1565.8, 62.4], [-29.8, 1568.6, 61.8], [-29.4, 1574, 61.3], [-29.4, 1579.4, 61.3], ...LINES.stem.filter((_, j) => j > 3 && j % 4 === 0).map((p) => land(p, 0.45)), land(LINES.tree[0][0], 0.45)]]);
A("Accessory branch of middle meningeal artery", MM, 0.35, [[[-32.5, 1565.8, 62.4], [-29.5, 1569, 65], [-25.6, 1573, 66.4], [-25, 1578, 65.4], [-23.5, 1584, 65], [-22, 1590, 66]]]);
A("Posterior superior alveolar artery", MX, 0.45, [[[-33, 1575, 86], [-34, 1570.5, 90], [-32.6, 1566, 95.4], [-31, 1563, 98.8], [-28.5, 1560.5, 102], [-26.5, 1558.6, 106], [-26.5, 1558, 111]], [[-31, 1563, 98.8], [-27.5, 1559.5, 100], [-24.5, 1557, 102]]]);
A("Infra-orbital artery", MX, 0.85, [[PF, [-20.6, 1580.6, 93.2], [-23.5, 1581.6, 96], [-26.4, 1579, 99.4], [-28.9, 1575.2, 102.5], [-29.1, 1574.2, 107], [-29, 1573, 111.5], [-28.6, 1570.6, 118], [-27.6, 1565.6, 125.6], [-26.4, 1561, 128]]]);
A("Descending palatine artery", MX, 0.6, [[PF, [-19, 1574, 92.6], [-17.6, 1570, 94.4], [-16.4, 1565, 96.2]]]);
A("Artery of pterygoid canal", MX, 0.35, [[PF, [-17.6, 1578.9, 88.6], [-16.2, 1579, 84.5], [-15.2, 1579, 78], [-14.4, 1579.4, 71], [-13.6, 1580.6, 65.4]]]);
A("Sphenopalatine artery", MX, 0.7, [[PF, [-17, 1580.9, 91.7], [-13.7, 1582.6, 92], [-10.5, 1581.8, 90.2], [-7, 1580.4, 89.8]]]);
A("Posterior septal branches of sphenopalatine artery", "Sphenopalatine artery", 0.4, [[[-7.4, 1580.6, 89.9], [-4, 1579.6, 90.6], [-3, 1575.4, 93], [-3, 1568, 98]]]);
A("Posterior lateral nasal branches of sphenopalatine artery", "Sphenopalatine artery", 0.4, [[[-10.8, 1581.9, 90.3], [-11.8, 1578.8, 92], [-12, 1575, 95]]]);
A("Mental branch of inferior alveolar artery", "Inferior alveolar artery", 0.45, [[[-20.6, 1508.6, 119.4], [-21.4, 1510.6, 122], frt(-21.6, 1512.6, 1.2, { bones: /^Mandible/ }), frt(-19.8, 1516.5, 1.6, { bones: /^Mandible/ }), frt(-16.5, 1520, 2, { bones: /^Mandible/ })], [frt(-21.6, 1512.6, 1.2, { bones: /^Mandible/ }), frt(-17, 1512.6, 1.4, { bones: /^Mandible/ }), frt(-12.5, 1512.6, 1.6, { bones: /^Mandible/ })]]);
A("Zygomaticofacial artery", "Lacrimal artery", 0.35, [[[-42, 1600, 117], [-43.4, 1594, 115.4], [-42.8, 1586, 112.6], [-42.8, 1580.2, 111.6], [-46.4, 1576.8, 110.6], [-50.5, 1574.6, 109.6], [-52.8, 1573.4, 109.6], out(1570.4, 111.5, 0.8, { bones: /^Zygom/ }), out(1567, 114, 0.8, { bones: /^Zygom/ })]]);
A("Zygomaticotemporal artery", "Lacrimal artery", 0.35, [[[-42, 1600, 117], [-43.6, 1597, 113], [-44.5, 1592, 110.4]]]);
A("Anterior superior alveolar artery", "Infra-orbital artery", 0.35, [[[-27, 1571, 116], [-23, 1568.6, 124], [-18, 1565.6, 130], [-15, 1559, 134], [-11, 1555, 138]]]);
A("Lesser palatine arteries", "Descending palatine artery", 0.4, [[[-16.5, 1558, 98.6], [-16.6, 1547.6, 96.4], [-13, 1547.8, 89], [-9.5, 1548, 83]]]);
A("Deep auricular artery", MX, 0.35, [[[-43.2, 1560, 55.9], [-45, 1564, 57], [-47, 1568, 56.6], [-49.5, 1571.5, 56], [-52.3, 1574.3, 54.3], [-52.2, 1576.2, 52.3], [-48, 1576.2, 51.2], [-44, 1577.2, 50.4]]]);
A("Anterior tympanic artery", MX, 0.35, [[[-37.4, 1563.6, 61.9], [-36.2, 1568, 59.6], [-35.6, 1572, 58.2], [-36.8, 1576.3, 57.2], [-38.6, 1579.3, 57.2], [-39.8, 1581, 56.4], [-40.5, 1582.5, 54.5]]]);
A("Masseteric artery", MX, 0.45, [[[-37, 1574, 77], [-43, 1570.5, 80.5], [-47, 1560, 85], [-51, 1551, 87.5]]]);
A("Pharyngeal artery", MX, 0.35, [[PF, [-17, 1579.6, 88], [-13.5, 1579.6, 83], [-10, 1579, 78], [-9.2, 1576, 73], [-9, 1572, 69]]]);
A("Ascending palatine artery", FA, 0.5, [[[-34.6, 1522, 67], [-31.5, 1533, 64], [-25.5, 1550, 62.5], [-18.5, 1562, 65], [-12, 1558, 74], [-7, 1551.5, 82]]]);
A("Tonsillar branch of facial artery", FA, 0.45, [[[-34, 1522.4, 73], [-33, 1532, 75.5], [-27.5, 1540, 77.5], [-20.5, 1541, 78]]]);
A("Dorsal nasal artery", OA, 0.35, [[[-13, 1599.6, 108], [-14.4, 1603, 111], [-13.6, 1605, 118], [-12.4, 1604.8, 127], [-10.4, 1603, 138], [-7, 1596, 143], frt(-5, 1586, 1.4)]]);

/* ---------- veins, pp. 73, 86, 101, 115 ---------- */
const ptx = (y, z) => { const h = ray([-46, y, z], [1, 0, 0], { muscles: /pterygoid/ }); return [h ? -46 + h[0] - 1.1 : -26 - (86 - z) * 0.72, y, z]; };
const G = [65, 70, 75, 80, 85].map((z, i) => [1561, 1566, 1571, 1576].map((y, j) => ptx(y + ((i * 7 + j * 5) % 5) * 1.1 - 2.2, z + ((i * 5 + j * 3) % 4) * 1.2 - 1.8)));
const net = []; for (let i = 0; i < 5; i++) { net.push(G[i].filter((_, j) => (i + j) % 5 !== 4)); } for (let j = 0; j < 4; j++) net.push(G.map((c) => c[j])); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) net.push([G[i][j], G[i + 1][j + 1]]);
const bend = net.map((p, k) => p.flatMap((a, i) => { const b = p[i + 1]; if (!b) return [a]; const s = Math.sin(k * 7.3 + i * 3.1) * 1.5, c = Math.cos(k * 4.7 + i * 5.9) * 1.5; return [a, [(a[0] + b[0]) / 2 - 0.4, (a[1] + b[1]) / 2 + s, (a[2] + b[2]) / 2 + c]]; }));
V("Pterygoid venous plexus", "Maxillary veins", 0.6, bend);
V("Emissary vein of foramen ovale", "Pterygoid venous plexus", 0.45, [[G[1][3], [-29, 1575.5, 70.5], [-25.4, 1576, 65.8], [-23, 1583, 66.5], [-17.5, 1591, 73]]]);
V("Communicating vein to inferior ophthalmic vein", "Pterygoid venous plexus", 0.45, [[G[4][3], [-29, 1580, 93], [-31, 1584, 101], [-30, 1587, 104]]]);
V("Sphenoparietal sinus", "Cavernous sinus", 1, [[[-47, 1612, 88], [-36, 1609.5, 85], [-23, 1608.5, 80.5], [-15, 1602, 77]]]);
V("Supratrochlear vein", "Facial vein", 0.6, [[frt(-9, 1660, 1.6), frt(-8.5, 1640, 1.6), frt(-9, 1622, 1.6), frt(-11, 1609, 2)]]);
V("Supraorbital vein", "Facial vein", 0.6, [[frt(-32, 1660, 1.6), frt(-28, 1640, 1.6), frt(-24, 1621, 1.6), frt(-17, 1613, 2), frt(-11, 1609, 2)]]);
V("Deep lingual vein", "Lingual vein", 0.6, [[[-5, 1529, 127], [-8, 1521, 117], [-13, 1511, 106], [-15.5, 1509, 92], [-17.6, 1510.6, 80], [-24.5, 1513, 72], [-29.5, 1518, 66.5], [-33.6, 1523.6, 63]]]);

/* ---------- muscles, pp. 64, 113, 119, 125, 143 ---------- */
const TM = "Muscles of tongue", SPM = "Muscles of soft palate";
Mu("Styloglossus muscle", TM, [2.6, 1.1], [[[-40, 1551, 55.5], [-35.5, 1543, 63], [-27, 1534.5, 74], [-18.5, 1531, 88], [-15.6, 1530, 102], [-12.5, 1531, 116]]]);
Mu("Palatoglossus muscle", TM, [2.4, 1], [[[-5, 1549, 87], [-13, 1547, 85], [-18, 1539, 84.5], [-17.6, 1530, 87], [-15, 1525, 90]]]);
Mu("Tensor palati muscle", SPM, [4.2, 0.9], [[[-22.5, 1573.5, 68], [-20, 1566, 74], [-17, 1558, 80.5], [-15.2, 1551.2, 85]], [[-15.2, 1551.2, 85], [-13, 1549.4, 87.5], [-7, 1550.5, 90], [-2, 1551, 91]]]);
Mu("Levator palati muscle", SPM, [2.4, 1.4], [[[-24, 1573, 55.5], [-19, 1567, 62.5], [-13.5, 1560, 70], [-7.5, 1553.5, 78], [-1.5, 1550.5, 82]]]);
Mu("Musculus uvulae", SPM, [1.1, 0.8], [[[-1.2, 1552.8, 92], [-1.3, 1553, 82], [-1.3, 1549, 73], [-1.1, 1542.5, 69.5]]]);
Mu("Salpingopharyngeus muscle", "Pharyngeal muscles", [1.6, 0.8], [[[-9.5, 1574, 67.5], [-11, 1562, 65], [-13.5, 1542, 61], [-15, 1520, 58], [-15.5, 1500, 56]]]);
Mu("Tensor tympani muscle", "Muscles of auditory ossicles", [0.9, 0.9], [[[-25, 1578.6, 62], [-31, 1581, 57], [-37.5, 1583.5, 52.2]], [[-37.5, 1583.5, 52.2], [-39.6, 1583.2, 50.6]]]);
Mu("Pterygomandibular raphe", "Pharyngeal muscles", [1.3, 0.5], [[[-14.6, 1550.5, 85.5], [-18.5, 1541, 91], [-24.5, 1528.5, 95.5]]], { col: "#e4d8c4" });

/* ---------- lymphoid tissue and spaces, pp. 97, 130, 137 ---------- */
const tg = (x, z) => 1565 - need(ray([x, 1565, z], [0, -1, 0], { organs: /^Tongue/ }), `tongue ${x} ${z}`);
blob("organs", "Nasopharyngeal tonsil", "Waldeyer's ring", [0, 1564, 61], [7, 2.4, 5], { mid: 1, col: "#d3726f" });
blob("organs", "Tubal tonsil", "Waldeyer's ring", [-9.5, 1573, 66.5], [1.6, 2.4, 2], { col: "#d3726f" });
blob("organs", "Lingual tonsil", "Waldeyer's ring", [-5.5, tg(-5.5, 84), 84], [5, 1.4, 4], { col: "#d3726f" });
blob("bones", "Maxillary sinus", "Maxilla", [-26.5, 1564.5, 110], [9, 8, 11], { col: "#a9cfd6" });
blob("brain", "Diaphragma sellae", "Cranial dura", [0, 1601.8, 69], [8.5, 0.5, 6], { mid: 1, col: "#b9c3cf" });
add("brain", "Falx cerebelli", "Cranial dura", [4, 0.4], [[[0, 1580, -17.5], [0, 1572, -14], [0, 1564, -8.5], [0, 1558, -3]]], { mid: 1, col: "#b9c3cf", flat: [0, 0.6, 1] });

/* ---------- second page-by-page check: what the book names and was still missing ---------- */
// companion vessels run beside a vessel or nerve that is already there: same course, moved by a millimetre or two
const cp = (k, n, g, of, d) => list.push({ k, n, g, copy: of, d });
cp("veins", "Transverse facial vein", "Retromandibular vein", ["arteries|Transverse facial artery"], [-0.4, -2, 0]);
cp("veins", "Inferior alveolar vein", "Maxillary veins", ["arteries|Inferior alveolar artery"], [0, -1.3, -1.3]);
cp("veins", "Mental vein", "Inferior alveolar vein", ["arteries|Mental branch of inferior alveolar artery"], [0, -1.4, 0.3]);
cp("veins", "Deep temporal veins", "Maxillary veins", ["arteries|Anterior deep temporal artery", "arteries|Posterior deep temporal artery"], [-0.6, 0, -2]);
cp("veins", "Sphenopalatine vein", "Maxillary veins", ["arteries|Sphenopalatine artery"], [0, -1.4, 0]);
cp("veins", "Sublingual vein", "Lingual vein", ["arteries|Sublingual artery"], [0, -1.6, 0]);
cp("arteries", "Middle superior alveolar artery", "Infra-orbital artery", ["nerves|Middle superior alveolar nerve"], [0, -1, 0.3]);
cp("arteries", "Palpebral branches of infra-orbital artery", "Infra-orbital artery", ["nerves|Palpebral branches of infraorbital nerve"], [0.8, 0, 0.4]);
cp("arteries", "Nasal branches of infra-orbital artery", "Infra-orbital artery", ["nerves|Nasal branches of infraorbital nerve"], [0, -1, 0.4]);
cp("arteries", "Labial branches of infra-orbital artery", "Infra-orbital artery", ["nerves|Labial branches of infraorbital nerve"], [1, 0, 0.4]);

cp("arteries", "Zygomaticotemporal artery", "Lacrimal artery", ["nerves|Zygomaticotemporal nerve"], [0, 0, -0.9]);
A("Stylomastoid artery", "Posterior auricular artery", 0.4, [[[-47.5, 1557, 49], [-47.5, 1563, 46], [-47, 1568.5, 43], [-46.5, 1575, 43]]]);
N("Nerve to stapedius", "Facial nerve (VII)", 0.25, [[[-44.8, 1576.5, 42.4], [-43.6, 1577.6, 43.6], [-43, 1578.6, 44.8]]]);
Mu("Stapedius muscle", "Muscles of auditory ossicles", [0.7, 0.7], [[[-42.6, 1577.6, 42.6], [-43, 1578.8, 44.6], [-43.6, 1580, 46.6]]]);
N("Auricular branch of vagus nerve", "Vagus nerve (X)", 0.35, [[[-27.8, 1566.5, 44.5], [-29.4, 1563.6, 41.4], [-35, 1564, 41.5], [-42, 1567, 41.5], [-49, 1570.5, 41], [-54, 1572.5, 41.4], [-57, 1574.1, 42.6], [-59, 1576, 41.6]]]);
V("Mastoid emissary vein", "Emissary veins", 0.7, [[[-51, 1578, 17], [-54, 1576.5, 13], out(1575, 9, 0.8), out(1569, 6, 1), out(1562, 4, 1)]]);
V("Posterior condylar emissary vein", "Emissary veins", 0.7, [[[-35, 1572, 36.6], [-30, 1567, 35], [-26.5, 1566, 29], [-23.6, 1561.5, 23.5], [-23.5, 1555, 18.5], [-24, 1549, 15]]]);
{ const q = bck(-7.5, 1682, 1); V("Parietal emissary vein", "Emissary veins", 0.5, [[[-1.5, 1679, q[2] + 9], [-5.5, 1681, q[2] + 5], q, bck(-9.5, 1675, 1), bck(-11, 1666, 1)]]); }
Mu("Auricularis superior muscle", "Auricular muscles", [6, 0.5], [[out(1632, 42, 2), out(1620, 42, 2.4), out(1606, 43, 4)]], { flat: [0, 0, 1] });
Mu("Auricularis anterior muscle", "Auricular muscles", [3.5, 0.5], [[out(1607, 72, 2.2), out(1602, 63, 3), out(1597, 55, 4)]], { flat: [0, 1, 0] });
Mu("Auricularis posterior muscle", "Auricular muscles", [2.6, 0.5], [[out(1582, 16, 1.5), out(1582, 24, 2.4), out(1582, 32, 4)]], { flat: [0, 1, 0] });
Mu("Palatine aponeurosis", "Muscles of soft palate", [9, 0.4], [[[0, 1549, 95], [0, 1547.6, 91], [0, 1545.6, 86]]], { mid: 1, flat: [1, 0, 0], col: "#e4d8c4" });
blob("organs", "Buccal pad of fat", "Cheek", [-37, 1547, 105], [4, 10, 8], { col: "#e8c75a" });
/* ---------- corrections: courses that ran into bone or hung loose ---------- */
N("Facial nerve (VII)", "Cranial nerves", 0.75, [[[-5, 1580, 38], [-10, 1579.5, 39.5], [-16, 1580.4, 42], [-22, 1582.6, 42.8], [-28, 1584.6, 43.6], [-33.5, 1585.2, 44.6], [-38, 1586.4, 50], [-42.4, 1585.6, 54.4], [-44.2, 1585, 52.2], [-45.2, 1583.4, 49.2], [-46.2, 1580.4, 45.8], [-46.8, 1576, 43.6], [-46.8, 1571, 42.8], [-46.7, 1567.6, 42.8]]]);
// in the neck beside the pharynx, behind the digastric, then into the carotid canal, forward in it and up over the foramen lacerum
A("Internal carotid artery", "Right common carotid artery", 2.1, [[[-33.9, 1509, 54.5], [-32.2, 1518, 53.5], [-29.8, 1526, 52.5], [-28.3, 1532, 52.4], [-27.6, 1540, 53], [-27.8, 1548, 53.4], [-28.6, 1557, 52], [-30, 1565, 49.8], [-31, 1572, 48.4], [-30.2, 1576, 49], [-27, 1577.4, 51.4], [-23, 1577.8, 54.6], [-19.4, 1578.6, 57.6], [-16, 1580.4, 60], [-13.9, 1583.4, 62.2], [-13.1, 1587.8, 64.8], [-13.1, 1592.6, 69.5], [-12.9, 1596, 74], [-12.2, 1599, 76], [-11, 1601.6, 75.6], [-11.3, 1604.2, 76]]], { rad: [2.6, 2.4, 2.2, 2.1, 2, 2, 2, 2, 2, 1.9, 1.9, 1.9, 1.9, 1.9, 1.9, 1.9, 1.9, 1.9, 1.8, 1.6, 1.6] });
A("Subclavian artery", "Systemic arteries", 2.6, [[[-22, 1402, 62], [-27, 1411, 59.5], [-34, 1417.5, 56], [-42, 1419.5, 52.5], [-52, 1415, 50], [-62, 1407, 50]]], { rad: [2.8, 2.8, 2.7, 2.6, 2.5, 2.4] });
A("Thyrocervical trunk", "Subclavian artery", 1.1, [[[-41.6, 1419.5, 53], [-41.5, 1426, 54.2], [-41.4, 1432, 54.3]]]);
A("Costocervical trunk", "Subclavian artery", 0.8, [[[-45.5, 1418.5, 51.4], [-47, 1422, 47], [-47, 1421.4, 43.2]]]);
A("Anterior communicating artery", "Cerebral arterial circle", 0.8, [[[-4.6, 1610, 88.6], [0, 1610.4, 88.8], [4.6, 1610, 88.6]]], { mid: 1 });
N("Vestibulocochlear nerve (VIII)", "Cranial nerves", 0.9, [[[-15, 1578.8, 39.6], [-22, 1580.8, 41.8], [-28, 1582.8, 43]]]);
N("Cochlear nerve", "Vestibulocochlear nerve (VIII)", 0.5, [[[-28, 1582.8, 43], [-33, 1581.8, 45], [-37, 1580.4, 49], [-39.6, 1580, 52.6]]]);
N("Vestibular nerve", "Vestibulocochlear nerve (VIII)", 0.5, [[[-28, 1582.8, 43], [-33, 1583.4, 44], [-37, 1583.4, 46], [-39.5, 1583, 47.6]], [[-33, 1583.4, 44], [-36.6, 1586, 45.4]], [[-33, 1583.4, 44], [-36.5, 1581, 44.6]]]);
N("Nervus intermedius", "Facial nerve (VII)", 0.3, [[[-6, 1578.8, 38], [-13, 1579.6, 39.8], [-22, 1581.8, 42.2], [-28, 1583.8, 43.2], [-33.5, 1584.6, 44.4]]]);
N("Meningeal branch of maxillary nerve", V2, 0.3, [[[-16.8, 1592, 73], top(-24, 74, 0.9), top(-33, 77, 0.9), top(-42, 77, 0.9), inn(1594, 78), inn(1604, 80)]]);
const IJ = "Internal jugular vein";
V("Posterior auricular vein", "External jugular vein", 0.7, [[[-59.4, 1568, 42], [-59, 1558, 45], [-56, 1547, 49], [-53, 1539, 51.5], [-51, 1533, 52], [-49.5, 1530, 52]]]);
V("Sphenopalatine vein", "Maxillary veins", 0.5, [[[-19.8, 1576.4, 91.4], [-25, 1575.4, 90], G[4][3]]]);
V("Sublingual vein", "Lingual vein", 0.45, [[[-6.8, 1509.4, 97], [-10.5, 1509, 95.5], [-15, 1509, 93]]]);
V("Transverse facial vein", "Retromandibular vein", 0.6, [[[-65, 1577, 56.4], [-63.4, 1579.5, 59.6], [-61.4, 1583, 63]], [[-61, 1576, 67.5], [-61.4, 1580, 64.5], [-60.6, 1583.5, 62.6]]]);
V("Lingual vein", IJ, 0.9, [[[-32, 1527, 61], [-33.6, 1525, 63], [-35.8, 1522.6, 65.4]]]);
V("Common facial vein", IJ, 1.1, [[[-34.4, 1530, 63.4], [-35.8, 1525.5, 65.8], [-37.2, 1519, 65.6], [-37.9, 1512.5, 60.4], [-37.4, 1507.5, 53.6], [-35, 1505, 48.5]]]);
V("Superior thyroid vein", IJ, 0.8, [[[-17, 1461.6, 64], [-22, 1467, 68], [-26.6, 1473, 67.4], [-30, 1477.4, 63.4], [-33, 1478, 59], [-36, 1477, 55.6]]]);
V("Anterior jugular vein", "External jugular vein", 0.7, [[[-36.2, 1417, 69.4], [-39.5, 1418.6, 67], [-43, 1423, 64.4]]]);
/* ---------- third check: every vessel and nerve starts from its parent and goes through its own opening ---------- */
N("Chorda tympani", F7, 0.3, [[[-46.8, 1572, 42.8], [-47.4, 1576.5, 44.5], [-47.2, 1581, 47.5], [-45.5, 1583.6, 50.5], [-42.8, 1583.3, 54], [-40.6, 1581, 56.6], [-38.6, 1579, 57.7], [-36.6, 1576.4, 58], [-34.4, 1573, 59.2], [-33, 1570, 61.8], [-31.4, 1566, 66], [-29.8, 1562, 69.5]]]);
N("Mental nerve", "Inferior alveolar nerve", 0.55, [[[-21.2, 1507.1, 111.6], [-21, 1506.5, 116], [-21, 1508.5, 120], [-21.4, 1510.4, 122]]]);
N("Buccal branches of facial nerve", F7, 0.4, [[[-55, 1563.8, 68.2], [-57.6, 1564.8, 73.4], [-59.6, 1565.8, 78]]]);
// out of the hypoglossal canal, down between the internal carotid and the jugular vein, forward across both carotids
N("Hypoglossal nerve (XII)", "Cranial nerves", 0.6, [[[-17.4, 1559, 40.2], [-20.9, 1559.6, 46], [-25, 1556, 48.6], [-29.6, 1551.4, 50.6], [-31, 1546, 51.4], [-30.8, 1539, 51], [-32.4, 1530, 52], [-35, 1523.6, 53.2], [-37.2, 1519, 57], [-37, 1517.4, 59.5], [-33.4, 1515.7, 62.7], [-30.6, 1514.9, 64], [-27.6, 1514.3, 65.8], [-24.8, 1513.6, 67.9], [-22, 1513.1, 70], [-19.6, 1513.9, 71.8], [-19.2, 1517, 74.6], [-19.7, 1519.2, 77.2], [-20, 1521.3, 80.4], [-20.3, 1523.1, 83.8], [-20.4, 1524, 85.5]], [[-20.6, 1524.8, 84.6], [-22, 1527.4, 85], [-23.6, 1529.3, 85.6]]]);
V("Internal jugular vein", "Systemic veins", 2.6, [[[-36.2, 1563.5, 46.6], [-35.2, 1555, 48.4], [-33.4, 1545, 50.2], [-32.7, 1535, 48.2], [-32.6, 1525, 47.4], [-33, 1515, 47], [-33.7, 1505, 47], [-35.6, 1495, 47.6], [-37.6, 1485, 51], [-36.4, 1475, 55.6], [-34, 1463, 61.4], [-31.8, 1454, 67], [-29.9, 1445, 71.6], [-29.3, 1441, 72]]], { rad: [1.6, 1.9, 2.4, 2.6, 2.8, 3, 3.2, 3.4, 3.6, 3.8, 3.9, 4, 4.1, 4.2] });
// the dural sinuses lie in their grooves; the right transverse and sigmoid sinuses are the larger ones
{ const [TS, SS, SP, IP] = LINES.grooves, on = (l, o) => l.map((p) => land(p, o)), ts = on(TS, 1.9), crest = (y, o) => { let z = 100; while (z < 140 && bony([0, y, z]) < 0) z += 0.2; return [0, y, z - o]; };
  blob("veins", "Confluence of sinuses", "Dural venous sinuses", [0, 1582.8, -21.2], [3.7, 2.9, 2.6], { mid: 1 });
  V("Transverse sinus", "Sigmoid sinus", 2.6, [[[-0.6, 1582.8, -21.2], ...ts.slice(1, 10)]], { rad: [2.7, 2.6, 2.6, 2.6, 2.6, 2.6, 2.6, 2.6, 2.7, 2.8], lr: 0.78 });
  V("Sigmoid sinus", "Dural venous sinuses", 2.7, [[...ts.slice(9, 16), [-32.4, 1566, 36.6], [-30.8, 1563.8, 41.4], [-33.4, 1563, 45], [-36.2, 1563.5, 46.6]]], { rad: [2.8, 2.9, 2.9, 2.8, 2.8, 2.7, 2.6, 2.5, 2.2, 1.9, 1.7], lr: 0.82 });
  V("Superior sagittal sinus", "Confluence of sinuses", 2.6, [[[0, 1583.4, -21.6], ...on(SS.slice(1), 1.5), crest(1635, 1), crest(1621, 0.8), [0, 1608, 121.4], [0, 1604.6, 120.6]].map((p) => [0, p[1], p[2]])], { mid: 1, rad: [2.8, 2.8, 2.8, 2.7, 2.7, 2.6, 2.5, 2.4, 2.3, 2.2, 2, 1.8, 1.7, 1.5, 1.3, 1.2, 1.1, 0.9, 0.8, 0.6, 0.5] });
  V("Superior petrosal sinus", "Transverse sinus", 0.9, [[ts[9], land([-55, 1594, 14], 0.8), ...on(SP, 0.7), [-17.4, 1589.4, 56], [-13.8, 1592.4, 60.4]]]);
  V("Inferior petrosal sinus", "Dural venous sinuses", 1.2, [[[-12.6, 1590, 60.4], ...on(IP.slice(0, 3), 0.8), land([-18.6, 1573.6, 45.6], 0.8), land([-23.6, 1569.4, 43.6], 0.8), [-27.4, 1565.4, 42.6], [-31, 1563, 43.4]]]); }
V("Straight sinus", "Confluence of sinuses", 1.2, [[[0, 1609.4, 25], [0, 1612.8, 17], [0, 1613, 8], [0, 1608.4, -1], [0, 1601.2, -9], [0, 1592.4, -17], [0, 1584, -22.4]]], { mid: 1 });
V("Occipital sinus", "Confluence of sinuses", 0.8, [[[0, 1583.4, -22.6], [0, 1578, -18.6], [0, 1574, -16], [0, 1568, -11], [0, 1563.4, -4.4], [0, 1560.6, 1.2]]], { mid: 1 });
V("Pterygoid venous plexus", "Maxillary veins", 0.6, [[[-42, 1555.4, 61], [-40.6, 1558, 62.6], [-39.6, 1561, 64.4]]]);
V("Supraorbital vein", "Facial vein", 0.45, [[frt(-24, 1621, 1.6), [-21.4, 1614, 134.6], [-18.6, 1611.6, 131], [-16, 1610.6, 128]]]);

A("Greater palatine artery", "Descending palatine artery", 0.35, [[[-5.4, 1545, 129.4], [-3.4, 1545.8, 127.6], [-1.4, 1546.8, 126], [-0.7, 1549.5, 125.6], [-0.9, 1554, 124]]]);
// Stretches of the base model laid along the opening or groove they belong to: [layer|name, where it ran, where it runs, reach]
export const RELAY = [
  ["arteries|Occipital artery", [[-43, 1554, 56], [-46, 1558.5, 48], [-47, 1560, 43], [-49, 1563, 38], [-50, 1565, 33], [-53, 1567, 27], [-57, 1571, 21], [-58, 1573, 17], [-58, 1575, 10], [-57, 1577, 4], [-54, 1581, -2]], [[-43, 1554, 56], [-45.4, 1557.6, 48], [-45.6, 1558.4, 43], [-45.4, 1559, 37.6], [-45.4, 1559.4, 32.6], [-46.4, 1559.7, 27], [-48.2, 1562, 21], [-49.8, 1564.4, 17], [-52.6, 1568.5, 10], [-54.6, 1573.6, 4], [-54, 1581, -2]], 6],
  ["arteries|Vertebral artery", [[-31, 1551, 38], [-31, 1553.6, 34], [-29, 1552, 33], [-26, 1552, 28], [-22, 1552, 25], [-19, 1552, 24], [-17, 1553, 23], [-16, 1554.5, 25], [-15, 1557, 27]], [[-31, 1551, 38], [-30.4, 1551, 34.4], [-28.6, 1549.4, 32.4], [-25.6, 1547.8, 29], [-22, 1547, 26.4], [-19, 1546.3, 22.8], [-17, 1548, 21.8], [-16, 1551.6, 23.8], [-15, 1557, 27]], 4.6],
  ["arteries|Ophthalmic artery", [[-11, 1603, 76], [-11, 1602, 81], [-12, 1601.4, 84], [-14, 1601, 87]], [[-11, 1603, 76], [-10.4, 1603.8, 80.6], [-12, 1602.2, 84], [-14, 1601, 87]], 3],
  ["nerves|Lingual nerve", [[-28, 1533, 80], [-25, 1528, 83], [-23, 1525, 86], [-20, 1522, 88], [-17, 1521, 89], [-14, 1520, 92], [-11, 1520, 95], [-9, 1521, 99], [-9, 1523, 105]], [[-28, 1533, 80], [-25.2, 1531, 85], [-23.3, 1529.6, 90.5], [-21.4, 1528, 95.5], [-19.2, 1525.4, 98.6], [-16, 1522.8, 99.8], [-12.5, 1521.4, 100.8], [-10.4, 1521.6, 103], [-9, 1523, 105]], 6],
];

// the loops of the cervical plexus (C2 to C4), behind the internal jugular vein, and the roots its nerves lacked
N(CP, "Cervical nerves", 0.55, [[[-25, 1528, 29], [-29.5, 1523, 32.5], [-31, 1516, 37.5], [-29, 1511.6, 42], [-25, 1514, 47]], [[-29, 1511.6, 42], [-31.4, 1505.5, 39.6], [-31, 1499, 40.4], [-27, 1497.6, 43], [-24, 1499, 45]]]);
N("Lesser occipital nerve", CP, 0.4, [[[-31, 1499, 40.4], [-32.6, 1494, 38.6], [-33.2, 1488.4, 38]]]);
N("Great auricular nerve", CP, 0.4, [[[-31, 1499, 40.4], [-33, 1492, 41], [-34, 1485.2, 43]]]);
N("Transverse cervical nerve", CP, 0.4, [[[-27, 1497.6, 43], [-30, 1489, 43], [-32, 1479.2, 44]]]);
N("Supraclavicular nerves", CP, 0.4, [[[-27, 1497.6, 43], [-31, 1486, 41.6], [-34, 1474.6, 43]]]);
N("Phrenic nerve", CP, 0.4, [[[-24, 1499, 45], [-28.6, 1491, 47.4], [-33, 1480.6, 50.8]]]);
N("Ansa cervicalis", CP, 0.35, [[[-31, 1499, 40.4], [-34, 1496, 42], [-36, 1493, 44]]]);
/* ---------- fourth check: the pages of the course plan, name by name ---------- */
const sheet = (k, n, g, t, rows, o = {}) => list.push({ k, n, g, rows, t, ...o }); // a thin sheet through a grid of points
const shell = (k, n, g, of, d, o = {}) => list.push({ k, n, g, shell: [of, d, o.keep, o.near, o.r], ...o }); // a skin d mm off the surface of parts that are already there
const beads = (k, n, g, r, pts, o = {}) => pts.forEach((c) => blob(k, n, g, c, Array.isArray(r) ? r : [r, r, r], { q: [8, 6], ...o }));
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), mixed = (a, b, t) => a.map((v, e) => v + (b[e] - v) * t);
const line = (n, i = 0) => list.filter((x) => x.n === n && x.paths).flatMap((x) => x.paths)[i];
const egg = (c, r) => (p) => 1 - Math.hypot((p[0] - c[0]) / r[0], (p[1] - c[1]) / r[1], (p[2] - c[2]) / r[2]); // > 0 inside the ellipsoid
// even steps along a smooth line
const run = (P, step) => { const at = (i) => P[i] || (i < 0 ? P[0].map((v, e) => 2 * v - P[1][e]) : P[P.length - 1].map((v, e) => 2 * v - P[P.length - 2][e])), S = []; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < 24; j++) { const u = j / 24, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; S.push(b.map((v, e) => 0.5 * (2 * v + (c[e] - a[e]) * u + (2 * a[e] - 5 * v + 4 * c[e] - d[e]) * u * u + (3 * v - a[e] - 3 * c[e] + d[e]) * u * u * u))); } S.push(P[P.length - 1]); const out = [S[0]]; let l = 0; for (let i = 1; i < S.length; i++) { l += dist(S[i], S[i - 1]); if (l >= step) { out.push(S[i]); l = 0; } } if (l > step * 0.4) out.push(S[S.length - 1]); return out; };
// a net of fine nerves round a vessel: n threads each way, R mm from its middle (a number, or one for every given point), a turn every pitch mm
const wide1 = (P, R, c) => { let b = 1e9, w = R[0]; for (let i = 0; i < P.length - 1; i++) { const l = dist(P[i], P[i + 1]) || 1, u = Math.max(0, Math.min(1, c.reduce((s, v, e) => s + (v - P[i][e]) * (P[i + 1][e] - P[i][e]), 0) / l / l)), m = dist(c, mixed(P[i], P[i + 1], u)); if (m < b) { b = m; w = R[i] + (R[i + 1] - R[i]) * u; } } return w; };
const wind = (P, R, n = 2, pitch = 9) => { const C = run(P, 1.5); let ref = [1, 0, 0]; const F = C.map((c, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], l = dist(a, b), t = b.map((v, e) => (v - a[e]) / l), d = ref[0] * t[0] + ref[1] * t[1] + ref[2] * t[2], u = ref.map((v, e) => v - t[e] * d), m = Math.hypot(...u); ref = u.map((v) => v / m); return [c, ref, [t[1] * ref[2] - t[2] * ref[1], t[2] * ref[0] - t[0] * ref[2], t[0] * ref[1] - t[1] * ref[0]]]; });
  return [1, -1].flatMap((s) => [...Array(n)].map((_, j) => F.map(([c, u, w], i) => { const a = s * ((i * 1.5 * 2 * Math.PI) / pitch) + (j / n) * 2 * Math.PI + (s < 0 ? 0.7 : 0), r = Array.isArray(R) ? wide1(P, R, c) : R; return c.map((v, e) => v + (u[e] * Math.cos(a) + w[e] * Math.sin(a)) * r); }))); };

// the five branches of the middle meningeal artery, p. 69
const twigs = LINES.tree.flat(), by = (p) => twigs.reduce((a, b) => (dist(b, p) < dist(a, p) ? b : a)), dural = (...P) => P.map((p, i) => land(i ? p : by(p), 0.3));
A("Meningeal branches of middle meningeal artery", MM, 0.26, [dural([-50, 1611, 85], [-47, 1618, 92], [-43, 1624, 98], [-38, 1628, 103]), dural([-53, 1639, 95], [-49, 1644, 101], [-44, 1647, 106], [-39, 1648, 110]), dural([-42, 1668, 92], [-36, 1672, 95], [-29, 1674, 98]), dural([-53, 1656, 85], [-47, 1659, 92], [-42, 1658, 99]), dural([-61, 1642, 75], [-63, 1644, 68], [-65, 1643, 60]), dural([-60, 1661, 52], [-57, 1670, 44], [-51, 1678, 38]), dural([-64, 1650, 51], [-67, 1646, 41], [-68, 1643, 33]), dural([-66, 1622, 9], [-66, 1616, 2], [-63, 1612, -6]), dural([-64, 1652, 9], [-61, 1660, 12], [-56, 1669, 12]), dural([-58, 1634, -9], [-55, 1626, -17], [-49, 1620, -24]), dural([-64, 1618, 54], [-66, 1626, 50], [-68, 1633, 47]), dural([-61, 1611, 2], [-57, 1605, -6], [-51, 1602, -13]), dural([-46, 1683, 46], [-38, 1690, 42], [-28, 1695, 40]), dural([-52, 1680, 30], [-46, 1686, 22], [-38, 1690, 14]), [land(LINES.stem[Math.floor(LINES.stem.length * 0.45)], 0.35), top(-37, 75, 0.35), top(-33.5, 81, 0.35), top(-32, 87, 0.35)]]);
A("Cranial branches of middle meningeal artery", MM, 0.24, [[-52, 1605, 81], [-52, 1618, 84], [-61, 1642, 75], [-60, 1655, 67], [-56, 1667, 59], [-53, 1639, 95], [-50, 1650, 96], [-49, 1666, 82], [-60, 1661, 52], [-55, 1674, 38], [-64, 1650, 51], [-61, 1664, 28], [-61, 1602, 49], [-66, 1610, 27], [-66, 1622, 9], [-52, 1642, -17], [-70, 1629, 27], [-60, 1660, 3], [-64, 1618, 54], [-48, 1657, 97]].map(by).map((p, i) => { const s = i % 2 ? 1 : -1; return [land(p, 0.3), land([p[0], p[1] + 0.8, p[2] + 0.7 * s], -0.7), land([p[0], p[1] + 1.9, p[2] + 1.5 * s], -1.7), land([p[0], p[1] + 2.6, p[2] + 2.6 * s], -2.4)]; }));
A("Ganglionic branches of middle meningeal artery", MM, 0.28, [[[-29.8, 1580.4, 62], [-27.4, 1582.2, 61.2], [-24, 1584.4, 60], [-20.6, 1586, 59]], [[-26, 1583, 60.8], [-23.6, 1585.6, 58.6], [-20.6, 1587.2, 57]]]);
A("Tympanic branch of middle meningeal artery", MM, 0.3, [[[-30.4, 1580.6, 62.2], top(-33.6, 61.4, 0.5), top(-37, 59.4, 0.5), [-39.6, 1585, 57.4], [-40.8, 1583.4, 54.4], [-41, 1581.8, 52]]]);
A("Orbital branch of middle meningeal artery", MM, 0.32, [[land(by([-50, 1611, 85]), 0.3), land([-45.6, 1611, 89.6], 0.4), land([-40, 1609.6, 93], 0.4), land([-35, 1607.8, 95], 0.4), [-31.6, 1606, 95.4], [-28.4, 1604.7, 96.2], [-27.9, 1604.2, 98.4], [-29.6, 1604.3, 100.6]]]);
// beside the artery, on its outer side, down through the foramen spinosum to the pterygoid plexus
const beside = (l, d) => l.filter((_, j) => j % 2 === 0 || j === l.length - 1).map((p, i, L) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], m = dist(a, b) || 1, t = b.map((v, e) => (v - a[e]) / m), q = land(p, 1), n = q.map((v, e) => v - land(p, 0)[e]); return land([p[0] + (t[1] * n[2] - t[2] * n[1]) * d, p[1] + (t[2] * n[0] - t[0] * n[2]) * d, p[2] + (t[0] * n[1] - t[1] * n[0]) * d], 0.3); });
V("Middle meningeal veins", "Pterygoid venous plexus", 0.42, [[...beside(LINES.tree[0], 1.3).reverse(), ...beside(LINES.stem.filter((_, j) => j % 3 === 0), 1.2).reverse(), [-30.6, 1579.6, 60.6], [-30.6, 1574, 61], [-31.4, 1569.6, 63.6], G[0][2]], beside(LINES.tree[8], 1.2).reverse(), beside(LINES.tree[1], 1.1).reverse(), beside(LINES.tree[9], 1.1).reverse()]);

// inferior alveolar artery, suprahyoid, labyrinthine, posterior spinal and ascending pharyngeal arteries
const IAA = "Inferior alveolar artery";
A("Dental branches of inferior alveolar artery", IAA, 0.28, [[[-33.8, 1525, 92.6], [-31.6, 1522.8, 92.8], [-29.5, 1521.4, 92.8]], [[-32, 1521.8, 97.2], [-30.2, 1520.2, 97.3], [-28.6, 1518.9, 97.2]], [[-29, 1516.4, 104.4], [-28.2, 1515.4, 104.4], [-27.4, 1514.6, 104.3]], [[-26.6, 1512.6, 108.8], [-25.4, 1513, 108.9], [-24.3, 1513.6, 108.9]], [[-24.2, 1510.2, 113.2], [-22.6, 1508.6, 113.2], [-21.2, 1507.4, 113.2]], [[-21.3, 1508.7, 118.4], [-19.6, 1507.6, 118.6], [-18, 1506.8, 118.4]]]);
A("Incisive branch of inferior alveolar artery", IAA, 0.32, [[[-21.2, 1508.4, 118], [-18, 1505.2, 117.6], [-14, 1503.2, 120], [-11.4, 1502.4, 121.2], [-9, 1502.2, 122.2], [-4.6, 1502.4, 122.6]], [[-12.4, 1502.7, 120.9], [-12, 1502.2, 122.2], [-11.6, 1502, 122.9]], [[-6.4, 1502.3, 122.5], [-5.6, 1502.6, 124], [-5.1, 1503.3, 125.1]], [[-4.6, 1502.4, 122.6], [-2.8, 1502.6, 123.4], [-1.9, 1503, 124.5]]]);
A("Suprahyoid artery", "Lingual artery", 0.4, [[[-23.4, 1506.6, 66.6], [-21.3, 1505.5, 71.5], [-19.8, 1503.8, 76.6], [-18.4, 1503.2, 81.4], [-17.2, 1503.5, 84.6], [-15, 1504.1, 86.4], [-12.4, 1503.6, 87.6], [-9.6, 1503, 89.2], [-5, 1503.4, 91], [-0.3, 1504, 91.6]]]);
A("Labyrinthine artery", "Anterior inferior cerebellar artery", 0.3, [[[-14.8, 1577.6, 41.6], [-18, 1578.6, 41.4], [-22, 1579.8, 41.2], [-26, 1581.2, 42], [-30, 1582.2, 43], [-33.6, 1582.6, 44.4], [-36.6, 1582.8, 46.4], [-39, 1583.4, 47.6]], [[-33.6, 1582.6, 44.4], [-36, 1580.8, 47.4], [-38.6, 1579.8, 51]]]);
V("Labyrinthine veins", "Inferior petrosal sinus", 0.3, [[[-38, 1580.4, 49.4], [-34, 1581.2, 44.6], [-30, 1580.8, 42.6], land([-27.6, 1577.4, 41], 0.5), land([-27.6, 1572, 41.6], 0.5), [-27.4, 1567, 42.4]]]);
A("Posterior spinal artery", "Posterior inferior cerebellar artery", 0.35, [[[-13.2, 1571.4, 32.6], [-11, 1570, 29.6], [-8.6, 1567.4, 26.9], [-6.6, 1563.4, 25.1], [-5.7, 1558, 24.2], [-5.4, 1554, 23.1], [-5.2, 1550, 22], [-5, 1546, 20.9], [-5, 1541, 19.9], [-5, 1536, 19.5]]]);
A("Ascending pharyngeal artery", EC, 0.55, [[[-29.2, 1499.4, 56.2], [-27.4, 1503.6, 57.7], [-26.5, 1509.1, 58.3], [-25.5, 1514.5, 58.3], [-24.7, 1520, 59.6], [-24.6, 1525.4, 60.1], [-23.9, 1530.9, 60.4], [-23.2, 1536.4, 60.5], [-22.4, 1542, 60.4], [-21.6, 1547.5, 60.1], [-20.4, 1555, 59.6]]]);
A("Meningeal branches of ascending pharyngeal artery", "Ascending pharyngeal artery", 0.32, [[[-20.4, 1555, 59.6], [-17.6, 1564, 59.4], [-14.4, 1572, 60.4], [-12, 1577.4, 61], [-11.4, 1582.4, 60.4]], [[-20.6, 1554, 59.6], [-21.4, 1556.4, 55], [-21.2, 1558.6, 49.6], [-20.3, 1560.4, 45.2], [-18, 1561.8, 41.2], [-15.9, 1563.2, 37.6]]]);
A("Artery to lateral pterygoid muscle", MX, 0.32, [[[-36.6, 1572.4, 77], [-34, 1571.4, 76.4], [-31.4, 1570.6, 75.4]], [[-35, 1574.4, 83], [-32.6, 1574.6, 81], [-30.6, 1575, 79]]]);
A("Artery to medial pterygoid muscle", MX, 0.32, [[[-37, 1571.6, 74.6], [-34.6, 1567, 75], [-31.4, 1561.6, 75.4], [-28.6, 1555.6, 75.6]]]);

// veins
V("Emissary vein of foramen lacerum", "Emissary veins", 0.4, [[[-12.4, 1590, 62.8], [-11.9, 1584.4, 62.6], [-12.2, 1578.6, 62.3], [-12.6, 1573.6, 63.6]]]);
V("Emissary vein of foramen caecum", "Emissary veins", 0.4, [[[0, 1605, 120.8], [0, 1601.4, 121.3], [-0.6, 1597.4, 122], [-2.2, 1592, 122.8]]], { mid: 1 });
V("Emissary veins of carotid canal", "Emissary veins", 0.32, wind(line("Internal carotid artery").slice(8, 16), 2.45, 1, 14));
V("Dorsal lingual veins", "Lingual vein", 0.45, [[[-7.6, 1530, 85.6], [-10.2, 1522, 82.6], [-13.4, 1513, 80.4], [-15, 1506.6, 77.4]], [[-8.6, 1526, 91.6], [-10.8, 1516, 88.6], [-11.6, 1507.6, 85]]]);
V("Venae comitantes of lingual artery", "Lingual vein", 0.38, [...[1, -1].map((s) => [[-23.6, 1506.2 + s * 1.4, 66.4], [-15.6, 1505.5 + s * 1.35, 76.2 + s * 0.4], [-9.6, 1507 + s * 1.3, 87 - s * 0.5], [-7, 1511 + s, 96.6 - s * 0.9]]), [[-23.6, 1507.6, 66.4], [-24.4, 1506.4, 65.6], [-23.6, 1504.8, 66.4]], [[-23.6, 1507.6, 66.4], [-25, 1509.6, 63], [-26.6, 1511, 59.8], [-28.2, 1511.2, 56.6], [-28.8, 1509.8, 53], [-30, 1508, 50.6], [-31.6, 1506.8, 49.2]]]);
// the deep lingual vein behind its junction with the sublingual vein is the vena comitans of the hypoglossal nerve
{ const x = list.find((x) => x.n === "Deep lingual vein"); x.paths = [[[-5, 1529.6, 127], [-6.3, 1526.4, 122.7], [-7.5, 1523.1, 118.4], [-9.1, 1518.8, 114.1], [-10.8, 1515.1, 109.8], [-11.9, 1512.7, 105.2], [-12.4, 1511.8, 100], [-14.2, 1511.5, 94.4]]]; x.rad = [0.35, 0.38, 0.41, 0.44, 0.47, 0.5, 0.53, 0.55]; list.filter((x) => x.n === "Sublingual vein" && x.paths).forEach((x) => { x.paths = [[[-6.8, 1509.4, 97], [-10.4, 1509.8, 96], [-14.2, 1511.4, 94.4]]]; }); }
V("Vena comitans of hypoglossal nerve", "Lingual vein", 0.65, [[[-14.2, 1511.5, 94.4], [-15.7, 1512.8, 91.4], [-17.1, 1514.6, 88.8], [-18.2, 1516.6, 86.3], [-18.8, 1517.5, 82.8], [-18.9, 1516.7, 79.2], [-18.9, 1514.6, 75.8], [-19.3, 1512.1, 72.9], [-21.2, 1511.9, 70.3], [-24.1, 1512.2, 68.2], [-27.2, 1513, 66.4], [-30, 1514, 64.8], [-31.5, 1517.1, 64.5], [-32, 1520.7, 63.6], [-32.6, 1524, 62.6]]], { rad: [0.55, 0.65] .flatMap((r, i) => Array(i ? [[-14.2, 1511.5, 94.4], [-15.7, 1512.8, 91.4], [-17.1, 1514.6, 88.8], [-18.2, 1516.6, 86.3], [-18.8, 1517.5, 82.8], [-18.9, 1516.7, 79.2], [-18.9, 1514.6, 75.8], [-19.3, 1512.1, 72.9], [-21.2, 1511.9, 70.3], [-24.1, 1512.2, 68.2], [-27.2, 1513, 66.4], [-30, 1514, 64.8], [-31.5, 1517.1, 64.5], [-32, 1520.7, 63.6], [-32.6, 1524, 62.6]].length - 4 : 4).fill(r)) });

// nerves
N("Superior cervical ganglion", "Sympathetic trunk", 1.6, [[[-27.6, 1508, 50], [-27.7, 1513, 49.8], [-27.7, 1522, 49.2], [-27.4, 1529, 48.8], [-27.2, 1535, 48.4]]], { rad: [0.5, 1.2, 1.6, 1.3, 0.5], col: "#e8871e" });
N("Middle cervical ganglion", "Sympathetic trunk", 0.9, [[[-23.2, 1461, 50.6], [-23.4, 1463.4, 51], [-24, 1466, 51]]], { rad: [0.5, 0.95, 0.5], col: "#e8871e" });
N("Cervicothoracic (stellate) ganglion", "Sympathetic trunk", 1.3, [[[-18.6, 1431, 40], [-20.4, 1435, 41.8], [-21.4, 1439, 43.2], [-21.8, 1443, 45]]], { rad: [0.5, 1.3, 1.3, 0.5], col: "#e8871e" });
N("Sympathetic trunk", "Thoracolumbar part of autonomic division", 0.5, [[[-13.2, 1419.6, 32], [-15.5, 1423.9, 35], [-17.6, 1428, 37.9], [-19.8, 1432.2, 40.6], [-21, 1437.3, 42.5], [-21.9, 1442.2, 44.9], [-22.2, 1447, 47.4], [-22.5, 1452.3, 49.3], [-22.8, 1457.8, 50.5], [-23.4, 1463.4, 51], [-24.8, 1469, 50.6], [-26, 1474.4, 50.4], [-25.6, 1480, 50], [-25, 1485, 48.4], [-26, 1490, 48.8], [-27.2, 1496, 49.6], [-27.4, 1501.8, 49.8], [-27.6, 1509, 50]]]);
N("Internal carotid nerve", "Superior cervical ganglion", 0.4, [[[-27.2, 1534.6, 48.4], [-27.5, 1540.2, 48.1], [-28, 1545.7, 48.5], [-28.8, 1551, 47.8], [-29.3, 1556.2, 48], [-29.9, 1561.2, 47.5], [-29.9, 1566.2, 46.8], [-30.2, 1570.4, 46]]]);
N("External carotid nerves", "Superior cervical ganglion", 0.3, [[[-27.8, 1515, 50.6], [-27.6, 1512.6, 53.4], [-28.6, 1510.6, 55.8], [-29.3, 1509.2, 56.4]], [[-27.9, 1520, 50], [-28, 1517.4, 53.4], [-29.2, 1515.4, 56], [-29.9, 1514.2, 56.8]]]);
const SY = (w) => `Sympathetic plexus around ${w}`, thin = { sides: 5 };
N(SY("internal carotid artery"), "Internal carotid nerve", 0.17, wind(line("Internal carotid artery").slice(7), [2.3, 2.3, 2.2, 2.15, 2.15, 2.15, 2.15, 2.15, 2.15, 2.15, 2.05, 1.9, 1.85, 1.85], 2, 10), thin);
const ECA = [[-30.9, 1493.8, 53.7, 3.2], [-30.7, 1499.2, 54.7, 3], [-31, 1504.9, 55.9, 2.7], [-31.5, 1511, 57.2, 2.4], [-32.9, 1517.7, 57.8, 2.3], [-35.2, 1524.4, 57.8, 2.5], [-38.3, 1532, 57.3, 2.6], [-40.3, 1537.7, 56.8, 2.7], [-41.3, 1544.1, 56.9, 2.8], [-41.6, 1551.7, 57.4, 2.8], [-42.6, 1557.2, 56.9, 2.7], [-43.4, 1559.9, 56.4, 2.6]], FAC = [[-35.5, 1521.9, 61, 1.4], [-35.3, 1522.1, 64.1, 1.25], [-34.8, 1522.2, 70.5, 1.15], [-34.2, 1521.5, 77.4, 1.15], [-32.8, 1518.4, 82.6, 1.15], [-31.4, 1514.1, 86.9, 1.15], [-31.6, 1511.9, 90.3, 1.15], [-32.9, 1510.3, 94.1, 1.15]], VER = [[-33.8, 1431.8, 47.2, 1.45], [-29.4, 1438.8, 44, 1.5], [-26.2, 1446.3, 41, 1.45], [-24.4, 1454.1, 38.2, 1.45], [-22.8, 1462, 36.9, 1.5], [-20.5, 1469.6, 38, 1.5], [-18.6, 1477.7, 39.9, 1.55], [-17.8, 1487.2, 40.6, 1.55], [-17, 1497.4, 41.5, 1.45], [-16.4, 1506.3, 42.1, 1.35], [-17.2, 1514, 40.9, 1.35], [-18.9, 1521.3, 39.2, 1.35], [-21.2, 1528.5, 38.2, 1.3], [-22.6, 1532.1, 38.3, 1.3]], xyz = (L) => L.map((p) => p.slice(0, 3)), rad = (L) => L.map((p) => p[3]); // measured middle lines
N(SY("external carotid artery"), "External carotid nerves", 0.17, wind(xyz(ECA), rad(ECA), 2, 11), thin);
N(SY("middle meningeal artery"), SY("external carotid artery"), 0.13, wind([...line(MX).slice(0, 3), ...line(MM).slice(0, 6)], [2, 1.9, 1.7, 1.1, 1.05, 1, 1, 1, 0.95], 2, 7), thin);
N(SY("facial artery"), SY("external carotid artery"), 0.13, wind(xyz(FAC), rad(FAC), 2, 8), thin);
N(SY("lingual artery"), SY("external carotid artery"), 0.13, wind(line("Lingual artery"), 1.2, 2, 8), thin);
N(SY("vertebral artery"), "Cervicothoracic (stellate) ganglion", 0.15, [...wind(xyz(VER), rad(VER), 1, 12), [[-21.6, 1440.6, 43.8], [-23.6, 1442.6, 43.4], [-25.4, 1444, 43], [-27.4, 1444.4, 42.6]]], thin);
N("Glossopharyngeal nerve (IX)", "Cranial nerves", 0.5, [[[-32.2, 1563.6, 44.6], [-30, 1568, 43.8], [-26.2, 1572, 42.9], [-21.8, 1574.8, 41.2], [-17.6, 1575.6, 39.4], [-13, 1575.4, 38], [-8.6, 1575.8, 37.6]], [[-13, 1575.4, 38], [-9, 1576.6, 38.4], [-6.2, 1577, 39.2]], [[-13, 1575.4, 38], [-9.2, 1575.2, 37], [-6.4, 1575.4, 37.4]]]);
N("Palpebral branch of lacrimal nerve", "Lacrimal nerve", 0.28, [[[-44, 1598, 128], [-45, 1599.4, 130.2], [-43, 1601.8, 132.2], [-39, 1604, 133.6]], [[-44.6, 1598.6, 129.4], [-46.6, 1597.2, 131], [-47, 1595, 131.4]]]);
N("Communicating branch of zygomaticotemporal nerve to lacrimal nerve", "Zygomaticotemporal nerve", 0.25, [[[-44.2, 1591.2, 111.2], [-43.8, 1596, 112.2], [-42, 1601, 113], [-39.2, 1603.8, 112]]]);
N("Superior dental branches", "Superior dental plexus", 0.22, [[[-25.2, 1558.6, 106.4], [-24.7, 1557.4, 106.5]], [[-24.8, 1558.5, 103.6], [-25.6, 1557.4, 102.7]], [[-24.6, 1558.6, 103.2], [-21.6, 1559.3, 103.4], [-18.6, 1557.5, 103.5]], [[-26, 1558.5, 112.4], [-23, 1558.6, 112.4], [-19.6, 1555.9, 112.4]], [[-26, 1558.5, 111.3], [-27.3, 1555.7, 111.3]], [[-26, 1558.3, 116], [-25.1, 1555.7, 116.6]], [[-23.7, 1558, 121.6], [-24.6, 1554.8, 121.4]], [[-23.5, 1558, 122], [-21.8, 1557.4, 121.5], [-20.4, 1555.2, 121.1]], [[-21.4, 1558, 127], [-20.1, 1556.6, 127.1]], [[-20.8, 1558, 128], [-18.8, 1558.4, 127.4], [-17, 1556.6, 127]], [[-17.5, 1559, 134], [-15.4, 1559.3, 132.6], [-13.8, 1558, 131.1]], [[-10.6, 1556.2, 137.8], [-9.6, 1555.4, 135.8], [-9, 1554, 133.9]], [[-4.8, 1554.5, 140], [-3.8, 1554, 137.2], [-3, 1552.3, 134.7]]]);
const GUM = { organs: /^Gingiva/ }, gumo = (y, z) => out(y, z, 0.15, GUM), gumf = (x, y) => frt(x, y, 0.15, GUM);
N("Superior gingival branches", "Superior dental plexus", 0.22, [[[-25.6, 1558.6, 105], [-28.6, 1556, 104.6], gumo(1551, 104.4), gumo(1547.6, 104.2)], [[-26, 1558.5, 113.6], [-29, 1556, 113.8], gumo(1551, 114), gumo(1547.6, 114)], [[-24, 1558.1, 120.8], [-26.4, 1555, 122], gumo(1549.6, 122.4), gumo(1546.4, 122.6)], [[-19.2, 1558.5, 131], [-20.8, 1554, 132.4], gumf(-20.6, 1548.8), gumf(-20.2, 1545.8)], [[-13, 1557, 136.2], [-13, 1552.6, 135.6], gumf(-13, 1549), gumf(-13, 1546)], [[-7.4, 1555.3, 139], [-7.2, 1552, 138.8], gumf(-7, 1549.2), gumf(-6.6, 1546.2)]]);
N("Articular branches of auriculotemporal nerve", "Auriculotemporal nerve", 0.25, [[[-46, 1568.1, 54.6], [-45.6, 1569.8, 54.9], [-45, 1571.8, 55.2], [-44.6, 1573.8, 55.2]], [[-49.4, 1569.4, 53.8], [-49.4, 1571.2, 55.3], [-49, 1573.4, 56], [-48.6, 1575, 56.4]]]);
N("Branches of auriculotemporal nerve to external acoustic meatus and ear drum", "Auriculotemporal nerve", 0.25, [[[-53.6, 1572.4, 53.2], [-54.4, 1573.6, 51], [-52, 1573.8, 49.4], [-49.4, 1575, 48.6]], [[-54.8, 1573.4, 53], [-57.4, 1573, 50.4], [-58.6, 1572.8, 47.6]]]);
N("Auricular branches of auriculotemporal nerve", "Auriculotemporal nerve", 0.28, [[out(1590, 54.4, 2), out(1591, 51, 3.4), out(1592, 47, 4.6)], [out(1599, 55, 3), out(1601, 51, 4), out(1602.6, 47, 5)]]);
N("Sympathetic root of otic ganglion", "Otic ganglion", 0.22, [[[-28.6, 1572.6, 61.6], [-26.4, 1571.8, 63.6], [-23.8, 1571.8, 65.6], [-21.8, 1572.4, 66.8]]]);
N("Secretomotor fibres from otic ganglion to auriculotemporal nerve", "Otic ganglion", 0.22, [[[-21.4, 1571.6, 66.4], [-23.4, 1569, 64.4], [-26, 1567.6, 61.8], [-28.6, 1567.2, 59.8]]]);
// the plexus on the back and side of the middle constrictor, from the pharyngeal branches of IX, X and the sympathetic
const PH = { muscles: /constrictor/ }, ph = (x, y) => bck(x, y, 0.2, PH), web = [[[-15.6, 1537.4], [-11.6, 1535.6], [-6.4, 1536.6], [-1.6, 1535]], [[-14, 1531.8], [-9, 1530.4], [-5.2, 1531.6], [-1.2, 1529.6]], [[-16, 1526.4], [-11.8, 1524.4], [-6.8, 1525.8], [-2.2, 1523.6]], [[-14.6, 1520.2], [-9.2, 1518.8], [-5, 1519.6], [-1.2, 1517.6]]].map((r) => r.map(([x, y]) => ph(x, y))), knot = (...L) => L.map(([i, j]) => web[i][j]), mids = (P) => P.flatMap((p, i) => (P[i + 1] ? [p, ((q) => ph(q[0] + (i % 2 ? 0.35 : -0.35), q[1] + 0.4))(mixed(p, P[i + 1], 0.5))] : [p]));
N("Pharyngeal plexus", "Vagus nerve (X)", 0.2, [...[knot([0, 0], [1, 0], [2, 0], [3, 0]), knot([0, 0], [0, 1], [1, 2], [0, 3]), knot([1, 0], [0, 1]), knot([1, 0], [1, 1], [2, 1], [3, 0]), knot([1, 1], [0, 2], [1, 3]), knot([1, 1], [2, 2], [1, 3]), knot([2, 0], [2, 1], [3, 2], [2, 3]), knot([2, 1], [3, 1], [3, 2], [3, 3]), knot([1, 2], [2, 2], [3, 1]), knot([2, 2], [2, 3], [3, 3])].map(mids), [[-20.4, 1532.5, 62], [-18.4, 1532.6, 60.4], web[1][0]], [[-34.3, 1543, 50.4], [-32.8, 1543.2, 53], [-31.4, 1541.4, 55.8], [-28, 1538, 58.4], [-25, 1535.8, 61.6], [-20.4, 1532.5, 62]], [[-27.8, 1525, 49.4], [-26, 1523, 52.4], [-21.4, 1521, 57], web[3][0]]]);

// nuclei of the facial and glossopharyngeal nerves, pp. 95, 96, 145
const NU = { col: "#d2aba1" };
blob("brain", "Superior salivary nucleus", "Grey matter of pontine tegmentum", [-3.6, 1580.8, 40.2], [0.55, 0.95, 0.55], NU);
blob("brain", "Inferior salivary nucleus", "Medulla oblongata", [-2.9, 1577, 37.4], [0.5, 0.85, 0.5], NU);
add("brain", "Nucleus of solitary tract", "Medulla oblongata", 0.55, [[[-2.6, 1563, 31], [-3, 1567, 32.4], [-3.3, 1572, 34.4], [-3.5, 1577, 36.2]]], { col: "#c4a096" });

// tongue: the four muscles that stay inside it, p. 113
const TO = { organs: /^Tongue/ }, back = (x, z) => tg(x, z), edge = (y, z) => { const h = hits([-0.3, y, z], [-1, 0, 0], TO); return h.length ? -0.3 - h[h.length - 1][0] : -1; }, under = (x, z) => { const h = hits([x, 1565, z], [0, -1, 0], TO); return 1565 - h[h.length - 1][0]; };
const wide = [[82, 10], [88, 12], [95, 12.6], [102, 13], [109, 13], [115, 12.4], [120, 11], [124, 8.6], [127, 6]];
sheet("muscles", "Superior longitudinal muscle of tongue", TM, 1.3, wide.map(([z, w]) => [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].map((f) => [f * w, back(-Math.abs(f * w), z) - 1.5, z])), { mid: 1, fine: 2 });
Mu("Inferior longitudinal muscle of tongue", TM, [2, 0.9], [[[-9.4, 1511.6, 88], [-9.2, 1516.4, 96], [-8.7, 1520, 104], [-8.3, 1525.4, 111.6], [-6.8, 1527, 118], [-3.8, 1529.6, 126]]], { flat: [0, 1, 0] });
Mu("Transverse muscle of tongue", TM, [0.5, 0.5], [84, 89, 94, 99, 104, 109, 114, 119, 123].flatMap((z, i) => [4, 7.4, 10.8].map((d) => { const y = back(-3, z) - d, e = edge(y, z) + 1.6; return e > -4 ? null : [[-0.7, y - 0.4, z], [e * 0.5, y, z + (i % 2 ? 0.3 : -0.3)], [e, y + 0.6, z]]; }).filter(Boolean)), { sides: 6 });
Mu("Vertical muscle of tongue", TM, [0.45, 0.45], [86.5, 91.5, 96.5, 101.5, 106.5, 111.5, 116.5, 121].flatMap((z) => [-2.4, -5, -7.6, -10.2, -12.4].map((x) => { if (x < edge(back(-3, z) - 5, z) + 1.4) return null; const a = back(x, z) - 2.6, b = Math.max(under(x, z) + 1.4, a - 13); return a - b < 3 ? null : [[x, a, z], [x + 0.2, (a + b) / 2, z], [x, b, z]]; }).filter(Boolean)), { sides: 6 });

// floor of the mouth, pp. 109 and 110: gum, crest of the fold, tongue, from the middle line backwards
const BED = [[[0, 1514.6, 124.6], [0, 1514.4, 123], [0, 1513.8, 120.6]], [[-2.2, 1514.8, 124.5], [-2.2, 1515, 122.8], [-2, 1513.9, 120.4]], [[-4.6, 1515.2, 123.6], [-4.4, 1515.6, 122], [-4, 1514.5, 120.2]], [[-7.6, 1515.8, 121.2], [-6.9, 1516.2, 120.3], [-6, 1515.2, 119]], [[-9.8, 1516.6, 118], [-8.9, 1517.2, 117.6], [-7.8, 1516.4, 117]], [[-11.5, 1518, 115], [-10.6, 1518.6, 114.8], [-9.6, 1518.1, 114.6]], [[-13.9, 1519.2, 111], [-12.6, 1519.9, 111], [-11, 1519.4, 111]], [[-15.7, 1520.2, 107], [-14.2, 1520.9, 107], [-12, 1520.2, 107]], [[-17.4, 1522.8, 103], [-16.6, 1523, 103], [-15.2, 1522.6, 103]], [[-19.8, 1527.2, 100], [-17.9, 1527, 100], [-15.3, 1525.8, 100]], [[-22, 1530.4, 96], [-18.6, 1530, 96], [-14.7, 1528.4, 96]], [[-24, 1532.6, 92], [-19, 1532.8, 92], [-13, 1531.8, 92]]];
const FM = "Floor of mouth", PINK = { col: "#d9817c" }, five = ([a, b, c]) => [a, mixed(a, b, 0.55), b, mixed(b, c, 0.5), c];
sheet("organs", "Mucous membrane of floor of mouth", FM, 0.35, [...BED.slice(1).reverse().map((r) => r.map((p) => [-p[0], p[1], p[2]])), ...BED].map(five), { mid: 1, fine: 2, ...PINK });
add("organs", "Sublingual fold", FM, [0.9, 0.55], [BED.slice(2, 9).map((r) => [r[1][0], r[1][1] + 0.1, r[1][2]])], { flat: [1, 0, 0.6], sides: 8, col: "#cf6f6b" });
blob("organs", "Sublingual papilla", FM, [-1.9, 1515.2, 122.8], [0.9, 1, 0.9], { col: "#cf6f6b" });
sheet("organs", "Frenulum linguae", FM, 0.6, [[[0, 1523.4, 127.8], [0, 1523.2, 127.8]], [[0, 1520.6, 125], [0, 1520.4, 126]], [[0, 1517.8, 122.6], [0, 1517.6, 124.2]], [[0, 1515, 121], [0, 1515.6, 123.8]], [[0, 1513, 120.4], [0, 1514.2, 123.4]]], { mid: 1, ...PINK });
const belly = (x, z, off) => { const y = under(x, z); return [x, y - off, z]; }; // under the tip of the tongue
sheet("organs", "Fimbriated fold", FM, 0.35, [[-3.6, 128.4], [-5.2, 126.4], [-7, 123.8], [-8.6, 121], [-10, 118], [-11.4, 115], [-12.4, 112]].map(([x, z], i) => { const a = belly(x, z, -0.2); return [a, [a[0] - 0.7, a[1] - (i % 2 ? 1.5 : 0.9), a[2] + 0.2]]; }), { fine: 2, ...PINK });
for (const [n, ys] of [["Frenulum of upper lip", [1551, 1548.6, 1546, 1543.6]], ["Frenulum of lower lip", [1511, 1513.4, 1516, 1518.4]]]) sheet("organs", n, "Lips", 0.7, ys.map((y, i) => { const [, , z] = gumf(-0.4, y); return [[0, y, z - 0.4], [0, y, z + 2.2 - i * 0.6]]; }), { mid: 1, ...PINK });
add("organs", "Ducts of sublingual gland", "Major salivary glands", 0.28, BED.slice(3, 9).flatMap((r, i, B) => [r[1], B[i + 1] ? mixed(r[1], B[i + 1][1], 0.5) : null].filter(Boolean)).map((p) => [[p[0] + 0.1, p[1] - 3.4, p[2]], [p[0], p[1] - 1.6, p[2]], [p[0], p[1] + 0.35, p[2]]]), { col: "#cbbf6a" });
// the submandibular duct up to its opening on the papilla
add("organs", "Submandibular duct", "Major salivary glands", 0.7, [[[-5, 1511, 117.4], [-4.5, 1512.6, 119.6], [-3.2, 1514, 121.8], [-2.2, 1514.9, 122.6]]], { col: "#cbbf6a" });

// cheek and isthmus, pp. 93, 108
const wall = (y, z) => { const h = ray([-13.5, y, z], [-1, 0, 0], { organs: /^Oropharynx/ }); return h ? [-13.5 - h[0], y, z] : null; };
beads("organs", "Buccal glands", "Cheek", [0.75, 1, 1], [[1544, 103], [1541, 106], [1543.6, 109], [1540, 112], [1536.6, 104], [1535, 109], [1537, 115], [1541.6, 116], [1533, 113], [1538.6, 119], [1534, 118]].map(([y, z]) => { const w = wall(y, z); return w && [w[0] - 0.9, y, z]; }).filter(Boolean), { col: "#e0a458" });
shell("fascia", "Buccopharyngeal fascia", "Fasciae of head", ["muscles|Buccinator muscle", "muscles|Superior pharyngeal constrictor"], 0.5, { keep: (p, n) => (n[0] * (p[0] + 2) + n[2] * (p[2] - 84)) / Math.hypot(p[0] + 2, p[2] - 84) - 0.15, col: "#e9e0d2" });
shell("fascia", "Parotid fascia", "Fasciae of head", ["organs|Parotid gland"], 0.7, { col: "#efe6d6" });
sheet("organs", "Palatoglossal arch", "Mouth", 0.7, [[1546.4, -13.6, 85.6], [1543, -15.6, 85.2], [1539, -16.7, 85], [1534.6, -16.9, 86], [1530, -16.4, 87.4], [1526, -14.8, 90]].map(([y, x, z]) => { const w = wall(y, z) || [-22, y, z]; return [[x, y, z], mixed([x, y, z], w, 0.5), [w[0] + 0.3, y, z]]; }), PINK);
add("organs", "Palatopharyngeal arch", "Mouth", [1.5, 0.7], [[[-3.6, 1545.6, 70.4], [-8.6, 1544.4, 71.4], [-12.6, 1540.6, 73], [-14.2, 1534, 73.6], [-14.8, 1526, 73], [-15.6, 1517, 71]]], { flat: [0.8, 0, 0.6], sides: 8, ...PINK });

// tendon of tensor palati, digastric loop, thyrohyoid membrane
{ const i = list.findIndex((x) => x.n === "Tensor palati muscle"), t = list[i]; t.paths = [t.paths[0]]; const j = list.findIndex((x) => x.n === "Pterygomandibular raphe"); list[j].paths = [[[-15.4, 1551.4, 85.6], [-24, 1549.6, 88.4], [-29.8, 1545, 91.4], [-29.6, 1539, 92.4], [-26.8, 1533.6, 93], [-24.6, 1530, 94.4]]]; }
Mu("Tendon of tensor palati muscle", SPM, [1.7, 0.55], [[[-17.4, 1558.8, 80], [-15.6, 1552.6, 84], [-14.6, 1550, 86.6], [-11, 1549.6, 88.6], [-6, 1550.4, 90]]], { col: "#e4d8c4" });
{ const c = [-14.7, 1503.4, 88.7], u = [0.62, 0.72, 0.3], w = [-0.3, 0.05, 0.95], ring = [...Array(11)].map((_, i) => { const a = (i / 10) * 2 * Math.PI; return c.map((v, e) => v + u[e] * Math.cos(a) * 2.4 + w[e] * Math.sin(a) * 2.7); });
  Mu("Fibrous loop of digastric tendon", "Digastric muscle", [0.9, 0.3], [ring, [ring[5], [-15, 1499.8, 87], [-13.4, 1497.6, 87.4]]], { col: "#e4d8c4", flat: [0.7, -0.6, 0.3] }); }
const HY = [[-19.4, 1508.4, 59, -18.4, 1497.6, 57], [-19.4, 1507.6, 62.6, -17.4, 1489.4, 62], [-18.4, 1504.8, 67, -16.9, 1489, 67], [-17, 1503, 71, -15.4, 1489.6, 71.4], [-15.2, 1501.4, 75.6, -13.2, 1490.4, 75.6], [-13.2, 1500, 80, -10.6, 1490.6, 79], [-9, 1500.2, 84.2, -7, 1489.6, 81.4], [-4.4, 1500.6, 86.2, -3.2, 1485.6, 83.4], [0, 1500.8, 86.6, 0, 1480.6, 83.4]];
sheet("joints", "Thyrohyoid membrane", "Fibrous joints of larynx", 0.5, [...HY.map((h) => h), ...HY.slice(0, -1).reverse().map(([a, b, c, d, e, f]) => [-a, b, c, -d, e, f])].map(([a, b, c, d, e, f]) => [0, 0.33, 0.66, 1].map((t) => { const p = mixed([a, b, c], [d, e, f], t), s = Math.sin(Math.PI * t) * 0.8, r = Math.hypot(p[0], p[2] - 66) || 1; return [p[0] + (p[0] / r) * s, p[1], p[2] + ((p[2] - 66) / r) * s]; })), { mid: 1, fine: 3, col: "#dfe7ea" });

// lymph: the node where omohyoid crosses the internal jugular vein, and the vessels of the tongue, p. 117
blob("lymph", "Jugulo-omohyoid node", "Superior deep lateral nodes", [-33, 1460.6, 69.2], [1.6, 2.4, 1.5], { col: "#629957" });
for (const c of [[-30.6, 1505, 98], [-27.4, 1502.6, 104]]) blob("lymph", "Submandibular nodes", "Lymph nodes of neck", c, [1.7, 1.3, 2], { col: "#75b768" });
const LV = "Lymph vessels of tongue", LG = { col: "#6fae63", sides: 6 };
add("lymph", "Apical lymph vessels of tongue", LV, 0.3, [[[-1.6, 1526.3, 130.1], [-1, 1521.1, 126.5], [-1, 1516.5, 123.2], [-1.4, 1511.5, 120.8], [-2.2, 1506, 119.6], [-3.2, 1501.6, 119.8], [-4.3, 1497.4, 122.6], [-5.5, 1495.6, 127]], [[-3.4, 1526, 129.3], [-3.2, 1521.9, 126.7], [-3.1, 1516.9, 123.8], [-3.4, 1511.5, 120.8], [-5, 1505.8, 119], [-8, 1500.6, 119.4], [-11.8, 1497.2, 121.8]]], LG);
add("lymph", "Marginal lymph vessels of tongue", LV, 0.3, [[[-14.9, 1527, 109], [-13, 1521.3, 108.5], [-13, 1515.6, 108.2], [-15.3, 1510.4, 107.8], [-18.5, 1504.7, 107.9], [-24.9, 1503.4, 105.7]], [[-13.9, 1527.7, 99], [-13.1, 1521.8, 98], [-13.8, 1517.3, 95.4], [-16.3, 1514.5, 90.9], [-18.5, 1514.4, 86], [-20.1, 1516, 80.5], [-22.3, 1517.3, 75.2], [-25.7, 1519.9, 70], [-28.2, 1522.1, 65], [-30, 1525, 59.6], [-32.3, 1529.3, 53.7]], [[-14.4, 1526, 92.6], [-13.9, 1520.8, 90.9], [-15.5, 1516.7, 87.4], [-17.6, 1513.3, 83.3], [-19.3, 1510.5, 79.1], [-21.3, 1507.6, 74.4], [-23.6, 1503.8, 71.1], [-25.2, 1500.6, 69.8]]], LG);
add("lymph", "Central lymph vessels of tongue", LV, 0.3, [[[-0.5, 1534, 112], [-0.5, 1524, 110], [-0.6, 1514, 108], [-1.6, 1506.6, 106], [-4, 1501.8, 107]], [[-0.5, 1534, 98], [-0.5, 1524, 97], [-0.7, 1514, 96.4], [-2.6, 1507, 96.6], [-6.8, 1502, 97.6]], [[-0.5, 1534, 90], [-0.5, 1524, 90], [-0.7, 1514, 90.4], [-3.4, 1509.4, 89.6], [-9.4, 1509.8, 86], [-15.4, 1508.6, 76], [-22, 1506.6, 71.2], [-25.2, 1500.6, 69.8]], [[-15.4, 1508.6, 76], [-21, 1509.6, 69.4], [-25.4, 1514.6, 63], [-29, 1521.6, 57.4], [-31.8, 1529.4, 53.4]]], LG);
add("lymph", "Basal lymph vessels of tongue", LV, 0.3, [[[-6, 1528, 82], [-10.2, 1524.7, 80.5], [-14.4, 1522.5, 77.9], [-18.4, 1521.9, 73.6], [-21.7, 1522.8, 68.9], [-23.9, 1524.9, 63.9], [-26.1, 1527.1, 59.4], [-29.7, 1529.6, 54.7], [-31.4, 1530.4, 53.3]], [[-9, 1521, 79], [-16.6, 1512.6, 75], [-22.5, 1505.3, 70.7], [-25.2, 1500.6, 69.8], [-27, 1495.4, 71], [-29.6, 1488, 71.4], [-32.2, 1475, 71], [-33, 1463, 70]]], LG);


/* attachments the book gives and the open model lacks: the bone within r mm of the muscle or ligament. Red origin, blue insertion, green ligament */
const bed = (n, kind, bone, near, r, keep) => shell("attach", `${n} (${kind || "attachment"})`, `${n} (attachments)`, ["bones|" + bone], 0.22, { near, r, keep, col: { origin: "#d64545", insertion: "#3f7fd6" }[kind] || "#3f9d6a" });
bed("Lateral pterygoid muscle", "insertion", "Mandible", ["muscles|Inferior head of lateral pterygoid muscle", "muscles|Superior head of lateral pterygoid muscle"], 1.4, egg([-40, 1570, 64], [9, 6, 8]));
bed("Superior pharyngeal constrictor", "origin", "Mandible", null, 0, egg([-24, 1529.2, 92.2], [2.6, 1.6, 2.6]));
bed("Pterygomandibular raphe", "", "Mandible", null, 0, egg([-25.6, 1531.4, 92.6], [2.6, 1.5, 2.2]));
bed("Genioglossus muscle", "origin", "Mandible", null, 0, egg([-2.2, 1511, 124.8], [1.6, 1.7, 2.2]));
bed("Platysma", "insertion", "Mandible", ["muscles|Platysma"], 2.6, (p) => Math.min(1512 - p[1], p[2] - 94));
bed("Lateral temporomandibular ligament", "", "Mandible", ["joints|Lateral temporomandibular ligament"], 2, (p) => 1569 - p[1]);
bed("Sphenomandibular ligament", "", "Mandible", ["joints|Sphenomandibular ligament"], 3, egg([-36.6, 1545.2, 76.6], [4, 3.6, 4]));
bed("Stylomandibular ligament", "", "Mandible", ["joints|Stylomandibular ligament"], 2.2, egg([-39, 1529, 66], [6, 7, 7]));
// the hyoid bone, p. 42: every muscle has its own field on it, none lies over another
bed("Mylohyoid muscle", "insertion", "Hyoid bone", null, 0, (p, n) => Math.min(p[1] - 1498.9, 1502 - p[1], p[0] + 10.5, -0.35 - p[0], (n[2] - 0.3) * 3));
bed("Genioglossus muscle", "insertion", "Hyoid bone", null, 0, (p, n) => Math.min(p[1] - 1502.2, p[2] - 88.2, p[0] + 7.6, -0.8 - p[0], (n[1] - 0.3) * 3));
bed("Hyoglossus muscle", "origin", "Hyoid bone", null, 0, (p, n) => Math.max(Math.min(-10.9 - p[0], p[0] + 14.4, p[1] - 1500, 1502.7 - p[1], p[2] - 87.8), Math.min(p[2] - 58, 82.6 - p[2], -13.4 - p[0], (n[1] * 0.75 - n[0] * 0.6 - 0.35) * 3, (-n[0] - 0.12) * 3)));
bed("Stylohyoid muscle", "insertion", "Hyoid bone", null, 0, (p, n) => Math.min(p[2] - 83, 87.5 - p[2], p[1] - 1500, 1502.7 - p[1], -12.8 - p[0], (-n[0] - 0.25) * 3));
bed("Middle pharyngeal constrictor", "origin", "Hyoid bone", null, 0, (p, n) => Math.max(Math.min(p[2] - 57.4, 82.6 - p[2], -13 - p[0], (n[1] * 0.85 + n[0] * 0.45 - 0.35) * 3, (n[0] + 0.08) * 3), Math.min(p[1] - 1503, 1504.6 - p[1], -11.8 - p[0], p[2] - 83)));
bed("Stylohyoid ligament", "", "Hyoid bone", null, 0, (p) => Math.min(p[1] - 1504.9, -11.8 - p[0], p[2] - 83));

/* the joint of the jaw, p. 48: fibrocartilage on the bones, and the two spaces the disc makes */
const DISC = ["joints|Articular disc of temporomandibular joint"], TJ = "Temporomandibular joint";
shell("joints", "Articular fibrocartilage of head of mandible", TJ, ["bones|Mandible"], 0.4, { near: DISC, r: 2.4, keep: (p, n) => Math.min(egg([-45, 1573, 62], [14, 9, 11])(p), n[1] + Math.max(0, n[2]) * 0.6 - 0.15), col: "#a9cfd6" });
shell("joints", "Articular fibrocartilage of mandibular fossa and articular tubercle", TJ, ["bones|Temporal bone"], 0.4, { near: DISC, r: 2.6, keep: (p, n) => Math.min(egg([-45, 1579, 64], [15, 9, 13])(p), -n[1] - 0.3, (p[2] - 57) / 4), col: "#a9cfd6" });
shell("joints", "Upper compartment of temporomandibular joint", TJ, DISC, 0.5, { keep: (p, n) => n[1] - 0.12, col: "#7fc4ee" });
shell("joints", "Lower compartment of temporomandibular joint", TJ, DISC, 0.5, { keep: (p, n) => -n[1] - 0.12, col: "#6fa8dc" });
// parts of base items with a name of their own, cut where f = 0: [layer|name, new name, group, f(right side)]
export const CUT = [["organs|Oropharynx", "Mucous membrane of cheek", "Cheek", (p) => Math.min(p[2] - 87.4, -19 - p[0])]];
// the front of genioglossus stood out of the tongue: it stays 0.6 mm under its lower surface, above its origin
export const TUCK = [["muscles|Genioglossus muscle", ([x, y, z]) => { if (z < 105 || y < 1511.4 || y > 1532) return null; const h = hits([x, y, 100], [0, 0, 1], TO); if (!h.length) return null; const m = 100 + h[h.length - 1][0] - 0.6; return z > m ? [x, y, z + (m - z) * Math.min(1, (y - 1511.4) / 2.6)] : null; }]];

// Lines that must lie beside a bone, not in it: moved to the nearest free place. in = stays inside the skull
export const FREE = { "nerves": /^(Masseteric|Anterior deep temporal|Posterior deep temporal|Frontal|Lacrimal|Supratrochlear|Infratrochlear|Greater occipital|Internal laryngeal) nerves?$/, "arteries": /^(Superficial temporal|Maxillary|Posterior deep temporal|Anterior deep temporal|Angular|Transverse facial|Superior laryngeal|Masseteric) artery$/, "veins": /^(Deep temporal veins|Angular vein|Facial vein|Submental vein|Inferior labial veins|Transverse facial vein|Pterygoid venous plexus|Sphenoparietal sinus|Posterior auricular vein|Vertebral vein)$/ };
export const INNER = { "nerves": /^(Meningeal branch of max|Abducens nerve)/, "arteries": /^(Anterior temporal branch|Posterior temporal branch|Temporal branches of middle cerebral artery|Anterior branch of middle meningeal artery|Posterior branch of middle meningeal artery|Prefrontal.*|Lateral frontobasal.*|Temporo-occipital.*|Branch to angular gyrus|Parietal branches.*|Callosomarginal.*|Pericallosal.*|Postcentral arterial branch|Lateral frontobasal artery|Artery of (precentral|central|postcentral).*|Posterior parietal.*|Basilar artery|.*[Pp]ontine.*|Anterior inferior cerebellar.*|Superior cerebellar.*)$/, "veins": /^(Basilar (venous )?plexus|Cavernous sinus).*/ };
// vessels and nerves the model ran through a muscle: [layer, name, muscle, way out (right side)]
export const OFF = [["arteries", /^External carotid artery$/, /^Sternocleido/, [1, 0, 0], (c) => c[1] < 1540], ["nerves", /^Facial nerve/, /masseter/i, [-1, 0, 0.3], (c) => c[2] > 62], ["nerves", /^Ansa cervicalis|^(Superior|Inferior) (root|limb) of ansa/, /^Sternocleido|^Sterno-?mastoid/, [1, 0, 0]], ["veins", /^(Superior thyroid vein)$/, /^Sternocleido|^Sterno-?mastoid/, [1, 0, 0]], ["veins", /^External jugular vein$/, /^Sternocleido|^Sterno-?mastoid|^Trapezius/, [-1, 0, 0]], ["nerves", /^(Zygomatic branch|Buccal branch|Temporal branch|Marginal mandibular)/, /^(Masseter|Superficial part of masseter|Deep part of masseter)/, [-1, 0, 0.3]], ["nerves", /^Lingual branch.*glossoph/, /^Sternocleido|^Sterno-?mastoid/, [1, 0, 0]], ["nerves", /^(Transverse cervical|Great auricular|.*[Ss]upraclavicular)/, /^Sternocleido|^Sterno-?mastoid|^Trapezius/, [-1, 0, 0]], ["arteries", /^Deep cervical artery$/, /^Trapezius/, [0.5, 0, 1]], ["veins", /^(Common facial vein|Lingual vein)$/, /digastric/i, [-1, 0, 0]], ["nerves", /^Lingual nerve$/, /^Medial pterygoid/, [-1, 0, 0.5]], ["veins", /^Deep lingual vein$/, /^Mylohyoid/, [0, 1, 0]]];

// where a branch really joins, when that is not the parent the book lists it under
export const ALSO = { "Sympathetic root of otic ganglion": [SY("middle meningeal artery")], "Pharyngeal plexus": ["Pharyngeal branch of vagus nerve"], "Middle meningeal veins": ["Pterygoid venous plexus"], "Deep lingual vein": ["Vena comitans of hypoglossal nerve"], "Dorsal lingual veins": ["Venae comitantes of lingual artery"], "Venae comitantes of lingual artery": ["Internal jugular vein"], "Meningeal branches of middle meningeal artery": ["Anterior branch of middle meningeal artery", "Posterior branch of middle meningeal artery"], "Cranial branches of middle meningeal artery": ["Anterior branch of middle meningeal artery", "Posterior branch of middle meningeal artery"], "Orbital branch of middle meningeal artery": ["Anterior branch of middle meningeal artery"], "Superior dental branches": ["Anterior superior alveolar nerve"], "Inferior sagittal sinus": ["Straight sinus"], "Lateral frontobasal artery": ["Middle cerebral artery (M1-segment)", "Insular branches of middle cerebral artery (M2)"], "Lingual vein": ["Common facial vein"], "Sublingual vein": ["Deep lingual vein", "Vena comitans of hypoglossal nerve"], "Transverse facial vein": ["Superficial temporal veins"], "Deep temporal veins": ["Pterygoid venous plexus"], "Sphenopalatine vein": ["Pterygoid venous plexus"], "Supratrochlear vein": ["Angular vein"], "Supraorbital vein": ["Angular vein", "Supratrochlear vein", "Superior ophthalmic vein"], "Anterior intercavernous sinus": ["Cavernous sinus", "Posterior intercavernous sinus"], "Ciliary ganglion": ["Communicating branch to ciliary ganglion"], [SP]: ["Ganglionic branches"], "Submandibular ganglion": ["Roots of submandibular ganglion"], "Superior dental plexus": ["Anterior superior alveolar nerve", "Posterior superior alveolar nerve"], "Deep petrosal nerve": ["Nerve of pterygoid canal (Vidian nerve)"], "Lesser superficial petrosal nerve": ["Tympanic nerve and plexus", "Otic ganglion"] };
