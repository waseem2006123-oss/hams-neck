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
N("Communicating branches to otic ganglion", V3, 0.25, [[[-23, 1576.6, 68.6], [-22, 1574.8, 68], [-21.2, 1573.6, 67.6]], [[-22.6, 1572.8, 70.2], [-21.8, 1572.6, 69], [-21.2, 1572.6, 68]]]);
N("Nervus spinosus", V3, 0.25, [[[-23.4, 1577.4, 67.8], [-26, 1573.6, 65], [-28.6, 1576, 61.5], [-28.6, 1582.8, 61.3], top(-34, 66, 0.9), top(-42, 70, 0.9)]]);
const TF = { bones: /Temporal|Sphenoid|Parietal|Frontal bone/ };
N("Deep temporal nerves", AD, 0.35, [[[-24.4, 1575.4, 69.8], [-27, 1575.5, 72.5], [-33, 1579.5, 76], [-40, 1580.5, 78.5], [-46, 1582.5, 81], [-52.5, 1588, 82], out(1597, 82, 1, TF), out(1609, 82, 1, TF), out(1620, 82, 1, TF)], [[-27, 1575.5, 72.5], [-30, 1579, 79], [-37, 1583, 85], [-44, 1586.5, 89], out(1600, 92, 1, TF), out(1612, 94, 1, TF)]]);
N("Masseteric nerve", AD, 0.4, [[[-24.4, 1575.4, 69.8], [-27, 1574, 72.5], [-32, 1577.4, 74.5], [-39, 1577.5, 76.5], [-44, 1571, 79.5], [-47.5, 1562, 84], [-51.5, 1553, 86]]]);
N("Nerve to lateral pterygoid", AD, 0.3, [[[-28.5, 1569, 73.6], [-31.5, 1571.5, 75], [-34.5, 1573.5, 75]], [[-28.5, 1569, 73.6], [-32, 1566, 77]]]);
N("Auriculotemporal nerve", PD, 0.5, [[[-25.5, 1575.4, 69.6], [-29.5, 1573, 66], [-33.5, 1569.6, 60.5], [-37, 1568.5, 57.5]], [[-25.5, 1575.4, 69.6], [-26, 1571, 65], [-29, 1567.4, 59.5], [-37, 1568.5, 57.5]], [[-37, 1568.5, 57.5], [-46, 1568.6, 51.8], [-54.5, 1573, 51.4], out(1586, 51, 1.4), out(1598, 51.6, 2.4), out(1615, 53, 2.6), out(1632, 52, 2.6)], [out(1598, 51.6, 2.4), out(1606, 60, 5), out(1614, 68, 4), out(1626, 76, 3)], [out(1615, 53, 2.6), out(1628, 42, 2.6), out(1640, 34, 2.6)]]);
N("Parotid branches of auriculotemporal nerve", "Auriculotemporal nerve", 0.25, [[[-46, 1568.6, 51.8], [-49, 1563.4, 51], [-52, 1558, 54.4], [-54, 1553.6, 59]], [[-54.5, 1573, 51.4], [-58, 1567.4, 52.6], [-60, 1562, 57.4], [-60, 1557.6, 62]]]);
gang("Submandibular ganglion", "Lingual nerve", [-18.4, 1521.8, 97.2], [1, 1.1, 1.5]); // on hyoglossus, above the duct; the hypoglossal nerve passes below it
N("Roots of submandibular ganglion", "Lingual nerve", 0.3, [[[-20.4, 1527, 96], [-20, 1524.8, 95.6], [-18.8, 1522.4, 96.2]], [[-17.4, 1524, 99.6], [-17.4, 1523.2, 98.9], [-18, 1522.2, 98.2]]]);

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
N("Superior laryngeal nerve", X, 0.45, [[[-29.4, 1546, 49.8], [-26.6, 1540, 49.9], [-24.9, 1531, 53], [-24.6, 1518, 58.6], [-24.5, 1508, 62]]]);
N("Internal laryngeal nerve", "Superior laryngeal nerve", 0.4, [[[-24.5, 1508, 62], [-23.5, 1502, 67], [-19.5, 1499.5, 74], [-14.5, 1498.5, 80]]]);
N("External laryngeal nerve", "Superior laryngeal nerve", 0.3, [[[-24.5, 1508, 62], [-22.6, 1495, 61.6], [-18.6, 1482, 62], [-15, 1472, 64.6], [-12.8, 1466, 67.4]]]);
const GROOVE = [[-12, 1428, 50.5], [-12.5, 1447, 53], [-14, 1458, 55.5], [-14.5, 1466, 58]];
N("Recurrent laryngeal nerve", X, 0.45, [[[-24.6, 1418, 65.4], [-24, 1410, 65.6], [-23.4, 1403.4, 64.2], [-22.6, 1400.4, 60.4], [-20.6, 1403.6, 56.6], [-15.4, 1413, 52.4], ...GROOVE]], { only: "R" });
N("Recurrent laryngeal nerve", X, 0.45, [[[-17.8, 1384, 52.5], [-15.5, 1383.5, 52], [-13.6, 1388, 51.5], [-12.4, 1410, 50], ...GROOVE]], { only: "L" });
// vagus: in the carotid sheath, behind and between the artery and the vein, all the way down
N(X, "Cranial nerves", 0.75, [[[-27.6, 1560, 47.6], [-30.6, 1554, 48.6], [-30.2, 1547, 49.4], [-28.9, 1538, 48.9], [-28, 1525, 48.4], [-30, 1510, 50.2], [-30.6, 1496, 49], [-32.4, 1482, 51], [-30.4, 1470, 53.4], [-27.8, 1460, 56.6], [-26.2, 1448, 62], [-25, 1434, 65], [-24.6, 1420, 65.2], [-23.4, 1406, 65.2], [-20.6, 1394, 60], [-18.4, 1382, 53]]]);
N("Pharyngeal branch of vagus nerve", X, 0.35, [[[-30.2, 1547, 49.4], [-31.4, 1542.6, 52.4], [-31, 1536.6, 57], [-26.6, 1531, 61.6], [-21.6, 1527.6, 64], [-17.6, 1525.4, 64.4]], [[-21.6, 1527.6, 64], [-18.4, 1519, 66]]]);
N("Cardiac branch of vagus nerve", X, 0.35, [[[-29.2, 1465, 55], [-25.4, 1456, 54.4], [-21, 1442, 52], [-18, 1424, 49], [-15.6, 1404, 47], [-14, 1390, 46]]]);
// glossopharyngeal: between the two carotids, round stylopharyngeus, then deep to hyoglossus into the back of the tongue
N(G9, "Cranial nerves", 0.5, [[[-32.6, 1556, 47.2], [-32.4, 1551, 50.4], [-31.6, 1543, 54.4], [-31, 1535, 59], [-30, 1529.6, 63.8], [-27, 1526, 69.6]]]);
N("Lingual branch of glossopharyngeal nerve", G9, 0.4, [[[-27, 1526, 69.6], [-21.6, 1523, 76], [-16.4, 1522, 81.4], [-12, 1524, 86]], [[-16.4, 1522, 81.4], [-12.6, 1519.6, 84.4], [-9, 1520, 87]]]);
N("Carotid sinus branch of glossopharyngeal nerve", G9, 0.3, [[[-31.6, 1543, 54.4], [-30.6, 1533, 55.6], [-29.2, 1521, 55.4], [-30.4, 1509, 52], [-30, 1499, 51.4], [-30.2, 1493, 50]]]);
// sympathetic trunk: on the longus muscles, behind the carotid sheath. Three ganglia: in front of C2-C3, C6, and the neck of the first rib
const PRE = { muscles: /^Longus c/, bones: /^Vertebra|^Atlas|^Axis/ }, ST = "Sympathetic trunk", pre = (x, y, off) => [x, y, 120 - need(ray([x, y, 120], [0, 0, -1], PRE), `pre ${x} ${y}`) + off];
N(ST, "Thoracolumbar part of autonomic division", 0.5, [[pre(-21, 1538, 1.4), pre(-21, 1526, 1.6), pre(-21, 1512, 1.3), pre(-21, 1498, 1.3), pre(-20.4, 1484, 1.4), [-19, 1472, 50.4], pre(-16.4, 1463, 2.4), pre(-16.2, 1450, 2), pre(-16.6, 1438, 1.6), pre(-16.6, 1426, 1.4), [-16.6, 1412, 36], [-15, 1398, 25], [-14, 1382, 15]]]);
gang("Ganglia of sympathetic trunk", ST, pre(-21, 1527, 1.9), [1.9, 10.5, 1.3]); gang("Ganglia of sympathetic trunk", ST, pre(-16.4, 1462, 2.6), [1.4, 2.8, 1.1]); gang("Ganglia of sympathetic trunk", ST, pre(-16.6, 1424, 1.8), [2.1, 4.6, 1.5]);

