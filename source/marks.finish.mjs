// Adds the landmarks that were placed from the course of the nerve itself, and cleans the measured ones. Run after measuring: node marks.finish.mjs
import fs from "fs"; const f = new URL("./marks.json", import.meta.url), m = JSON.parse(fs.readFileSync(f)), g = (n) => m.find((x) => x.n === n);
g("Foramen magnum").p = g("Foramen magnum").p.filter((p) => p[1] < 1.6); g("Groove for sigmoid sinus").b = "Temporal bone|Occipital bone";
g("Genial tubercles").d = [0, 0.5, -1];
const X = [
  { n: "Optic foramen", t: "f", b: "Sphenoid bone", s: "o22", w: "Optic nerve (II), ophthalmic artery", p: [[-0.0085, 1.6055, 0.0805]], d: [0, 0.85, -0.5], a: 1 },
  { n: "Hypoglossal canal", t: "f", b: "Occipital bone", s: "o25", w: "Hypoglossal nerve (XII), meningeal branch of ascending pharyngeal artery", p: [[-0.0209, 1.5602, 0.046]], d: [-0.3, -1, 0.5], p2: [-0.0142, 1.5642, 0.0427], d2: [0.6, 0.8, 0], a: 1 },
  { n: "Stylomastoid foramen", t: "f", b: "Temporal bone", s: "o16", w: "Facial nerve (VII), stylomastoid artery", p: [[-0.0468, 1.5685, 0.0427]], d: [-0.2, -1, 0.2], a: 1 },
  { n: "Crista galli", t: "p", b: "Ethmoid bone", s: "i", w: "Falx cerebri attaches here", p: [[0, 1.6057, 0.1152]], d: [-0.5, 0.8, -0.3] },
  { n: "Cribriform plate", t: "f", b: "Ethmoid bone", s: "i", w: "Olfactory nerve filaments (I)", p: [[-0.0055, 1.5968, 0.1069]], d: [0, 1, 0.01], a: 1 },
];
fs.writeFileSync(f, "[\n" + [...m.filter((q) => !X.some((x) => x.n === q.n)), ...X].map((x) => JSON.stringify(x)).join(",\n") + "\n]\n"); console.log(m.length);