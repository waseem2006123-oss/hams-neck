// What the neck part of the student's book (pages 153 to 220) names and the open model lacks. Drawn along the courses of the book on the model's own vessels, nerves and cartilages. Right side, millimetres.
export const list = [];
const add = (k, n, g, r, paths, o = {}) => list.push({ k, n, g, r, paths, ...o }), N = (...a) => add("nerves", ...a), A = (...a) => add("arteries", ...a), V = (...a) => add("veins", ...a), Y = (...a) => add("lymph", ...a), J = (...a) => add("joints", ...a);
const gang = (n, g, c, r) => list.push({ k: "nerves", n, g, blob: [c, r], col: "#e8871e" });
const beads = (n, g, l, r) => l.forEach((c) => list.push({ k: "lymph", n, g, blob: [c, r] }));
const IX = "Glossopharyngeal nerve (IX)", X = "Vagus nerve (X)", XII = "Hypoglossal nerve (XII)", IJ = "Internal jugular vein", EJ = "External jugular vein", STA = "Superior thyroid artery", ITA = "Inferior thyroid artery", FA = "Facial artery", ICA = "Internal carotid artery", OA = "Occipital artery";

/* ---------- veins ---------- */
V("Transverse cervical vein", EJ, 0.9, [[[-46, 1437.5, 60.5], [-50, 1440, 60.5], [-56, 1441.5, 58], [-61, 1444, 53], [-61, 1450, 49.5], [-56, 1458, 49.5]]]);
V("Posterior external jugular vein", EJ, 0.9, [[[-44.5, 1482, 54.5], [-49, 1488, 47], [-54, 1496, 38], [-57, 1506, 27], [-57, 1518, 14], [-52, 1530, 0]]]);
V("Jugular venous arch", "Anterior jugular vein", 0.8, [[[-7.5, 1424, 74.5], [-5.5, 1421, 78.5], [0, 1419.5, 80.5], [5.5, 1421, 78.5], [7.5, 1424, 74.5]]], { mid: true });
V("Middle thyroid vein", IJ, 0.7, [[[-19, 1466.5, 66.5], [-22.5, 1464.5, 70], [-27, 1461.5, 70.5], [-31.5, 1457.5, 68]]]);
V("Inferior thyroid veins", "Brachiocephalic vein", 0.8, [[[-4, 1457, 76.5], [-4, 1450, 74], [-4.5, 1440, 71.5], [-5, 1428, 69], [-7, 1415, 68], [-10, 1403, 69.5], [-13.5, 1396.5, 71.5]]]);
V("Superior laryngeal vein", "Superior thyroid vein", 0.6, [[[-14.5, 1494.6, 78.6], [-21.5, 1495.8, 70.8], [-26.5, 1491, 64], [-29.5, 1479, 60]]]);
V("Pharyngeal veins", IJ, 0.6, [[[-10, 1530, 60.8], [-19, 1527.5, 58], [-27, 1523, 54.5], [-32, 1520, 49.5]], [[-12, 1505, 56], [-22, 1504.5, 54], [-29, 1503.5, 50], [-33, 1502, 48.5]]]);