/* ---------- cervical plexus and dorsal rami, p. 76 and the neck ---------- */
// brachial plexus: the roots leave between scalenus anterior and medius, form three trunks, and run down behind and above the subclavian artery
const BP = "Supraclavicular part of brachial plexus", up3 = [-43.4, 1451.6, 53.4], lo3 = [-47.6, 1424, 53.6];
N("Roots of brachial plexus", BP, 1, [[[-16, 1489, 38], [-23, 1485.6, 42], [-30.6, 1478.6, 48], [-36.4, 1465, 51], up3], [[-19.6, 1473, 38], [-27, 1471.4, 42.6], [-31.6, 1467.4, 47.4], [-37.6, 1459, 51.2], up3], [[-18, 1458, 31], [-25, 1456.8, 34.6], [-31.4, 1455, 42], [-34.8, 1453, 48.4], [-40.4, 1446.4, 51.8], [-45.6, 1438, 53.8]], [[-17, 1448, 26], [-26, 1445, 33], [-34.4, 1440, 43.6], [-41.8, 1431.6, 52], lo3], [[-17, 1434, 19], [-25, 1432, 28.6], [-34, 1430, 39.6], [-41, 1427, 48.6], lo3]]);
N("Superior trunk of brachial plexus", BP, 1.4, [[up3, [-49, 1441, 53.6], [-55.6, 1428, 51], [-64, 1414.6, 49.4], [-73, 1402, 48]]]);
N("Middle trunk of brachial plexus", BP, 1.4, [[[-45.6, 1438, 53.8], [-50.4, 1428.6, 51.4], [-57.6, 1417, 48.4], [-67.6, 1403, 46.4]]]);
N("Inferior trunk of brachial plexus", BP, 1.4, [[lo3, [-53, 1418, 46.6], [-60, 1410.6, 45], [-67, 1400, 44.6]]]);
const CP = "Cervical plexus", sca = (x, y) => [x, y, 120 - need(ray([x, y, 120], [0, 0, -1], { muscles: /^Scalenus anterior/ }), `sca ${x} ${y}`) + 0.8];
N("Lesser occipital nerve", CP, 0.45, [[[-33, 1488, 38], neck(1502, 32), neck(1522, 24), neck(1545, 15), neck(1562, 8), out(1582, 2, 2), out(1598, -4, 2)]]);
N("Great auricular nerve", CP, 0.55, [[[-33, 1484, 40], neck(1488, 47), neck(1505, 50), neck(1524, 52), neck(1540, 53, 5), neck(1553, 53, 6)], [neck(1524, 52), neck(1542, 45, 3), neck(1558, 40, 3)]]);
N("Transverse cervical nerve", CP, 0.45, [[[-32, 1480, 42], neck(1478, 52), neck(1480, 62), neck(1484, 72), [-31, 1488, 82], [-25, 1491, 92]], [neck(1484, 72), [-29, 1478, 83], [-21, 1472, 91]]]);
N("Supraclavicular nerves", CP, 0.45, [[[-33, 1476, 42], [-43, 1458, 50], [-47, 1430, 61], [-42, 1404, 74]], [[-43, 1458, 50], [-60, 1430, 54], [-66, 1404, 60]], [[-43, 1458, 50], [-72, 1440, 40], [-94, 1422, 30]]]);
N("Phrenic nerve", CP, 0.5, [[[-32, 1482, 51.4], sca(-33.6, 1472), sca(-34.6, 1462), sca(-35.6, 1452), sca(-36, 1443), [-34.6, 1430, 61.4], [-31.4, 1418, 62.6], [-27.6, 1404, 64.4], [-25, 1388, 65]]]);
N("Ansa cervicalis", CP, 0.4, [[[-35, 1523.6, 53.2], [-37, 1514, 53], [-37.6, 1503, 52], [-37.6, 1491, 55.6], [-35, 1480, 61], [-32.6, 1470, 66], [-30, 1460, 70], [-28, 1454, 72]], [[-34, 1494, 43.5], [-41, 1488, 47.5], [-42.3, 1480, 54], [-40.5, 1470, 61.5], [-34, 1458, 71], [-28, 1454, 72]], [[-28, 1454, 72], [-24, 1449, 70], [-20.6, 1443, 69.6]], [[-30, 1460, 70], [-26, 1463, 69], [-22.4, 1465.6, 68.2]]]);
N("Greater occipital nerve", "Cervical nerves", 0.55, [[[-15.6, 1529, 24], [-20, 1530.6, 16], [-21, 1532, 6], [-19, 1534.4, -6], [-18, 1541, -18], bck(-19, 1558), bck(-22, 1578), bck(-26, 1600), bck(-30, 1625)], [bck(-22, 1578), bck(-34, 1596), bck(-44, 1612)]]);
N("Third occipital nerve", "Cervical nerves", 0.4, [[[-14.6, 1517, 35], [-21, 1513.6, 28], [-24, 1513, 20], [-20, 1514, 9], [-14, 1517, -2.6], [-12, 1522, -6], [-10.4, 1531, -7.5], [-9, 1540, -10], [-8, 1549, -13.5], [-8, 1560, -19], [-8, 1571, -26.8], [-9, 1582, -36.8]]]);

