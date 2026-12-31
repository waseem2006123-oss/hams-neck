// The fascial spaces of the head and neck: each one is the room that the parts of the model leave between them, flooded from inside and stopped by its walls.
// Right side, millimetres. Limits as in: Wikipedia "Fascial spaces of the head and neck" and the page of each space; Biology 2022, PMC9775288.
export const list = [];
const FS = "Fascial spaces of the head and neck", sp = (n, col, o) => list.push({ k: "spaces", n, g: FS, col, z: 1, ...o });
const all = /./, line = (a, b, u) => a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0]); // a straight limit through two points
const pod = (c, r, e = 3) => (p) => 1 - Math.abs((p[0] - c[0]) / r[0]) ** e - Math.abs((p[1] - c[1]) / r[1]) ** e - Math.abs((p[2] - c[2]) / r[2]) ** e, both = (...f) => (p) => Math.min(...f.map((g) => g(p)));
const FACE = { bones: all, teeth: all, skin: all };

// between the front of the maxilla with levator anguli oris and the levators of the lip
sp("Canine (infraorbital) space", "#e0584f", { flood: { seed: [[-22, 1560, 130], [-25, 1556, 128]], box: [-33, -11, 1547, 1570, 117, 146], h: 0.8, iso: 0.45, wall: { ...FACE, muscles: /^Levator|^Zygomaticus minor|^Orbicularis oris|^Nasalis|^Buccinator/, organs: /^Gingiva/ }, hug: [{ bones: /^Maxilla/ }, 4.6], keep: pod([-22, 1558.5, 131], [9.5, 9.5, 14]) } });
// lateral to buccinator, medial to the skin and the muscles of the cheek, in front of the masseter
sp("Buccal space", "#f0a040", { flood: { seed: [[-40, 1543, 112], [-38, 1535, 118]], box: [-62, -25, 1519, 1564, 97, 132], h: 1.1, wall: { ...FACE, muscles: /^Buccinator|masseter|^Zygomaticus|^Temporalis|^Risorius|^Depressor anguli|^Platysma|^Levator/, organs: /^Gingiva|^Mucous membrane of cheek/, fascia: /^Masseteric/ }, shun: [{ skin: all }, 3.4], keep: pod([-42, 1541, 114], [17, 20, 16]) } });
// under the chin, between the two anterior bellies of digastric
sp("Submental space", "#58b368", { mid: 1, flood: { seed: [0, 1500, 116], box: [-20, 20, 1488, 1512, 88, 134], h: 0.9, wall: { ...FACE, muscles: /^Anterior belly of digastric|^Mylohyoid|^Platysma|^Geniohyoid|^Sternohyoid/, fascia: /^Superficial investing/ }, keep: both((p) => line([128, 4], [92, 14], p[2]) - Math.abs(p[0]), pod([0, 1501, 110], [18, 8.5, 21])) } });
// below mylohyoid
sp("Submandibular space", "#3f8fd2", { flood: { seed: [[-24, 1510, 92], [-27, 1519, 92], [-20, 1507, 104]], box: [-45, -6, 1490, 1529, 66, 126], h: 1.1, iso: 0.45, wall: { ...FACE, muscles: /digastric|^Mylohyoid|^Platysma|^Stylohyoid|^Hyoglossus|^Medial pterygoid|masseter|constrictor/, organs: /^Tongue|^Mucous|^Oropharynx/, fascia: /^Superficial investing/ }, keep: pod([-26, 1511, 96], [16, 15.5, 27]) } });
// above mylohyoid, below the mucous membrane of the floor of the mouth
sp("Sublingual space", "#a869c9", { flood: { seed: [-16, 1517, 112], box: [-28, -2, 1502, 1527, 84, 133], h: 0.9, wall: { ...FACE, muscles: /^Mylohyoid|^Genioglossus|^Geniohyoid|^Hyoglossus/, organs: /^Tongue|floor of mouth|^Gingiva/ }, keep: pod([-14, 1517, 111], [13, 8.5, 20]) } });
// between ramus and masseter
sp("Submasseteric space", "#c9a227", { flood: { seed: [[-48, 1546, 84], [-47, 1540, 88], [-50, 1555, 78]], box: [-61, -37, 1526, 1573, 65, 104], h: 0.8, iso: 0.42, wall: { ...FACE, muscles: /masseter|^Temporalis|^Buccinator/, organs: /^Parotid/, fascia: /^Masseteric/ }, keep: pod([-49, 1549, 84.5], [12, 22, 17.5]) } });
// between ramus and medial pterygoid, below lateral pterygoid
sp("Pterygomandibular space", "#e36a9a", { flood: { seed: [-35, 1547, 84], box: [-44, -20, 1526, 1563, 64, 103], h: 0.8, wall: { ...FACE, muscles: /pterygoid|^Temporalis|^Buccinator|^Superior pharyngeal|^Pterygomandibular raphe|^Styloglossus|^Tensor|^Mylohyoid/, organs: /^Parotid|^Oropharynx|^Tongue|^Mucous/ }, keep: both((p) => -22.5 - (87 - p[2]) * 0.72 - (1556 - p[1]) * 0.26 - p[0], (p) => 91.5 - (p[0] + 27) * 0.85 - p[2], pod([-34, 1545.5, 84], [11.5, 16.5, 17])) } });
// between the temporal fascia and the muscle, and between the muscle and the skull
const onMuscle = (p, n) => Math.min(-0.25 - n[0], p[1] - 1584, 1658 - p[1]), onSkull = (p, n) => Math.min(-0.3 - n[0], p[1] - 1590, p[2] + 2);
sp("Superficial temporal space", "#7fb2e5", { coat: [["muscles|Temporalis muscle"], 0.3, 1.7, onMuscle] });
sp("Deep temporal space", "#4d79b5", { coat: [["bones|Parietal bone", "bones|Temporal bone", "bones|Frontal bone", "bones|Sphenoid bone"], 0.15, 1.2, onSkull, ["muscles|Temporalis muscle"], 4.5] });
// below the greater wing, between the lateral pterygoid plate with lateral pterygoid and the tendon of temporalis
sp("Infratemporal space", "#5aa7a7", { flood: { seed: [[-37, 1566, 92], [-34, 1572, 100]], box: [-47, -22, 1554, 1590, 64, 110], h: 0.9, wall: { ...FACE, muscles: /^Temporalis|pterygoid|^Buccinator|masseter|^Tensor/, organs: /^Parotid/ }, keep: both(pod([-35, 1570.5, 89], [11, 15, 19]), (p) => -23.5 - p[0]) } });
// an upside-down pyramid beside the pharynx, from the skull base to the greater horn of the hyoid
const cone = (p) => { const u = (p[1] - 1504) / 74, c = [-19.5 - 8.5 * u, 70 + 1.5 * u], r = [3 + 13 * u, 4 + 12 * u]; return u < 0 || u > 1 ? -1 : 1 - Math.abs((p[0] - c[0]) / r[0]) ** 3 - Math.abs((p[2] - c[1]) / r[1]) ** 3; };
sp("Parapharyngeal (lateral pharyngeal) space", "#d65db1", { flood: { seed: [[-29, 1548, 68], [-28, 1560, 70], [-24, 1530, 70], [-24, 1545, 68]], box: [-46, -12, 1502, 1581, 54, 90], h: 0.9, iso: 0.45, wall: { ...FACE, muscles: /pterygoid|constrictor|^Tensor|^Levator palati|^Longus|^Rectus|^Hyoglossus|^Mylohyoid/, organs: /^Parotid|pharynx|^Submandibular gland|^Tongue/, fascia: /^Buccophar/, senses: /^Auditory/ }, keep: both(cone, (p) => p[2] - line([-42, 60], [-15, 62], p[0])) } });
// between the capsule of the tonsil and the superior constrictor
sp("Peritonsillar space", "#ff8066", { flood: { seed: [[-21.5, 1539, 79], [-20.6, 1541, 76]], box: [-28, -11, 1526, 1552, 66, 92], h: 0.65, iso: 0.42, wall: { ...FACE, muscles: /^Superior pharyngeal|^Palatoglossus|^Palatopharyngeus|^Styloglossus|^Middle phar|^Stylophar/, organs: /^Palatine tonsil|^Tongue|^Soft palate|^Lingual tonsil/ }, keep: both(pod([-19.5, 1539, 78.5], [7, 8.5, 8.5], 2.5), (p) => -15 - p[0]) } });