/* ---------- arteries ---------- */
A("Infrahyoid artery", STA, 0.5, [[[-27.2, 1493.2, 60.8], [-22, 1494.8, 71], [-15, 1494.6, 82.5], [-9, 1493.2, 87.5], [-3, 1492.6, 89.5]]]);
A("Thyroidea ima artery", "Brachiocephalic trunk", 0.8, [[[-2, 1411, 70], [-0.6, 1420, 67.6], [0, 1431, 68.6], [0, 1443, 71.4], [0, 1456, 77]]], { mid: true });
A("Ascending cervical artery", ITA, 0.6, [[[-42.7, 1443.5, 55], [-39, 1452, 55.2], [-33.5, 1463, 53.2], [-30, 1476, 51.5], [-28, 1490, 50.2], [-27, 1503, 50], [-26, 1514, 49.2]]]);
A("Inferior laryngeal artery", ITA, 0.5, [[[-30.1, 1465.5, 61], [-23, 1462, 57.5], [-16.5, 1461.5, 57], [-13.8, 1466, 57.6], [-11, 1471.5, 58], [-8, 1476, 60]]]);
A("Caroticotympanic arteries", ICA, 0.3, [[[-30.5, 1573.5, 48.4], [-33, 1576.5, 49.6], [-36.5, 1579, 51.5]]]);
A("Inferior hypophyseal artery", ICA, 0.35, [[[-13, 1592.5, 67.5], [-9.5, 1592.5, 66], [-6, 1594, 65.5], [-3, 1596, 65]]]);
A("Anterior choroidal artery", ICA, 0.4, [[[-11.5, 1605, 74], [-14, 1606.5, 69], [-18, 1608, 61], [-22, 1608.5, 52], [-26, 1609, 43]]]);
A("Glandular branches of facial artery", FA, 0.4, [[[-31.4, 1515.6, 85.4], [-28, 1513, 87], [-25, 1510.5, 90]], [[-31.2, 1511.5, 90.1], [-28.5, 1509, 93], [-25.5, 1506.5, 96]]]);
A("Lateral nasal branch of facial artery", "Angular artery", 0.45, [[[-18.8, 1568.5, 132], [-15.5, 1567.5, 137.5], [-11.5, 1567.5, 143.5], [-7, 1568.5, 149]], [[-15.5, 1567.5, 137.5], [-13, 1563, 141.5], [-9.5, 1561, 146.5]]]);
A("Sternocleidomastoid branches of occipital artery", OA, 0.5, [[[-43.6, 1554, 55.5], [-44, 1548, 54.5], [-45, 1541, 52], [-47, 1535, 49]], [[-46, 1559.5, 32], [-48.5, 1553, 32.5], [-51.5, 1546, 33]]]);
A("Descending branch of occipital artery", OA, 0.55, [[[-51, 1565.2, 14.8], [-46, 1557, 8.5], [-40, 1546, 4.5], [-35.5, 1532, 3.5], [-33, 1516, 5], [-32.8, 1501, 6]]]);
A("Lingual branch of inferior alveolar artery", "Inferior alveolar artery", 0.35, [[[-35, 1547.5, 75], [-34, 1544, 76.5], [-32, 1538, 79.5], [-28.5, 1533.5, 83.5], [-24, 1530, 89.5]]]);

/* ---------- ganglia and branches of the last four cranial nerves ---------- */
gang("Superior ganglion of glossopharyngeal nerve", IX, [-29, 1569, 44], [1, 1.2, 1]); gang("Inferior ganglion of glossopharyngeal nerve", IX, [-32, 1563, 44.6], [1.2, 1.9, 1.2]);
N("Nerve to stylopharyngeus muscle", IX, 0.3, [[[-34, 1547, 49.6], [-34, 1545.5, 53], [-33, 1544, 57]]]);
N("Pharyngeal branches of glossopharyngeal nerve", IX, 0.35, [[[-34, 1541, 50.2], [-32, 1539.5, 54], [-27.5, 1537, 59.5], [-21, 1534, 61.5]], [[-34, 1533.5, 51], [-31.5, 1530.5, 54.5], [-27, 1527, 57.5], [-20, 1528, 60.5]]]);
gang("Superior ganglion of vagus nerve", X, [-26.4, 1568, 45], [1.3, 1.7, 1.3]); gang("Inferior ganglion of vagus nerve", X, [-25.2, 1549.5, 54], [1.6, 6.5, 1.6]);
N("Meningeal branch of vagus nerve", X, 0.25, [[[-26.4, 1568.4, 45], [-28.5, 1570.5, 41.5], [-31, 1573, 37], [-34.5, 1575.5, 30], [-38, 1578, 22]]]);
N("Meningeal branch of hypoglossal nerve", XII, 0.25, [[[-21, 1559.6, 46], [-19, 1561.8, 42], [-17, 1564, 37.5], [-18.5, 1566.5, 32], [-20, 1567, 25]]]);
N("Nerve to thyrohyoid muscle", XII, 0.35, [[[-33, 1516, 63], [-30, 1511, 67], [-25, 1504, 72.5], [-20.5, 1496.5, 76.5], [-17.5, 1490, 76.5]]]);
N("Nerve to geniohyoid muscle", XII, 0.3, [[[-13, 1515, 103], [-11, 1512, 105], [-8.5, 1510.3, 107]]]);
N("Muscular branches of hypoglossal nerve", XII, 0.3, [[[-20, 1522.5, 84], [-18, 1525.5, 86], [-15.5, 1528, 89]], [[-17, 1519.5, 93], [-14.5, 1519, 95.5], [-12, 1518, 98]], [[-13.5, 1517.5, 104], [-10.5, 1521, 106.5], [-7.5, 1524, 109]]]);
N("Muscular branches of cervical plexus", "Cervical plexus", 0.35, [[[-29.5, 1509, 41.5], [-33, 1506.5, 37], [-37, 1502, 32.5], [-41, 1496, 28]], [[-29.5, 1500, 43], [-26, 1498.5, 47], [-21.5, 1496, 49.5]]]);