/* ---------- arteries, pp. 67-78, 85, 115, 121, 129, 149 ---------- */
const EC = "External carotid artery", MX = "Maxillary artery", FA = "Facial artery", OA = "Ophthalmic artery", MM = "Middle meningeal artery";
const lobe = (y, z, off = 0.9) => out(y, z, off, { organs: /^Thyroid gland/ });
A("Superior thyroid artery", EC, 0.8, [[[-30.2, 1496, 55.6], [-28.6, 1498, 60], [-26, 1491, 63.4], lobe(1481, 65), lobe(1475, 67.6), lobe(1468, 70), lobe(1462, 71)]]);
A("Superior laryngeal artery", "Superior thyroid artery", 0.45, [[[-27.6, 1496.6, 62], [-22.5, 1497.6, 69], [-17.5, 1496.8, 77], [-13.5, 1496, 81]]]);
A("Lingual artery", EC, 0.95, [[[-31, 1502, 56.6], [-29.2, 1508, 60.4], [-26.6, 1510, 64], [-23.2, 1506.8, 69], [-19.4, 1505.6, 75.6], [-15.4, 1506.2, 82], [-11.4, 1507.2, 88], [-9.4, 1509.6, 92.6], [-8.9, 1511.6, 97]]]);
A("Deep lingual artery", "Lingual artery", 0.6, [[[-8.9, 1511.6, 97], [-7.4, 1518, 107], [-5.6, 1525, 117], [-4, 1530.5, 126]]]);
A("Dorsal lingual arteries", "Lingual artery", 0.4, [[[-18, 1505.8, 77.8], [-14.6, 1512, 78.6], [-10.4, 1522, 80.8], [-7, 1530, 84]], [[-13.8, 1506.6, 84.4], [-10.8, 1515, 86.6], [-8, 1526, 90]]]);
A("Sublingual artery", "Lingual artery", 0.45, [[[-8.9, 1511.6, 97], [-10, 1510, 104], [-11, 1510, 113], [-8, 1510, 121]]]);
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
A("Deep auricular artery", MX, 0.35, [[[-42.8, 1561.4, 57.2], [-43, 1565.6, 54.4], [-45.2, 1569.8, 52.4], [-48.8, 1573, 52.2], [-51.6, 1574.8, 52.4], [-52.2, 1576.2, 51.8], [-48, 1576.2, 51.2], [-44, 1577.2, 50.4]]]);
A("Anterior tympanic artery", MX, 0.35, [[[-37.4, 1563.6, 61.9], [-36.2, 1568, 59.6], [-35.6, 1572, 58.2], [-36.8, 1576.3, 57.2], [-38.6, 1579.3, 57.2], [-39.8, 1581, 56.4], [-40.5, 1582.5, 54.5]]]);
A("Masseteric artery", MX, 0.45, [[[-37, 1574, 77], [-43, 1570.5, 80.5], [-47, 1560, 85], [-51, 1551, 87.5]]]);
A("Pterygoid branches of maxillary artery", MX, 0.35, [[[-37, 1573, 72], [-33, 1569, 74], [-30, 1563, 75]], [[-34, 1575.4, 84], [-31, 1570, 81], [-28, 1563, 80]]]);
A("Pharyngeal artery", MX, 0.35, [[PF, [-17, 1579.6, 88], [-13.5, 1579.6, 83], [-10, 1579, 78], [-9.2, 1576, 73], [-9, 1572, 69]]]);
// external carotid: deep to digastric and stylohyoid, then out into the parotid gland
A(EC, "Right common carotid artery", 1.9, [[[-31, 1484, 54.2], [-31.3, 1490, 54.8], [-31.9, 1496, 55.5], [-32.5, 1502, 56.3], [-32.4, 1507, 56.8], [-31.4, 1511, 57.2], [-28.4, 1518, 57.6], [-25, 1525.4, 59.6], [-23.9, 1532, 61.4], [-26, 1539, 63], [-31, 1544.8, 62.6], [-37, 1549.6, 60], [-40.8, 1554, 57.4], [-42.6, 1558.6, 56.8], [-43.6, 1562.4, 56.4]]], { rad: [3.1, 3.1, 3, 2.9, 2.7, 2.4, 2.1, 1.95, 1.9, 1.9, 1.9, 1.95, 2.05, 2.2, 2.3] });
// facial artery: from the external carotid deep to digastric and stylohyoid, up behind the submandibular gland, then round the lower border of the mandible
A(FA, EC, 1.05, [[[-30.6, 1512.6, 57.6], [-27.4, 1513.6, 61], [-22.8, 1517.6, 65.6], [-21.4, 1522.4, 70.4], [-21.8, 1526.6, 75.4], [-24.8, 1527.6, 79.8], [-29, 1524, 82.8], [-31.8, 1519, 84.8], [-31.6, 1515.4, 86.4], [-31.1, 1513, 88.4], [-31.5, 1511.8, 90.6]]], { rad: [1.1, 1.05, 1.05, 1.05, 1.05, 1.05, 1.05, 1.08, 1.12, 1.12, 1.06] });
// ascending pharyngeal artery: straight up between the carotid and the pharynx
A("Ascending pharyngeal artery", EC, 0.5, [[[-29.6, 1499, 54.4], [-25.6, 1507, 57], [-23.2, 1520, 61], [-22.6, 1534, 60.8], [-23.6, 1548, 59], [-24.6, 1562, 57]], [[-22.8, 1530, 61], [-19.4, 1533, 64], [-15.6, 1534.6, 65.6]]]);
A("Ascending palatine artery", FA, 0.5, [[[-22, 1526.4, 75], [-22.6, 1532, 70], [-22.6, 1541, 66.6], [-22, 1552, 64.6], [-18.5, 1562, 65], [-12, 1558, 74], [-7, 1551.5, 82]]]);
A("Tonsillar branch of facial artery", FA, 0.45, [[[-22.8, 1527.4, 77.4], [-24, 1533, 78.4], [-24, 1538.6, 78.6], [-20.5, 1541, 78]]]);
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
V("Deep lingual vein", "Lingual vein", 0.6, [[[-5, 1529, 127], [-8, 1521, 117], [-13, 1511, 106], [-15.5, 1509, 92], [-17.6, 1509.6, 80], [-22.6, 1509, 72.6], [-25.5, 1505.6, 67.5]]]);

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
A("Internal carotid artery", "Right common carotid artery", 2.1, [[[-31, 1479, 54.3], [-31.3, 1486, 53.8], [-32.2, 1493, 53.7], [-33.2, 1501, 53.8], [-33.9, 1509.6, 54.3], [-32.6, 1517, 53.7], [-29.8, 1526, 52.5], [-28.3, 1532, 52.4], [-27.6, 1540, 53], [-27.8, 1548, 53.4], [-28.6, 1557, 52], [-30, 1565, 49.8], [-31, 1572, 48.4], [-30.2, 1576, 49], [-27, 1577.4, 51.4], [-23, 1577.8, 54.6], [-19.4, 1578.6, 57.6], [-16, 1580.4, 60], [-13.9, 1583.4, 62.2], [-13.1, 1587.8, 64.8], [-13.1, 1592.6, 69.5], [-12.9, 1596, 74], [-12.2, 1599, 76], [-11, 1601.6, 75.6], [-11.3, 1604.2, 76]]], { rad: [3.9, 3.95, 3.7, 3.25, 2.75, 2.4, 2.2, 2.1, 2, 2, 2, 2, 2, 1.9, 1.9, 1.9, 1.9, 1.9, 1.9, 1.9, 1.9, 1.9, 1.8, 1.6, 1.6] });
A("Subclavian artery", "Systemic arteries", 2.6, [[[-22, 1402, 62], [-27, 1411, 59.5], [-34, 1417.5, 56], [-42, 1419.5, 52.5], [-52, 1415, 50], [-62, 1407, 50]]], { rad: [2.8, 2.8, 2.7, 2.6, 2.5, 2.4] });
A("Thyrocervical trunk", "Subclavian artery", 1.1, [[[-40, 1419.4, 53.2], [-38.4, 1426, 54.6], [-36.8, 1432, 56]]]);
A("Inferior thyroid artery", "Thyrocervical trunk", 0.9, [[[-36.8, 1432, 56], [-34.2, 1442, 56.2], [-31, 1452, 54.4], [-27, 1460, 51.2], [-22.4, 1464, 50.4], [-18.6, 1463.4, 53], [-16.4, 1461, 56.6]]]);
A("Transverse cervical artery", "Thyrocervical trunk", 0.8, [[[-36.8, 1432, 56], [-38.4, 1434, 61], [-43, 1435, 63.4], [-50, 1434, 62.4], [-57, 1431, 57]]]);
A("Deep cervical artery", "Costocervical trunk", 0.6, [[[-47, 1421.4, 43.2], [-44.4, 1429, 36], [-38.6, 1439, 29.4], [-32, 1449, 23.6], [-26.4, 1458, 18.8], [-22.4, 1467, 15.6], [-20, 1483, 16.6], [-18, 1500, 18.6], [-17, 1513, 17.6]]]);
A("Costocervical trunk", "Subclavian artery", 0.8, [[[-45.5, 1418.5, 51.4], [-47, 1422, 47], [-47, 1421.4, 43.2]]]);
A("Anterior communicating artery", "Cerebral arterial circle", 0.8, [[[-4.6, 1610, 88.6], [0, 1610.4, 88.8], [4.6, 1610, 88.6]]], { mid: 1 });
N("Vestibulocochlear nerve (VIII)", "Cranial nerves", 0.9, [[[-15, 1578.8, 39.6], [-22, 1580.8, 41.8], [-28, 1582.8, 43]]]);
N("Cochlear nerve", "Vestibulocochlear nerve (VIII)", 0.5, [[[-28, 1582.8, 43], [-33, 1581.8, 45], [-37, 1580.4, 49], [-39.6, 1580, 52.6]]]);
N("Vestibular nerve", "Vestibulocochlear nerve (VIII)", 0.5, [[[-28, 1582.8, 43], [-33, 1583.4, 44], [-37, 1583.4, 46], [-39.5, 1583, 47.6]], [[-33, 1583.4, 44], [-36.6, 1586, 45.4]], [[-33, 1583.4, 44], [-36.5, 1581, 44.6]]]);
N("Nervus intermedius", "Facial nerve (VII)", 0.3, [[[-6, 1578.8, 38], [-13, 1579.6, 39.8], [-22, 1581.8, 42.2], [-28, 1583.8, 43.2], [-33.5, 1584.6, 44.4]]]);
N("Meningeal branch of maxillary nerve", V2, 0.3, [[[-16.8, 1592, 73], top(-24, 74, 0.9), top(-33, 77, 0.9), top(-42, 77, 0.9), inn(1594, 78), inn(1604, 80)]]);
const IJ = "Internal jugular vein";
// the big veins at the root of the neck, in front of scalenus anterior; the external jugular ends in the subclavian vein
V("Subclavian vein", "Systemic veins", 3.6, [[[-78, 1399, 58], [-66, 1405, 63.4], [-54, 1409, 68], [-42, 1410, 71.6], [-31, 1409.6, 73], [-25, 1408.6, 73]]], { rad: [3.2, 3.4, 3.6, 3.8, 4, 4] });
V("Brachiocephalic vein", "Systemic veins", 4.2, [[[-26, 1410, 73], [-21.6, 1399, 72], [-16, 1386, 70]]], { rad: [4, 4.4, 4.6] });
V("Lingual vein", IJ, 0.8, [[[-34.6, 1508, 49.6], [-37.6, 1508.6, 54.6], [-35.6, 1508, 60.4], [-29, 1506.4, 64.6], [-22, 1504.6, 70.4], [-16.4, 1503.8, 77], [-11, 1505.4, 86.6], [-8.4, 1509, 95]]]);
V("Posterior auricular vein", "External jugular vein", 0.7, [[[-59.4, 1568, 42], [-59, 1558, 45], [-56, 1547, 49], [-53, 1539, 51.5], [-51, 1533, 52], [-49.5, 1530, 52]]]);
V("Sphenopalatine vein", "Maxillary veins", 0.5, [[[-19.8, 1576.4, 91.4], [-25, 1575.4, 90], G[4][3]]]);
V("Sublingual vein", "Lingual vein", 0.45, [[[-6.8, 1509.4, 97], [-10.5, 1509, 95.5], [-15, 1509, 93]]]);
V("Transverse facial vein", "Retromandibular vein", 0.6, [[[-65, 1577, 56.4], [-63.4, 1579.5, 59.6], [-61.4, 1583, 63]], [[-61, 1576, 67.5], [-61.4, 1580, 64.5], [-60.6, 1583.5, 62.6]]]);
V("Common facial vein", IJ, 1.1, [[[-34.4, 1530, 63.4], [-35.8, 1525.5, 65.8], [-37.2, 1519, 65.6], [-37.9, 1512.5, 60.4], [-37.4, 1507.5, 53.6], [-35, 1505, 48.5]]]);
V("Superior thyroid vein", IJ, 0.8, [[[-17, 1461.6, 64], [-22, 1467, 68], [-26.6, 1473, 67.4], [-30, 1477.4, 63.4], [-33, 1478, 59], [-36, 1477, 55.6]]]);
// anterior jugular vein: down in front of the strap muscles, then outwards behind sternocleidomastoid
V("Anterior jugular vein", "External jugular vein", 0.7, [[[-10.5, 1493, 92.6], [-9, 1484, 88.8], [-8, 1474, 84.4], [-7.4, 1462, 81.4], [-7, 1450, 81], [-7, 1440, 81.8], [-7.6, 1431, 83.4], [-10, 1425.4, 84.4], [-16, 1421.4, 83], [-25, 1418.4, 77], [-33, 1417.4, 70.6], [-38, 1419.4, 67.6], [-41.6, 1423.4, 64.4]]]);
/* ---------- third check: every vessel and nerve starts from its parent and goes through its own opening ---------- */
N("Chorda tympani", F7, 0.3, [[[-46.8, 1572, 42.8], [-47.4, 1576.5, 44.5], [-47.2, 1581, 47.5], [-45.5, 1583.6, 50.5], [-42.8, 1583.3, 54], [-40.6, 1581, 56.6], [-38.6, 1579, 57.7], [-36.6, 1576.4, 58], [-34.4, 1573, 59.2], [-33, 1570, 61.8], [-31.4, 1566, 66], [-29.8, 1562, 69.5]]]);
N("Mental nerve", "Inferior alveolar nerve", 0.55, [[[-21.2, 1507.1, 111.6], [-21, 1506.5, 116], [-21, 1508.5, 120], [-21.4, 1510.4, 122]]]);
N("Buccal branches of facial nerve", F7, 0.4, [[[-55, 1563.8, 68.2], [-57.6, 1564.8, 73.4], [-59.6, 1565.8, 78]]]);
// out of the hypoglossal canal, down between the internal carotid and the jugular vein, forward across both carotids
N("Hypoglossal nerve (XII)", "Cranial nerves", 0.62, [[[-17, 1559.4, 39.4], [-20.9, 1559.6, 46], [-25, 1556, 48.6], [-29.6, 1551.4, 50.6], [-31, 1546, 51.4], [-30.8, 1539, 51], [-32.4, 1530, 52], [-35, 1523.6, 53.2], [-37.2, 1519, 57], [-35.2, 1513.6, 62], [-29.6, 1510.8, 66.6], [-23.4, 1509.8, 72.4], [-18.8, 1510.4, 79], [-15.6, 1511.4, 86], [-14.1, 1512.5, 92], [-13.1, 1513.2, 97.6], [-12.3, 1513.8, 102.4], [-11.2, 1514.8, 107], [-9, 1517.6, 110.8], [-7, 1521.6, 113.8], [-5.6, 1525.8, 116.6], [-4.8, 1529.8, 119]]], { rad: [0.6, 0.6, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.6, 0.57, 0.53, 0.49, 0.45, 0.4, 0.33, 0.26, 0.18] });
for (const e of [[-7.6, 1565.4, 40.6], [-7.6, 1566.6, 41], [-8.4, 1568.2, 41.6], [-6.4, 1571, 42], [-5.8, 1572.2, 41.8]]) N("Hypoglossal nerve (XII)", "Cranial nerves", 0.22, [[e, [(e[0] - 13.4) / 2, (e[1] + 1563.8) / 2 + 0.4, 40.4], [-13.4, 1563.8, 38.4], [-17, 1559.6, 39.4]]]);
N("Intercostal nerves", "Spinal nerves", 0.9, [[[-16.6, 1417, 10], [-22, 1416, 8.6], [-29, 1413.4, 4.4], [-36, 1409.6, -1.6]], [[-15.6, 1397, -0.8], [-21, 1396, -2.4], [-28, 1393.4, -6.6], [-35, 1389.6, -12.6]]]);
// its branches to the tongue: styloglossus, hyoglossus, genioglossus. They leave the nerve on hyoglossus, below the ganglion and the duct
N("Hypoglossal nerve (XII)", "Cranial nerves", 0.34, [[[-15.2, 1511.6, 87.4], [-14.8, 1514.4, 89.2], [-15.4, 1518.6, 89.6], [-17.4, 1523.2, 89], [-19.4, 1527, 89], [-20.4, 1529.8, 90.2]], [[-14, 1512.6, 92.6], [-13.2, 1514.6, 95], [-12.4, 1517, 96.6], [-11.4, 1519.6, 97.4]], [[-12.7, 1513.5, 99.8], [-12, 1516, 102.4], [-11, 1518.8, 104], [-10.1, 1521.4, 104.6]], [[-10.1, 1516.2, 109], [-8.6, 1519.6, 110.4], [-7.6, 1523.6, 111.6], [-6.8, 1528, 111.4], [-5.6, 1531.6, 110.4]], [[-11.6, 1514.4, 105.6], [-9.8, 1513.4, 109.4], [-7.8, 1512.6, 113.4], [-5.8, 1512, 117.6]], [[-7.8, 1512.6, 113.4], [-6.6, 1514.6, 116.4], [-5.4, 1516.6, 119]]]);
V("Internal jugular vein", "Systemic veins", 2.6, [[[-36.2, 1563.5, 46.6], [-35.2, 1555, 48.4], [-33.4, 1545, 50.2], [-32.7, 1535, 48.2], [-32.6, 1525, 47.4], [-33, 1515, 47], [-33.7, 1505, 47], [-35.6, 1495, 47.6], [-38.2, 1485, 51.8], [-36.5, 1475, 57], [-33.2, 1463, 61.8], [-31, 1454, 67], [-29.7, 1446, 71.2], [-28.3, 1437, 72.2], [-27.2, 1429, 72.3], [-26.2, 1420, 72.4], [-25.7, 1412.5, 72.6]]], { rad: [1.6, 1.9, 2.4, 2.6, 2.8, 3, 3.1, 3.2, 3.1, 3.1, 3.3, 3.6, 3.9, 4.1, 4.2, 4.2, 4.1] });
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
  ["arteries|Lateral pontine branches of basilar artery", [[-9, 1589, 58.5], [-12, 1588, 58], [-15, 1588, 56], [-18, 1588, 54], [-20, 1588, 51], [-21, 1589, 49]], [[-9, 1589, 57.5], [-12, 1586.4, 54], [-14.4, 1585.4, 50.4], [-17.4, 1586.2, 49.4], [-20, 1587.4, 49.4], [-21, 1589, 49]], 2.6],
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
// Lines that must lie beside a bone, not in it: moved to the nearest free place. in = stays inside the skull
export const FREE = { "nerves": /^(Masseteric|Deep temporal|Frontal|Lacrimal|Supratrochlear|Infratrochlear|Greater occipital|Internal laryngeal) nerves?$/, "arteries": /^(Superficial temporal|Maxillary|Posterior deep temporal|Anterior deep temporal|Angular|Transverse facial|Superior laryngeal|Masseteric) artery$/, "veins": /^(Deep temporal veins|Angular vein|Facial vein|Submental vein|Inferior labial veins|Transverse facial vein|Pterygoid venous plexus|Sphenoparietal sinus|Posterior auricular vein|Vertebral vein)$/ };
export const INNER = { "nerves": /^(Meningeal branch of max|Abducens nerve)/, "arteries": /^(Anterior temporal branch|Posterior temporal branch|Temporal branches of middle cerebral artery|Anterior branch of middle meningeal artery|Posterior branch of middle meningeal artery|Prefrontal.*|Lateral frontobasal.*|Temporo-occipital.*|Branch to angular gyrus|Parietal branches.*|Callosomarginal.*|Pericallosal.*|Postcentral arterial branch|Lateral frontobasal artery|Artery of (precentral|central|postcentral).*|Posterior parietal.*|Basilar artery|.*[Pp]ontine.*|Anterior inferior cerebellar.*|Superior cerebellar.*)$/, "veins": /^(Basilar (venous )?plexus|Cavernous sinus).*/ };
// vessels and nerves the model ran through a muscle: [layer, name, muscle, way out (right side)]
export const OFF = [["arteries", /^External carotid artery$/, /^Sternocleido/, [1, 0, 0], (c) => c[1] < 1540], ["nerves", /^Facial nerve/, /masseter/i, [-1, 0, 0.3], (c) => c[2] > 62], ["nerves", /^Ansa cervicalis|^(Superior|Inferior) (root|limb) of ansa/, /^Sternocleido|^Sterno-?mastoid/, [1, 0, 0]], ["veins", /^(Superior thyroid vein)$/, /^Sternocleido|^Sterno-?mastoid/, [1, 0, 0]], ["veins", /^External jugular vein$/, /^Sternocleido|^Sterno-?mastoid|^Trapezius/, [-1, 0, 0]], ["nerves", /^(Zygomatic branch|Buccal branch|Temporal branch|Marginal mandibular)/, /^(Masseter|Superficial part of masseter|Deep part of masseter)/, [-1, 0, 0.3]], ["nerves", /^Lingual branch.*glossoph/, /^Sternocleido|^Sterno-?mastoid/, [1, 0, 0]], ["nerves", /^(Transverse cervical|Great auricular|.*[Ss]upraclavicular)/, /^Sternocleido|^Sterno-?mastoid|^Trapezius/, [-1, 0, 0]], ["arteries", /^Deep cervical artery$/, /^Trapezius/, [0.5, 0, 1]], ["veins", /^(Common facial vein|Lingual vein)$/, /digastric/i, [-1, 0, 0]], ["nerves", /^Lingual nerve$/, /^Medial pterygoid/, [-1, 0, 0.5]], ["veins", /^Deep lingual vein$/, /^Mylohyoid/, [0, 1, 0]]];

