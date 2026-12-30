// Every nerve and vessel that can be followed: its middle line, and what happens along it. This is worked out once when the app is built (from the
// finest model, so every device gets the same course) and kept in one small file; the app only reads it.
import { net, meet, farthest, middle, even } from "./course.js"; import { VIA } from "./via.js"; import MARKS from "./marks.json";
export const TYPES = ["start", "part", "via", "join", "ganglion", "branch", "end"];
export const canFollow = (it) => ["nerves", "arteries", "veins"].includes(it.k) && !/gangli(on|a)\b|plexus|^Roots |^Ganglionic|^Spinal/i.test(it.n);
export function makeCourses(items, L) {
const nets = {}, netOf = (i) => (nets[i] ??= net(L[items[i].k], items[i])), viaOf = (n) => (VIA[n] || []).map((x) => MARKS.findIndex((m) => m.n === x)).filter((i) => i >= 0);
const ROOT = { "Trigeminal nerve (V)": "Trigeminal ganglion" }, ABOVE = { "Trigeminal ganglion": "Sensory root of trigeminal nerve", "Confluence of sinuses": "Transverse sinus", "Sigmoid sinus": "Internal jugular vein" };
const parentOf = (i) => { const it = items[i]; if (/root of trigeminal/.test(it.n)) return -1; const n = ABOVE[it.n] || ROOT[it.g] || it.g; return items.findIndex((x) => x.k === it.k && x.n === n && (x.s === it.s || !x.s || !it.s)); };
function startOf(n, k) { const a = farthest(n, 0), b = farthest(n, a), far = (v) => (k === "nerves" ? Math.abs(n.P[v][0]) + Math.abs(n.P[v][2] - 0.03) : n.P[v][1]); return far(a) < far(b) ? a : b; } // a nerve starts near the brainstem or the spine, a vessel from below
// the branches a structure ends in, where the model does not show it by itself
const LAST = { "Mandibular nerve": /division/, "Facial nerve (VII)": /branch(es)? of facial nerve$/, "Superficial temporal artery": /^(Frontal|Parietal) branch/, "Internal carotid artery": /^(Anterior|Middle) cerebral/, "Maxillary artery": /^Sphenopalatine/, "External carotid artery": /^(Maxillary|Superficial temporal) artery/, "Lingual artery": /^Deep lingual/, "Vagus nerve (X)": /^$/, "Glossopharyngeal nerve (IX)": /^$/, "Posterior division of mandibular nerve": /^(Auriculotemporal|Lingual|Inferior alveolar) nerve/, "Nasociliary nerve": /^(Anterior ethmoidal|Infratrochlear) nerve/, "Ophthalmic artery": /^(Supratrochlear|Dorsal nasal) artery/ };
function courseOf(i) {
  const k = items[i].k, chain = [i]; for (let j = parentOf(i); j >= 0 && !chain.includes(j); j = parentOf(j)) chain.unshift(j);
  const J = chain.slice(1).map((c, x) => meet(netOf(chain[x]), netOf(c))), legs = chain.map((c, x) => { const n = netOf(c), from = x ? J[x - 1][1] : startOf(n, k), to = x < J.length ? J[x][0] : farthest(n, from); return middle(n, from, to).map((p) => ({ ...p, i: c })); });
  let line = even(legs.flat()); if (!line) return null; const mine = line.findIndex((p) => p.i === i), lead = Math.round((k === "nerves" ? 0.2 : 0.035) / 0.0008); if (mine > lead) line = line.slice(mine - lead); if (k === "veins") line.reverse();
  const ev = [], near = (pts, ok, max, first = 0) => { let m = max, w = -1; const D = line.map((q, j) => { if (!ok(q, j)) return 9; let d = 9; for (const p of pts) d = Math.min(d, Math.hypot(q.p[0] - p[0], q.p[1] - p[1], q.p[2] - p[2])); if (d < m) { m = d; w = j; } return d; }); return first && w >= 0 ? D.findIndex((d) => d < m + first) : w; };
  line.forEach((p, j) => { if (!j) ev.push({ s: 0, type: "start", i: p.i }); else if (line[j - 1].i !== p.i) { if (j < 7) ev[0].i = p.i; else ev.push({ s: j, type: "part", i: p.i, from: line[j - 1].i }); } });
  const own = items[i], onto = new Set(chain.map((c) => items[c].n));
  new Set(line.map((p) => p.i)).forEach((c) => { let after = 0; viaOf(items[c].n).forEach((m) => { const M1 = MARKS[m], s = items[c].s === "L" && !M1.one ? -1 : 1; if (ev.some((e) => e.m === m) || (items[c].n === "Maxillary nerve" && M1.n === "Inferior orbital fissure" && c !== i && !onto.has("Infraorbital nerve"))) return; // only the infraorbital nerve goes on through this fissure
    const w = near([...M1.p, ...(M1.q || []).flat(), M1.p2].filter((p) => Array.isArray(p) && p.length === 3).map((p) => [p[0] * s, p[1], p[2]]), (q, j) => q.i === c && j >= after, M1.t === "f" && !/fissure/i.test(M1.n) ? 0.013 : 0.018, 0); if (w < 0) return; const pts = /^Pterygomaxillary/.test(M1.n) ? Math.max(after, w - 8) : /fossa/i.test(M1.n) ? Math.max(after, ev.findLast((e) => e.type === "part" && e.i === c)?.s || 0, w - 13) : w; ev.push({ s: pts, type: "via", m, side: s, i: c }); after = (/^Pterygomaxillary/.test(M1.n) ? pts : w) + 1; }); });
  const kids = items.map((x, j) => j).filter((j) => { const x = items[j]; return x.k === k && x.g === own.n && !chain.includes(j) && (!x.s || !own.s || x.s === own.s); }), kind = (j) => (/gangli(on|a)$/.test(items[j].n) ? "ganglion" : /^Nervus intermedius/.test(items[j].n) ? "join" : "branch"), fin = LAST[own.n]; let into = [];
  kids.forEach((j) => { if (/^(Roots of|Communicating)/.test(items[j].n)) return; const w = near(netOf(j).P, (q) => q.i === i, 0.007), t = kind(j); if (fin && fin.test(items[j].n)) return into.push(j); if (w < 0) return; if (!fin && t === "branch" && w > line.length - 9) return into.push(j); const o = ev.find((e) => e.type === t && Math.abs(e.s - w) < 3); if (o) o.kids.push(j); else ev.push({ s: Math.min(w, line.length - 4), type: t, i, kids: [j] }); });
  if (ev.some((e) => e.kids && e.s >= line.length - 4)) ev.forEach((e) => { if (e.type === "via" && e.i === i && e.s > line.length - 7) e.s = Math.max(0, line.length - 7); }); // the opening first, then what is given off below it
  const rank = { start: 0, part: 1, via: 2, join: 3, ganglion: 4, branch: 5 }; ev.sort((a, b) => a.s - b.s || rank[a.type] - rank[b.type]); ev.push({ s: line.length - 1, type: "end", i: line.at(-1).i, into }); return { line, ev, chain };
}
return items.map((it, i) => (canFollow(it) ? courseOf(i) : null));
}
// one file: the length of the list, the list (what happens, and which structure each stretch belongs to), then the points of all lines as steps from one to the next, in hundredths of a millimetre
export function packCourses(all) {
  const list = [], num = []; const put = (v) => { let z = v < 0 ? -2 * v - 1 : 2 * v; while (z > 127) { num.push((z & 127) | 128); z = Math.floor(z / 128); } num.push(z); };
  all.forEach((c, i) => { if (!c) return; const runs = []; c.line.forEach((p) => { const r = runs.at(-1); if (r && r[0] === p.i) r[1]++; else runs.push([p.i, 1]); }); list.push([i, runs, c.ev.map((e) => [e.s, TYPES.indexOf(e.type), e.i, e.type === "via" ? [e.m, e.side] : e.type === "part" ? e.from : e.kids || e.into || 0])]);
    for (const f of [(p) => p.p[0], (p) => p.p[1], (p) => p.p[2], (p) => p.r]) { let a = 0, b = 0; c.line.forEach((p) => { const v = Math.round(f(p) * 1e5), d = v - a; put(d - b); a = v; b = d; }); } });
  const J = Buffer.from(JSON.stringify(list)), head = Buffer.alloc(4); head.writeUInt32LE(J.length); return Buffer.concat([head, J, Buffer.from(num)]);
}