/* ---------- lymph ---------- */
const FV = "Deep anterior cervical nodes", LT = "Lymph trunks and ducts";
beads("Infrahyoid nodes", FV, [[-9.5, 1493, 85.6], [-13.5, 1492.5, 81]], [1.5, 1.9, 1.3]); beads("Prelaryngeal nodes", FV, [[-3, 1470.5, 82.5], [-1.8, 1465.5, 80.5]], [1.4, 1.8, 1.2]); list.push({ k: "lymph", n: "Suprahyoid node", g: "Lymph nodes of neck", blob: [[-3.2, 1495.6, 101], [1.6, 1.4, 2.2]] });
beads("Nodes along accessory nerve", "Lymph nodes of neck", [[-45, 1481, 35], [-52, 1467, 25], [-60, 1453, 15]], [1.7, 2.5, 1.7]);
Y("Jugular trunk", LT, 0.8, [[[-37.5, 1450, 66], [-37, 1438, 69], [-34, 1426, 71], [-30, 1416.5, 71.5]]]);
Y("Subclavian trunk", LT, 0.8, [[[-58, 1416.5, 68], [-47, 1418, 69], [-38, 1417.5, 71], [-30, 1415.5, 72]]]);
Y("Right lymphatic duct", LT, 1.1, [[[-31, 1417.5, 71], [-28.5, 1414.5, 71.5], [-26, 1412.5, 71.5]]], { mid: true });
Y("Thoracic duct", LT, 1.2, [[[8, 1386, 40], [9.5, 1402, 42], [12, 1420, 46], [16, 1433, 51.5], [22, 1438.5, 56], [28, 1435, 62], [31, 1426, 67], [30.5, 1418, 70.5], [27.5, 1413.5, 71.5]]], { mid: true });

/* ---------- ligaments of the larynx ---------- */
const LG = "Fibrous joints of larynx", ring = (y, r, z, h) => Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * 2 * Math.PI; return [Math.sin(a) * r, y, z + Math.cos(a) * h]; });
list.push({ k: "joints", n: "Cricotracheal ligament", g: LG, mid: true, t: 0.7, fine: 1, rows: [ring(1461.4, 10.2, 63.8, 7.4), ring(1459.4, 10.2, 63.3, 7.2), ring(1457, 10.2, 62.6, 7)] });
list.push({ k: "joints", n: "Hyo-epiglottic ligament", g: LG, mid: true, t: 0.9, fine: 2, rows: [[-6, -3, 0, 3, 6].map((x) => [x, 1500.5, 78.4]), [-6, -3, 0, 3, 6].map((x) => [x, 1500.2, 82]), [-6, -3, 0, 3, 6].map((x) => [x, 1499.6, 85.6])] });
J("Thyro-epiglottic ligament", LG, 1.1, [[[0, 1483, 79.8], [0, 1480.5, 81.3], [0, 1478, 82.4]]], { mid: true });
