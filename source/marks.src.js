// Bone landmarks: where each one was picked on the model. measure() turns the picks into 3D points (marks.json).
// item: [name, type, bone, book section, note, points, options]. Points are pixels of a 558 x 502 view of a 1000 x 900 window.
// type: f foramen or canal, g groove or fossa, p process or prominence, l line or suture. r: average the rim around the point. loop: closed ring. a: position is approximate (the model does not carve it).
const SK = /^(Occipital|Parietal|Temporal|Sphenoid bone|Palatine|Vomer|Maxilla|Zygomatic|Frontal bone|Ethmoid bone|Inferior nasal|Nasal bone|Lacrimal)/;
const BI = /^(Occipital|Temporal|Sphenoid bone|Ethmoid bone)/, MB = [[-0.052, 1.5, 0.055], [-0.01, 1.575, 0.137]];
export const VIEWS = [
  { re: /^Mandible$/, d: [1, 0.15, -0.25], b: MB, pad: 0.95, cut: "x", list: [
    ["Mandibular foramen", "f", "Mandible", "m", "Inferior alveolar nerve and vessels", [[382, 226]]],
    ["Lingula", "p", "Mandible", "m", "Sphenomandibular ligament attaches here", [[371, 216]]],
    ["Mylohyoid groove", "g", "Mandible", "m", "Nerve to mylohyoid and mylohyoid vessels", [[378, 243], [362, 262], [345, 282]], { a: 1 }],
    ["Mylohyoid line", "l", "Mandible", "m", "Origin of mylohyoid muscle", [[290, 298], [230, 332], [170, 370], [112, 405]], { a: 1 }],
    ["Sublingual fossa", "g", "Mandible", "m", "Sublingual gland, above the mylohyoid line", [[118, 378]], { a: 1 }],
    ["Submandibular fossa", "g", "Mandible", "m", "Submandibular gland, below the mylohyoid line", [[240, 358]], { a: 1 }],
    ["Genial tubercles", "p", "Mandible", "m", "Genioglossus (upper) and geniohyoid (lower)", [[98, 420]], { a: 1 }],
    ["Digastric fossa", "g", "Mandible", "m", "Anterior belly of digastric", [[106, 462]], { a: 1 }],
    ["Pterygoid fovea", "g", "Mandible", "m", "Insertion of lateral pterygoid", [[443, 92]], { a: 1 }] ] },
  { re: /^Mandible$/, d: [-1, 0.05, 0.2], b: MB, pad: 0.95, cut: "x", list: [
    ["Head of mandible (condyle)", "p", "Mandible", "m", "Articulates with the mandibular fossa through the disc", [[72, 38]]],
    ["Neck of mandible", "p", "Mandible", "m", "", [[80, 86]]],
    ["Coronoid process", "p", "Mandible", "m", "Insertion of temporalis", [[286, 98]]],
    ["Mandibular notch", "g", "Mandible", "m", "Masseteric nerve and vessels pass over it", [[210, 140]]],
    ["Ramus of mandible", "p", "Mandible", "m", "Lateral surface: insertion of masseter", [[190, 215]]],
    ["Angle of mandible", "p", "Mandible", "m", "Medial side: insertion of medial pterygoid", [[126, 318]]],
    ["External oblique line", "l", "Mandible", "m", "Buccinator arises near it, opposite the molars", [[291, 255], [303, 290], [335, 328], [385, 352]], { a: 1 }],
    ["Mental foramen", "f", "Mandible", "m", "Mental nerve and vessels", [[423, 387]], { r: 9 }] ] },
  { re: /^Mandible$/, d: [0, 0.05, 1], b: [[-0.0517, 1.4967, 0.0555], [0.0517, 1.579, 0.1374]], pad: 1.05, list: [
    ["Symphysis menti", "l", "Mandible", "m", "Line of union of the two halves", [[279, 385], [279, 405], [279, 425]]],
    ["Mental protuberance", "p", "Mandible", "m", "", [[279, 442]]] ] },
  { re: SK, d: [0, -1, 0.01], b: [[-0.055, 1.55, 0.03], [0, 1.57, 0.09]], pad: 1, list: [
    ["Foramen ovale", "f", "Sphenoid bone", "o22", "Mandibular nerve (V3), motor root of V, accessory meningeal artery, lesser superficial petrosal nerve, emissary vein", [[302, 206]], { r: 20 }],
    ["Spine of sphenoid", "p", "Sphenoid bone", "b", "Sphenomandibular ligament", [[262, 246]]],
    ["Carotid canal", "f", "Temporal bone", "o16", "Internal carotid artery with its sympathetic plexus, emissary vein", [[259, 327]], { r: 20 }],
    ["Jugular foramen", "f", "Temporal bone|Occipital bone", "o25", "IX, X, XI, sigmoid sinus becoming the internal jugular vein, inferior petrosal sinus", [[252, 398]], { r: 5 }],
    ["Foramen lacerum", "f", "Sphenoid bone|Temporal bone|Occipital bone", "o22", "Closed below by cartilage. The internal carotid artery passes over it, not through it", [[372, 240]], { r: 9 }],
    ["Mandibular fossa", "g", "Temporal bone", "b", "Receives the head of the mandible", [[160, 238]]],
    ["Articular tubercle", "p", "Temporal bone", "b", "In front of the mandibular fossa", [[125, 192]]],
    ["Lateral pterygoid plate", "p", "Sphenoid bone", "b", "Lateral surface: lower head of lateral pterygoid. Medial surface: deep head of medial pterygoid", [[285, 105]]],
    ["Basilar part of occipital bone", "p", "Occipital bone", "b", "In front of the foramen magnum", [[474, 270]]],
    ["Pharyngeal tubercle", "p", "Occipital bone", "b", "Pharyngeal raphe attaches here", [[474, 325]], { a: 1 }] ] },
  { re: SK, d: [0, -1, 0.01], b: [[-0.035, 1.55, 0.075], [0.035, 1.57, 0.135]], pad: 1, list: [
    ["Pterygoid hamulus", "p", "Sphenoid bone", "b", "Tendon of tensor palati hooks around it, pterygomandibular raphe attaches to it", [[170, 408]]],
    ["Greater palatine foramen", "f", "Palatine bone|Maxilla", "o16", "Greater palatine nerve and vessels", [[163, 268]], { a: 1 }],
    ["Lesser palatine foramen", "f", "Palatine bone", "o16", "Lesser palatine nerves and vessels", [[150, 312]], { a: 1 }],
    ["Posterior nasal spine", "p", "Palatine bone", "b", "Musculus uvulae", [[266, 342]]],
    ["Palatomaxillary suture", "l", "Palatine bone|Maxilla", "b", "Between maxilla and palatine bone", [[270, 193], [222, 210], [185, 235], [166, 255]]],
    ["Median palatine suture", "l", "Maxilla", "b", "", [[277, 40], [277, 100], [277, 180]]],
    ["Maxillary tuberosity", "p", "Maxilla", "b", "Superficial head of medial pterygoid", [[62, 300]]],
    ["Incisive fossa", "f", "Maxilla", "o16", "Nasopalatine nerves, greater palatine vessels", [[277, 10]], { a: 1, z: 0.1255 }] ] },
  { re: SK, d: [0, -1, 0.01], b: [[-0.06, 1.55, -0.05], [0.02, 1.57, 0.045]], pad: 0.95, list: [
    ["Foramen magnum", "f", "Occipital bone", "o25", "Medulla and meninges, vertebral and spinal arteries, spinal root of XI", [[295, 80], [310, 45], [345, 25], [378, 20], [415, 26], [450, 48], [464, 78], [462, 120], [445, 162], [412, 195], [379, 209], [345, 194], [312, 160], [297, 120]], { loop: 1 }],
    ["Occipital condyle", "p", "Occipital bone", "b", "Articulates with the atlas", [[287, 62]], { a: 1 }],
    ["Condylar fossa", "g", "Occipital bone", "b", "Behind the condyle", [[262, 122]]],
    ["Mastoid notch (digastric fossa)", "g", "Temporal bone", "b", "Posterior belly of digastric", [[107, 104]]],
    ["External occipital crest", "l", "Occipital bone", "b", "", [[378, 225], [378, 290], [378, 350]]] ] },
  { re: /^Sphenoid bone$/, d: [0, 0, 1], b: [[-0.0544, 1.5507, 0.056], [0.0544, 1.6206, 0.1092]], pad: 1.05, list: [
    ["Foramen rotundum", "f", "Sphenoid bone", "o22", "Maxillary nerve (V2)", [[208, 222]], { r: 7 }],
    ["Superior orbital fissure", "f", "Sphenoid bone", "o22", "III, IV, VI, branches of the ophthalmic nerve (V1), ophthalmic veins", [[163, 160], [185, 172], [205, 185], [213, 200]], {}],
    ["Greater wing of sphenoid", "p", "Sphenoid bone", "l", "", [[120, 185]]] ] },
  { re: BI, d: [0, 1, 0.01], b: [[-0.056, 1.58, 0.03], [0.004, 1.6, 0.1]], pad: 0.95, list: [
    ["Foramen ovale", "f", "", "", "", [[294, 262]], { r: 21 }],
    ["Foramen spinosum", "f", "Sphenoid bone", "o22", "Middle meningeal vessels, nervus spinosus", [[258, 229]], { r: 7 }],
    ["Foramen lacerum", "f", "", "", "", [[362, 231]], { r: 9 }],
    ["Anterior clinoid process", "p", "Sphenoid bone", "i", "Tentorium cerebelli attaches here", [[371, 316]]],
    ["Hypophyseal fossa", "g", "Sphenoid bone", "i", "Pituitary gland", [[455, 290]]],
    ["Dorsum sellae", "p", "Sphenoid bone", "i", "", [[460, 232]]],
    ["Lesser wing of sphenoid", "p", "Sphenoid bone", "i", "Its back edge separates the anterior from the middle cranial fossa", [[318, 368]]],
    ["Trigeminal impression", "g", "Temporal bone", "i", "Trigeminal ganglion, near the apex of the petrous part", [[325, 196]], { a: 1 }] ] },
  { re: BI, d: [0, 1, 0.35], b: [[-0.056, 1.56, -0.055], [0.056, 1.62, 0.06]], pad: 0.95, list: [
    ["Groove for sigmoid sinus", "g", "Temporal bone", "i", "Sigmoid sinus, on its way to the jugular foramen", [[103, 268], [122, 305], [145, 340], [175, 366]], { a: 1 }],
    ["Groove for transverse sinus", "g", "Occipital bone", "i", "Transverse sinus", [[262, 192], [215, 186], [165, 186], [115, 208]], { a: 1 }],
    ["Internal occipital protuberance", "p", "Occipital bone", "i", "", [[279, 188]]],
    ["Jugular foramen", "f", "", "", "", [[188, 374]], { r: 5 }],
    ["Clivus", "p", "Occipital bone", "i", "", [[279, 412]]] ] },
  { re: /^Temporal bone$/, d: [1, 0.3, -0.6], b: [[-0.06, 1.56, 0.015], [-0.01, 1.59, 0.07]], pad: 0.95, cut: "x", list: [
    ["Internal acoustic meatus", "f", "Temporal bone", "o25", "Facial nerve (VII), auditory nerve (VIII), internal auditory vessels", [[250, 203]], { r: 13 }],
    ["Groove for superior petrosal sinus", "g", "Temporal bone", "i", "Along the upper border of the petrous part", [[440, 104], [380, 122], [320, 144], [250, 172], [180, 197]], { a: 1 }] ] },
  { re: SK, d: [-1, 0, 0.1], b: [[-0.07, 1.545, 0.02], [-0.03, 1.61, 0.11]], pad: 0.95, list: [
    ["External acoustic meatus", "f", "Temporal bone", "l", "Leads to the tympanic membrane", [[190, 238]], { r: 9 }],
    ["Mastoid process", "p", "Temporal bone", "l", "Sternomastoid, splenius capitis, longissimus capitis", [[138, 325]]],
    ["Styloid process", "p", "Temporal bone", "l", "Stylohyoid, styloglossus, stylopharyngeus, stylomandibular and stylohyoid ligaments", [[222, 360]]],
    ["Zygomatic process of temporal bone", "p", "Temporal bone", "l", "Back part of the zygomatic arch", [[345, 248]]],
    ["Squamous part of temporal bone", "p", "Temporal bone", "l", "Part of the origin of temporalis", [[250, 110]]],
    ["Pterygomaxillary fissure", "f", "Sphenoid bone|Maxilla", "p", "Leads to the pterygopalatine fossa. Maxillary artery enters through it", [[425, 325]], { r: 9, a: 1 }] ] },
  { re: SK, d: [-1, 0, 0], b: [[-0.07, 1.55, -0.06], [0, 1.72, 0.13]], pad: 0.95, list: [
    ["Pterion", "l", "Parietal bone|Frontal bone|Sphenoid bone|Temporal bone", "l", "Thin area over the anterior branch of the middle meningeal artery", [[437, 294]]],
    ["Coronal suture", "l", "Frontal bone|Parietal bone", "v", "Between frontal and parietal bones", [[384, 98], [404, 135], [413, 185], [428, 235], [436, 285]]],
    ["Squamous suture", "l", "Temporal bone|Parietal bone", "l", "Between temporal and parietal bones", [[425, 302], [385, 300], [345, 287], [305, 298], [272, 328], [240, 360], [195, 375]]],
    ["Lambdoid suture", "l", "Occipital bone|Parietal bone", "o", "Between occipital and parietal bones", [[80, 280], [100, 300], [130, 336], [175, 372]]],
    ["Temporal lines", "l", "Frontal bone|Parietal bone", "l", "Upper line: temporal fascia. Lower line: temporalis", [[462, 285], [440, 225], [385, 180], [310, 165], [235, 190], [190, 250], [185, 320]], { a: 1 }],
    ["Parietal eminence", "p", "Parietal bone", "v", "", [[225, 190]], { a: 1 }] ] },
  { re: /^Occipital/, d: [0, -0.6, -1], b: [[-0.055, 1.55, -0.06], [0.055, 1.64, 0.06]], pad: 0.95, list: [
    ["External occipital protuberance", "p", "Occipital bone", "o", "Ligamentum nuchae, upper fibers of trapezius", [[279, 262]], { a: 1 }],
    ["Superior nuchal line", "l", "Occipital bone", "o", "Trapezius and sternomastoid", [[272, 263], [230, 262], [180, 272], [135, 292]], { a: 1 }],
    ["Inferior nuchal line", "l", "Occipital bone", "b", "Rectus capitis muscles below it", [[275, 312], [235, 316], [195, 335]], { a: 1 }] ] },
  { re: SK, d: [0, 0, 1], b: [[-0.055, 1.55, 0.06], [0.02, 1.63, 0.13]], pad: 0.95, list: [
    ["Supraorbital notch", "f", "Frontal bone", "f", "Supraorbital nerve and vessels", [[256, 104]], { a: 1 }],
    ["Infraorbital foramen", "f", "Maxilla", "f", "Infraorbital nerve and vessels", [[222, 393]], { r: 9 }],
    ["Inferior orbital fissure", "f", "Sphenoid bone|Maxilla|Zygomatic bone", "f", "Maxillary nerve continues as the infraorbital nerve, infraorbital vessels", [[212, 300]], { r: 26 }],
    ["Glabella", "p", "Frontal bone", "f", "Between the two superciliary arches", [[392, 112]]],
    ["Superciliary arch", "p", "Frontal bone", "f", "Just above the supraorbital margin", [[318, 112]]],
    ["Nasion", "l", "Frontal bone|Nasal bone", "f", "Where the nasal bones meet the frontal bone", [[392, 157]]],
    ["Frontal process of maxilla", "p", "Maxilla", "f", "", [[335, 250]]],
    ["Canine fossa", "g", "Maxilla", "f", "Levator anguli oris arises below the infraorbital foramen", [[235, 428]], { a: 1 }],
    ["Zygomaticomaxillary suture", "l", "Zygomatic bone|Maxilla", "f", "", [[168, 332], [190, 366], [180, 396], [146, 415], [126, 440]]] ] },
  { re: SK, d: [0, 1, 0.01], b: [[-0.075, 1.6, -0.06], [0.075, 1.72, 0.12]], pad: 1.05, list: [
    ["Sagittal suture", "l", "Parietal bone", "v", "Between the two parietal bones", [], { mid: [-0.045, 0.045] }] ] },
  { re: /^Hyoid bone$/, d: [-0.5, 0.5, 1], b: [[-0.02, 1.49, 0.06], [0.02, 1.51, 0.1]], pad: 1, list: [
    ["Body of hyoid", "p", "Hyoid bone", "h", "Mylohyoid, geniohyoid, sternohyoid, omohyoid", [[285, 300]]],
    ["Lesser horn of hyoid", "p", "Hyoid bone", "h", "Stylohyoid ligament", [[191, 255]]],
    ["Greater horn of hyoid", "p", "Hyoid bone", "h", "Middle constrictor and hyoglossus", [[122, 215]]] ] },
];
const PASS = { "Foramen ovale": /mandibular nerve|Motor root/, "Foramen rotundum": /^Maxillary nerve/, "Foramen spinosum": /^Middle meningeal/, "Superior orbital fissure": /^(Oculomotor|Trochlear|Abducens)/, "Internal acoustic meatus": /^(Facial nerve|Vestibuloc)/, "Jugular foramen": /^(Vagus|Internal jugular)/, "Carotid canal": /^Internal carotid/, "Mandibular foramen": /^Inferior alveolar/, "Mental foramen": /^Mental/, "Infraorbital foramen": /^Infra-orbital/, "Greater palatine foramen": /^Greater palatine/, "Supraorbital notch": /^Supra-orbital/, "Inferior orbital fissure": /^Infra-orbital|^Maxillary nerve/ };
export async function measure(A) {
  const out = {}, log = [], S = 1000 / 558, wait = (t) => new Promise((r) => setTimeout(r, t));
  const near = (p, re) => { let m = 9, who = ""; A.items().forEach((it) => { if (it.s === "L" || !["nerves", "arteries", "veins"].includes(it.k) || !re.test(it.n)) return; const P = A.verts(it); for (let q = 0; q < P.length; q += 3) { const d = Math.hypot(P[q] - p[0], P[q + 1] - p[1], P[q + 2] - p[2]); if (d < m) { m = d; who = it.n; } } }); return `${(m * 1000).toFixed(1)}mm ${who}`; };
  for (const v of VIEWS) {
    document.querySelector(`[data-cut="${v.cut || ""}"]`).click();
    await A.show((it) => (it.k === "bones" && v.re.test(it.n) ? 0 : 2), v.b, v.d, v.pad); do await wait(120); while (!A.still()); await wait(500);
    const at = (x, y) => A.at(x * S, y * S), n = Math.hypot(...v.d), d = v.d.map((e) => +(e / n).toFixed(3));
    for (const [name, type, bone, sec, note, pts, o = {}] of v.list) {
      let p = [], cam = A.eye();
      const dist = (h) => Math.hypot(h[1] - cam[0], h[2] - cam[1], h[3] - cam[2]);
      if (o.mid) for (let q = 0; q <= 14; q++) { const h = A.down(0.0004, o.mid[0] + ((o.mid[1] - o.mid[0]) * q) / 14, -1); if (h) p.push(h); }
      else if (o.z) { const h = A.down(0.0004, o.z, 1); if (h) p.push(h); }
      else if (o.r) { const h = []; for (let q = 0; q < 16; q++) { const a = (q * Math.PI) / 8, t = at(pts[0][0] + o.r * Math.cos(a), pts[0][1] + o.r * Math.sin(a)); if (t) h.push(t); } const m = Math.min(...h.map(dist)), g = h.filter((t) => dist(t) < m + 0.005); p = [[1, 2, 3].map((e) => g.reduce((s, t) => s + t[e], 0) / g.length)]; if (g.length < 8) log.push(`${name}: only ${g.length} rim hits`); }
      else { const list = o.loop ? [...pts, pts[0]] : pts; for (let q = 0; q < list.length; q++) { const steps = q ? Math.max(1, Math.round(Math.hypot(list[q][0] - list[q - 1][0], list[q][1] - list[q - 1][1]) / 14)) : 1; for (let k = q ? 1 : 1; k <= steps; k++) { const f = k / steps, x = q ? list[q - 1][0] + (list[q][0] - list[q - 1][0]) * f : list[0][0], y = q ? list[q - 1][1] + (list[q][1] - list[q - 1][1]) * f : list[0][1], h = at(x, y); if (h) p.push(h.slice(1)); else log.push(`${name}: miss ${x | 0},${y | 0}`); if (h && bone && !new RegExp(bone).test(h[0])) log.push(`${name}: hit ${h[0]}`); } } }
      p = p.map((t) => t.map((e) => +e.toFixed(4))); if (!p.length) { log.push(`${name}: NOTHING`); continue; }
      if (out[name]) { out[name].p2 = p[0]; out[name].d2 = d; } else out[name] = { n: name, t: type, b: bone, s: sec, w: note, p, d, ...(o.a ? { a: 1 } : {}) };
      if (PASS[name]) log.push(`${name}: ${near(p[p.length >> 1], PASS[name])}`);
    }
  }
  return [Object.values(out), log];
}