// where a branch really joins, when that is not the parent the book lists it under
export const ALSO = { "Inferior sagittal sinus": ["Straight sinus"], "Lateral frontobasal artery": ["Middle cerebral artery (M1-segment)", "Insular branches of middle cerebral artery (M2)"], "Lingual vein": ["Common facial vein"], "Sublingual vein": ["Deep lingual vein"], "Transverse facial vein": ["Superficial temporal veins"], "Deep temporal veins": ["Pterygoid venous plexus"], "Sphenopalatine vein": ["Pterygoid venous plexus"], "Supratrochlear vein": ["Angular vein"], "Supraorbital vein": ["Angular vein", "Supratrochlear vein", "Superior ophthalmic vein"], "Anterior intercavernous sinus": ["Cavernous sinus", "Posterior intercavernous sinus"], "Ciliary ganglion": ["Communicating branch to ciliary ganglion"], [SP]: ["Ganglionic branches"], "Submandibular ganglion": ["Roots of submandibular ganglion"], "Superior dental plexus": ["Anterior superior alveolar nerve", "Posterior superior alveolar nerve"], "Deep petrosal nerve": ["Nerve of pterygoid canal (Vidian nerve)"], "Lesser superficial petrosal nerve": ["Tympanic nerve and plexus", "Otic ganglion"] };
