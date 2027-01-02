import * as THREE from "three";
import { OrbitControls } from "./vendor/OrbitControls.js";
import { INFO, factsOf } from "./info.js";
import { BOOK, FORAMINA } from "./book.js";
import { MORE, SRC, EXTRA, NICK } from "./more.js";
import { plus } from "./plus.js";
import MARKS from "./marks.json";
import PG from "./pages.json";
import { material, colorOf, extra, setNoise, eye, thread, pore, step } from "./skin.js";
import { makeStudio } from "./studio.js";
import { job, fill, CHUNK } from "./geo.js";
import { readEnv } from "./room.js";
import { VIA } from "./via.js";
import { makeCap } from "./cap.js";
import { sleeve } from "./course.js";
import { visits, device } from "./visits.js"; import { teller } from "./tell.js";
import { asker } from "./ask.js";

const $ = (q) => document.querySelector(q);
const LAYERS = [["bones", "Bones"], ["teeth", "Teeth"], ["muscles", "Muscles"], ["arteries", "Arteries"], ["veins", "Veins"], ["nerves", "Nerves"], ["organs", "Glands and organs"], ["joints", "Ligaments and joints"], ["senses", "Eye and ear"], ["fascia", "Fasciae"], ["spaces", "Fascial spaces"], ["attach", "Muscle attachments"], ["lymph", "Lymph nodes"], ["brain", "Brain and dura"], ["skin", "Skin"], ["areas", "Areas on the skin"]];
const START = ["bones", "teeth"], QUICK = ["bones", "muscles", "arteries", "veins", "nerves", "organs", "senses", "brain", "lymph", "skin"];
const VIS = 0, GHOST = 1, HIDE = 2, THIN = new Set(["nerves", "arteries", "veins"]);
const PAL = ["#e8b04b", "#6fb1a0", "#d9826b", "#8fa8d6", "#c98fb8", "#a9b85c", "#e3cf8f", "#7fc0d4", "#c7a07a", "#9d8fd0", "#e39aa0", "#8cc48a"];

const db = { get(k, d) { try { return JSON.parse(localStorage.getItem("hn." + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem("hn." + k, JSON.stringify(v)); } catch { /* private mode: nothing is kept */ } } };
/* ---------- the switch: my book, or all references ---------- */
// A structure with z, and a landmark with nb 2, are not named in the student's book. "My book" leaves them all out; the chapters and pages of the book never show them
let refs = db.get("refs", 1) ? 1 : 0; let realOnly = db.get("real", 0) ? 1 : 0, kept = null; const drawn = (it) => it.x === 1, live = (it) => (!it.z || !!refs) && !(realOnly && drawn(it)), liveM = (m) => m.nb !== 2 || !!refs, notes = (it) => INFO[it.n] || (MORE[it.n] || [])[1] || [];

/* ---------- data ---------- */
const HN = window.HN, { inline, bin } = HN; // boot.js, inside the page, fetches the files and keeps them on the device
let meta, items, st, L = {}, sel = -1, undo = [], dirty = true, P = null; // P: the tools of plus.js

/* ---------- scene ---------- */
const canvas = $("canvas"), scene = new THREE.Scene();
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" });
/* ---------- how much this device can hold ---------- */
// The moving picture is as good as the still one at every level: same surfaces, light, shadows and sharpness. It is put together from many pictures (studio.js, FLOW).
// A weaker device saves elsewhere. res: points of the whole picture, moving and still alike, so nothing changes when a finger lets go.
// scale: points drawn per moving picture (under 0.8 what comes near turns soft), open: rounds for the dark where parts meet, rest: pictures averaged into the still one
const LEVELS = [{ res: 1, scale: 1, open: 2, rest: 20 }, { res: 1, scale: 0.9, open: 2, rest: 16 }, { res: 1, scale: 0.8, open: 1, rest: 12 }, { res: 0.8, scale: 0.8, open: 1, rest: 10 }, { res: 0.64, scale: 0.8, open: 1, rest: 8 }];
const card = (() => { try { const g = renderer.getContext(), x = g.getExtension("WEBGL_debug_renderer_info"); return String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)); } catch { return ""; } })(), touch = matchMedia("(pointer: coarse)").matches, room = navigator.deviceMemory || 4;
const speed = (() => { // the first guess; after that the pictures themselves are timed, and the level that ran well is kept for the next visit
  let s = {}; try { s = JSON.parse(localStorage.getItem("hn.pace")) || {}; } catch { /* private mode */ } const old = /Mali-(4|T|G31|G5[0-2])|Adreno \(TM\) ([34]\d\d|50\d|51\d|61[0-2])\b|PowerVR|SwiftShader|llvmpipe|Basic Render/i.test(card) || room <= 2;
  return { want: s.want || "auto", lvl: Number.isInteger(s.lvl) ? s.lvl : old ? 4 : touch || room <= 4 ? 2 : 0, floor: s.floor || 0, ema: 0, n: 0, last: 0, good: 0, limit: 29, from: -1, run: false, busy: 0, resize: false }; })();
const tier = () => (speed.want === "smooth" ? Math.max(3, speed.lvl) : speed.want === "fine" ? Math.min(1, speed.lvl) : speed.lvl), keepSpeed = () => { try { localStorage.setItem("hn.pace", JSON.stringify({ want: speed.want, lvl: speed.lvl, floor: speed.floor })); } catch { /* private mode */ } };
const fineOK = () => speed.want === "fine" || (speed.want === "auto" && speed.lvl < 3 && room >= 4 && !(navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || "")))); // may the fine parts of the model come
function pace(now) { // called for every moving picture: up a level when it is slow, and one back down when it has long been quick
  const s = speed, dt = now - s.last, was = LEVELS[tier()].res, to = (l) => { s.lvl = l; s.n = s.good = 0; keepSpeed(); }; s.last = now; if (!s.run) { s.run = true; return; } s.n++; s.ema = s.n < 3 ? dt : s.ema + (dt - s.ema) * 0.18; if (s.n < 9) return;
  if (s.ema > s.limit) { s.good = 0; if (s.busy && s.ema < 60) return; if (s.lvl < LEVELS.length - 1) { if (s.from < 0) s.from = s.lvl; if (s.tried) { s.floor = s.lvl + 1; s.tried = false; } to(Math.min(LEVELS.length - 1, s.lvl + (s.ema > 65 ? 2 : 1))); }
    else if (s.from >= 0 && s.ema < 36 && s.n > 24) { s.limit = 45; to(s.from); } } // nothing helped: the device itself holds every picture back to 30 a second (low power mode)
  else if (s.ema < 19) { s.from = -1; if (++s.good > 240 && s.lvl > s.floor && !s.busy) { s.tried = true; to(s.lvl - 1); } } else s.good = 0;
  if (was !== LEVELS[tier()].res) s.resize = true; lean();
}
const lean = () => document.body.classList.toggle("lean", tier() > 1); // no blurred glass over a moving picture on a weak device
const ratio = (w, h) => Math.max(1, Math.min(devicePixelRatio, 1.8, Math.sqrt(3.2e6 / (w * h || 1))) * LEVELS[tier()].res); // sharp, but never more points than the device can hold
canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); setTimeout(() => location.reload(), 300); });
renderer.setClearColor(0, 0);
const cam = new THREE.PerspectiveCamera(28, 1, 0.01, 10);
const ctl = new OrbitControls(cam, canvas);
Object.assign(ctl, { enableDamping: true, dampingFactor: 0.12, minDistance: 0.05, maxDistance: 2.2, zoomToCursor: true, rotateSpeed: 0.9 });
ctl.addEventListener("change", () => (dirty = true));
scene.add(cam); const studio = makeStudio(renderer, scene, cam);

// with the skull open, the brain is not sawn: it is drawn whole, after the rest
function drawScene() {
  pore.value = cut || mark >= 0 || shown.length ? 0 : 1; // no pores beside real openings
  const b = cut === "open" && L.brain, own = b ? [b.solid, b.ghost, ...(sel >= 0 && items[sel].k === "brain" ? selMesh : [])] : null; if (!b) return renderer.render(scene, cam);
  const was = scene.children.map((x) => x.visible); own.forEach((x) => (x.visible = false)); renderer.render(scene, cam);
  scene.children.forEach((x, i) => { x.visible = x.isLight || x === cam || (own.includes(x) && was[i]); }); renderer.clippingPlanes = []; renderer.autoClear = false; renderer.render(scene, cam); renderer.autoClear = true; renderer.clippingPlanes = [plane]; scene.children.forEach((x, i) => (x.visible = was[i]));
}
function paintScene() {
  pace(performance.now()); const v = LEVELS[tier()], far = cam.position.distanceTo(ctl.target) > 0.34; wearAll(far ? 1 : 0); // from this far the light triangles look the same; closer in, the same ones as in the still picture
  cam.updateMatrixWorld(); if (jaw || fol || intro || moveAt.equals(cam.matrixWorld)) studio.news = Math.max(studio.news, 8); moveAt.copy(cam.matrixWorld); // not the eye moved, but something else
  studio.scale = step.value = v.scale; thread.value = Math.max(2, renderer.getPixelRatio() * 1.5) * v.scale; studio.shadows = !cut; studio.power = glass ? 0.45 : 1; studio.slices = v.open; frameLight(true); studio.move(drawScene);
}
const moveAt = new THREE.Matrix4();
const frameLight = (moving) => { studio.fineShadow(!moving); studio.view(ctl.target, cam.position.distanceTo(ctl.target), moving); };
let fence = null; const gl = renderer.getContext();
function rest(now = false) { // the still picture gets better round by round. The next round waits until the graphics card is done with the last, so a finger never waits behind a queue
  const v = LEVELS[tier()]; studio.TOTAL = v.rest; if (studio.count() >= studio.TOTAL) return; if (fence && !now) { if (gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) return; gl.deleteSync(fence); fence = null; }
  if (jaw && jawHalf) { setJaw(...jawNow, true); dirty = false; } studio.FIRST = tier() > 2 ? 3 : 6; wearAll(0); step.value = 1; thread.value = Math.max(2, renderer.getPixelRatio() * 1.5); studio.shadows = !cut; studio.slices = 2; studio.power = glass ? 0.45 : 1; frameLight(false); studio.refine(drawScene); fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
}
const mat = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide, ...o });
let glass = false; const rimOf = { value: 0 }, edge = { value: 0 }, /* 1: see-through parts get a dark edge, for the white background */ veil = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true, side: THREE.DoubleSide, forceSinglePass: true });
const M = { ghost: mat({ transparent: true, opacity: 0.15, depthWrite: false, forceSinglePass: true }), sel: mat({ vertexColors: false, color: "#27d3c3", emissive: "#0b6f66", polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), xray: new THREE.MeshBasicMaterial({ color: "#27d3c3", transparent: true, opacity: 0.3, depthTest: false, depthWrite: false }) };

M.ghost.onBeforeCompile = (s) => { s.uniforms.rimOf = rimOf; s.uniforms.edge = edge; s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float rimOf,edge;").replace("#include <color_fragment>", "diffuseColor.rgb *= vColor.rgb;").replace("#include <opaque_fragment>", "if (rimOf > 0.5) { float q = 1.0 - abs(dot(normalize(vViewPosition), normal)); diffuseColor.a = 0.16 + 0.62 * q * q; outgoingLight = mix(outgoingLight, vec3(0.93, 0.97, 0.94) * (0.35 + 0.65 * q), 0.45); } else { float q = 1.0 - abs(dot(normalize(vViewPosition), normal)); diffuseColor.a = 0.055 + 0.3 * q * q; float g = dot(outgoingLight, vec3(0.3, 0.59, 0.11)); outgoingLight = mix(outgoingLight, vec3(g) * vec3(1.0, 1.02, 0.97), 0.6); } if (edge > 0.5) { float q = 1.0 - abs(dot(normalize(vViewPosition), normal)); outgoingLight *= mix(0.62, 0.24, q); diffuseColor.a *= 1.15; }\n#include <opaque_fragment>"); };
// The shaders of a layer are made ready beside the page, before the layer is shown; otherwise the first picture with it would hold everything up
const mats = {}, matOf = (k) => (mats[k] ??= material(k)), stand = new THREE.BufferGeometry(); for (const [n, s] of [["position", 3], ["normal", 3], ["color", 4]]) stand.setAttribute(n, new THREE.BufferAttribute(new Float32Array(s * 3), s));
const warmed = {}, idleJobs = [], warm = (m, key, shadow, cutOpen = false) => (warmed[key + (shadow ? "s" : "") + (cutOpen ? "c" : "")] ??= (() => { const g = new THREE.Group(), x = new THREE.Mesh(stand, m); x.receiveShadow = true; g.add(x); return studio.warm(g, shadow, cutOpen); })());
function warmLayer(k) { // what is needed before the layer is shown; the rest is made ready later, when nothing moves
  const full = warm(matOf(k), k, true); idleJobs.push(() => warm(matOf(k), k, false, true)); return intro && OVER.includes(k) ? Promise.all([full, warm(matOf(k), k, true, true)]) : full;
}
// before the model is cut open: a cut needs its own shaders
const cutWarm = () => Promise.race([Promise.all(Object.keys(L).filter((k) => layerState(k) !== HIDE).flatMap((k) => [warm(matOf(k), k, false, true)])), new Promise((r) => setTimeout(r, 2500))]);
const idleWarm = () => { const j = idleJobs.shift(); if (j) j(); }; let warmAt = 0;
const pending = {}, of = {}; // of: which structures make up a layer, in the order of its triangles

// Unpacking the model happens beside the page, so the finger is never held up. Where that is not allowed, the page does it itself
const crew = (() => {
  let w = null, n = 0; const wait = new Map(), alone = () => { w = null; wait.forEach(({ ok, no, m }) => job(m).then(ok, no)); wait.clear(); };
  try { w = new Worker(URL.createObjectURL(new Blob([__WORKER], { type: "text/javascript" }))); w.onerror = alone; w.onmessage = ({ data: { id, r, e } }) => { const x = wait.get(id); wait.delete(id); if (e) x.no(new Error(e)); else x.ok(r); }; } catch { w = null; }
  return (m) => (w ? new Promise((ok, no) => { wait.set(++n, { ok, no, m }); w.postMessage({ id: n, m }); }) : job(m));
})();
const grain = crew({ noise: 1 }).then((r) => setNoise(r.noise));
const table = (k) => { const T = new Float32Array(of[k].length * 4), c = new THREE.Color(), names = []; of[k].forEach((i, j) => { const it = items[i]; colorOf(it, c); if (k === "skin" && tints && tints[it.n]) c.set(tints[it.n]); if (k === "bones" && boneColors) { let n = names.indexOf(it.n); if (n < 0) n = names.push(it.n) - 1; c.set(PAL[n % PAL.length]); } T.set([c.r, c.g, c.b, extra(it)], j * 4); }); return T; };
const fetchGeo = (k, fine) => bin(fine ? k + "+" : k, (parts) => crew({ k, fine, parts, counts: of[k].map((i) => (fine ? items[i].all : items[i].c)), T: table(k), pits: k === "bones" ? meta.pits : null, lo: meta.lo, span: meta.span, keep: !fine && !!meta.layers[k].n0 }));

const BALL = new THREE.Sphere(new THREE.Vector3(0, 1.55, 0), 0.5); // nothing is ever left out of the picture by its place, so nobody has to work out how big it is
// A layer on the graphics card. sets[0]: the best triangles there are; sets[1]: the light ones, once the fine ones have come (they move under the finger)
function put(k, g) {
  const was = L[k], P = new THREE.BufferAttribute(g.pos, 3), N = new THREE.BufferAttribute(g.nor, 4, true), C = new THREE.BufferAttribute(g.col, 4, true), F = g.F && new THREE.BufferAttribute(g.F, 4), made = [];
  const base = () => { const b = new THREE.BufferGeometry(); b.setAttribute("position", P); b.setAttribute("normal", N); b.setAttribute("color", C); b.boundingSphere = BALL; if (k === "bones") b.setAttribute("rest", P); if (F) b.setAttribute("fib", F); made.push(b); return b; };
  const set = (idx, at) => ({ idx, at, solid: null, ghost: null }), l = { pos: g.pos, nor: g.nor, col: g.col, own: g.own, lit: g.lit, ten: g.ten, box: g.box, idx: g.idx, P, N, C, base, made, sets: [] };
  if (was) { of[k].reduce((o, i) => { const it = items[i]; it.li = it.i; it.lc = it.c; it.i = o; it.c = it.all; return o + it.all; }, 0); l.sets = [set(g.idx, (it) => [it.i, it.c]), set(was.idx, (it) => [it.li, it.lc])]; } else l.sets = [set(g.idx, (it) => [it.i, it.c])];
  if (was) { l.solid = was.solid; l.ghost = was.ghost; l.veil = was.veil; } else {
    const mk = (m, order) => { const x = new THREE.Mesh(new THREE.BufferGeometry(), m); x.frustumCulled = false; x.renderOrder = order; x.castShadow = x.receiveShadow = order < 1; x.customDepthMaterial = studio.deep; x.visible = false; scene.add(x); return x; };
    l.solid = mk(matOf(k), FRONT.indexOf(k) / 100); l.ghost = mk(M.ghost, 2); l.veil = mk(veil, 1.5); }
  speed.run = false; L[k] = l; rebuild(k); if (was) was.made.forEach((b) => b.dispose());
}
// what usually lies in front is drawn first, so what it covers costs nothing
const FRONT = ["areas", "skin", "fascia", "spaces", "muscles", "attach", "organs", "veins", "arteries", "nerves", "lymph", "senses", "joints", "teeth", "bones", "brain"];
const load = (k) => (pending[k] ??= (async () => { speed.busy++; try { const [g] = await Promise.all([fetchGeo(k, false), grain, warmLayer(k)]); put(k, g); } finally { speed.busy--; } })().catch((e) => { delete pending[k]; toast("This layer did not load. Check your connection and try again."); throw e; }));

let boneColors = false, tints = null; // tints: the colours some regions of the skin wear in a view of their own
function paint(k) { const l = L[k]; fill(l.col, { own: l.own, pos: l.pos, lit: l.lit, ten: l.ten }, table(k), k === "bones" ? meta.pits : null); l.C.needsUpdate = true; dirty = true; }
// which triangles of a layer are drawn, solid and faded
function rebuild(k) { studio.news = 12;
  const l = L[k]; if (!l) return; const list = of[k], now = new Uint8Array(list.length); let same = l.now && l.now.length === now.length, na = 0, ng = 0; list.forEach((i, j) => { now[j] = st[i]; if (same && l.now[j] !== st[i]) same = false; }); if (glass !== l.glass) { l.glass = glass; same = false; }
  if (same) return; l.now = now; dirty = true;
  for (const s of l.sets) { na = ng = 0; list.forEach((i, j) => { const n = s.at(items[i])[1]; if (now[j] === VIS) na += n; else if (now[j] === GHOST) ng += n; });
    for (const [name, want, n] of [["solid", VIS, na], ["ghost", GHOST, ng]]) { if (!n) { if (s[name]) s[name].setDrawRange(0, 0); continue; } if (!s[name]) { s[name] = l.base(); s[name].setIndex(new THREE.BufferAttribute(new Uint32Array(s.idx.length), 1)); }
      const a = s[name].index; let o = 0; list.forEach((i, j) => { if (now[j] !== want) return; const [q, c] = s.at(items[i]); a.array.set(s.idx.subarray(q, q + c), o); o += c; }); a.clearUpdateRanges(); a.addUpdateRange(0, n); a.needsUpdate = true; s[name].setDrawRange(0, n); } }
  if (k === "senses") eye.value = items.some((it, i) => it.n === "Iris" && st[i] === VIS) ? 1 : 0; l.solid.visible = na > 0; l.ghost.visible = ng > 0; l.veil.visible = ng > 0; l.veil.renderOrder = glass ? 1.5 : 20; l.ghost.renderOrder = glass ? 2 : 21; /* faded parts: only the nearest surface, as one clear film over everything else */ wear(l, l.low ? 1 : 0);
}
// puts the fine (0) or the light (1) triangles on
function wear(l, n) { const s = l.sets[n] || l.sets[0]; l.low = s !== l.sets[0]; if (s.solid) l.solid.geometry = s.solid; if (s.ghost) l.ghost.geometry = l.veil.geometry = s.ghost; }
const wearAll = (n) => { for (const k in L) wear(L[k], n); if (sel >= 0) pickOut(items[sel], n); };

/* ---------- state ---------- */
const save = () => { undo.push(st.slice()); if (undo.length > 60) undo.shift(); };
async function apply(fn, keep) {
  if (!keep) save();
  const need = new Set(); items.forEach((it, i) => { st[i] = live(it) ? fn(it, i) : HIDE; if (st[i] !== HIDE) need.add(it.k); });
  const miss = [...need].filter((k) => !L[k]); if (miss.length) { busy(true); try { await Promise.all(miss.map(load)); } catch { /* the toast already explains */ } busy(false); }
  Object.keys(L).forEach(rebuild); if (jaw && jaw.on) setJaw(...jawNow); if (cut) placeCap(); if (sel >= 0 && st[sel] === HIDE) select(-1); sync();
}
const boxOf = (list) => { const b = new THREE.Box3(); list.forEach((it) => b.union(new THREE.Box3(new THREE.Vector3(...it.b.slice(0, 3)), new THREE.Vector3(...it.b.slice(3))))); return b; };
let fly = null;
function look(box, dir, pad = 1.15, least = 0.14) {
  const c = box.getCenter(new THREE.Vector3()), h = box.getSize(new THREE.Vector3()).multiplyScalar(0.5);
  const v = dir ? new THREE.Vector3(...dir).normalize() : cam.position.clone().sub(ctl.target).normalize();
  // Fit the box as seen from v into the part of the screen that no panel covers
  const right = new THREE.Vector3(0, 1, 0).cross(v); if (right.lengthSq() < 1e-6) right.set(1, 0, 0); right.normalize(); const up = v.clone().cross(right);
  const half = (a) => Math.abs(a.x) * h.x + Math.abs(a.y) * h.y + Math.abs(a.z) * h.z, tan = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), free = 1 - (covered() + 60) / canvas.clientHeight, side = 1 - coveredX() / canvas.clientWidth;
  const d = Math.min(ctl.maxDistance, Math.max(least, half(v) + pad * Math.max(half(right) / (tan * cam.aspect * side), half(up) / (tan * free))));
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  fly = { t: still ? 1 : 0, p0: cam.position.clone(), t0: ctl.target.clone(), p1: c.clone().addScaledVector(v, d), t1: c.clone() }; dirty = true;
}
const HEAD = new THREE.Box3(new THREE.Vector3(-0.08, 1.42, -0.06), new THREE.Vector3(0.08, 1.74, 0.13)), NECK = new THREE.Box3(new THREE.Vector3(-0.1, 1.385, -0.06), new THREE.Vector3(0.1, 1.74, 0.13));

const FACE = new THREE.Box3(new THREE.Vector3(-0.075, 1.485, -0.055), new THREE.Vector3(0.075, 1.73, 0.13));

/* ---------- selection ---------- */
const selMesh = [new THREE.Mesh(new THREE.BufferGeometry(), M.xray), new THREE.Mesh(new THREE.BufferGeometry(), M.sel)];
selMesh.forEach((x, i) => { x.renderOrder = 3 + i; x.frustumCulled = false; x.visible = false; scene.add(x); });
const SIDE = { R: "Right", L: "Left", "": "Midline" };
// the chosen structure alone, drawn over its layer. Never dispose this: its buffers are the layer's own, and Safari then stops drawing the whole layer
function pickOut(it, n) { const l = L[it.k], s = l.sets[n] || l.sets[0]; if (!s.pick) { s.pick = l.base(); s.pick.setIndex(new THREE.BufferAttribute(s.idx, 1)); } s.pick.setDrawRange(...s.at(it)); selMesh.forEach((x) => { x.geometry = s.pick; }); }
function select(i) { studio.news = 12;
  if (i >= 0 && !L[items[i].k]) i = -1; /* its layer did not load */ sel = i; const it = items[i], card = $("#card"); card.hidden = i < 0; dirty = true; document.body.classList.toggle("has-card", i >= 0);
  selMesh.forEach((x) => { x.visible = i >= 0; }); M.sel.transparent = true; M.sel.opacity = !it ? 1 : THIN.has(it.k) ? 0.85 : it.k === "bones" ? 0.4 : 0.55; M.sel.depthWrite = false;
  if (!keepMarks) { const b = i >= 0 && it.k !== "attach" && BONES.includes(it.n) ? it : null; if (b !== lmBone) { lmBone = b; refreshMarks(); if (b && !THIN.has(b.k) && b.k !== "muscles") look(boxOf([b]), null, 1.3); } }
  if (i < 0) { showVias(null); return; } backTo = -1; if (!quiz) mayPush(); stars();
  pickOut(it, 0);
  $("#name").textContent = it.n; $("#side").textContent = SIDE[it.s]; $("#group").textContent = showRoute(it, i) ? { arteries: "Artery", veins: "Vein", nerves: "Nerve" }[it.k] : it.g; showVias(quiz ? null : it, i);
  const rows = notes(it); $("#info").replaceChildren(...rows.flatMap(([a, b]) => { const t = document.createElement("dt"), d = document.createElement("dd"); t.textContent = a; d.textContent = b; return [t, d]; }));
  const pg = pageOf(it), at = it.z ? [] : PG.s[it.n] || []; $("#ref").hidden = !it.z && !pg && !at.length; if (it.z) $("#ref").textContent = `Beyond your book. Checked with ${SRC[(MORE[it.n] || ["za"])[0]]}.`; else if (at.length) pageLinks($("#ref"), at, pg && at.includes(pg.p) ? pg.p : 0); else if (pg) $("#ref").textContent = `Book p. ${pg.p}: ${pg.t}`;
  $("#landm").hidden = !marksOf(it.n); $("#landm").textContent = it.k === "bones" ? "Open this bone alone" : "Open it alone"; $("#landm").onclick = () => openBone(it.n); boneMarks(it);
  const fam = family(it); $("#tree").hidden = fam.size < 2; $("#tree").textContent = `Show with its branches (${fam.size - 1})`; $("#tree").onclick = () => withBranches(it); $("#drawn").hidden = !it.x; $("#drawn").textContent = it.x === 2 ? "Real 3D model. We adjusted its position or shape here." : it.x === 3 ? "Real 3D model. Some of its branches are our drawing." : it.z ? "Drawing, not a real 3D model. Its size and exact limits are schematic." : "Drawing, not a real 3D model. It follows the described course; size and exact path are schematic.";
  $("#follow").hidden = !canFollow(it); $("#follow").onclick = () => follow(i); const mus = it.k === "muscles" && Object.keys(WORK).find((n) => WORK[n].test(it.n)); $("#jawgo").hidden = !mus; if (mus) $("#jawgo").onclick = () => startJaw(ACTS[mus][0][0], mus); $("#more").hidden = !rows.length; $("#info").hidden = true; $("#more").setAttribute("aria-expanded", "false"); P?.onSelect(it);
}

const family = (it) => { const set = new Set([it.n]); if (!THIN.has(it.k)) return set; for (let n = 0; n !== set.size; ) { n = set.size; items.forEach((x) => { if (x.k === it.k && live(x) && set.has(x.g)) set.add(x.n); }); } return set; };
async function withBranches(it) { const fam = family(it), side = it.s; sheet(null); closeMarks(); setCut(null); select(-1); const mine = (x) => x.k === it.k && fam.has(x.n) && (!side || !x.s || x.s === side); viaMarks = quiz ? null : new Set([...fam].flatMap(viaOf)); viaSide = side === "L" ? -1 : side ? 1 : 0; chapter = { t: it.n, main: { test: (n) => fam.has(n) }, dir: null }; $("#chip").hidden = false; $("#chipname").textContent = it.n; $("#chippage").textContent = "";
  const from = lineOf(it), low = Math.min(...items.filter(mine).map((x) => x.b[1])) < 1.525; // the trunk it springs from stays faintly in view, and so does the spine behind anything in the neck
  await apply((x) => (mine(x) ? VIS : (x.k === it.k && from.has(x.n) && (!side || !x.s || x.s === side)) || (x.k === "bones" && (/Bones of cranium/.test(x.g) || x.n === "Mandible" || (low && /ertebra|^Atlas|^Axis|^Hyoid|^Clavicle/.test(x.n)))) || x.k === "teeth" ? GHOST : HIDE)); look(boxOf(items.filter(mine)), side === "L" ? [1, 0.03, 0.5] : [-1, 0.03, 0.5], 1.3); }

/* ---------- the openings a vessel or nerve goes through ---------- */
const viaOf = (n) => (VIA[n] || []).map((x) => MARKS.findIndex((m) => m.n === x)).filter((i) => i >= 0);
let vias = [], viaMarks = null, viaSide = 1, backTo = -1;
const viaMat = new THREE.MeshBasicMaterial({ color: "#00e5d0" });
function showRoute(it, i) {
  if (!quiz) db.set("last", `s|${it.k}|${it.n}`);
  const box = $("#route"), thin = THIN.has(it.k), up = thin ? items.findIndex((x) => x.k === it.k && live(x) && x.n === it.g && (x.s === it.s || !x.s || !it.s)) : -1, l = thin ? viaOf(it.n) : []; box.replaceChildren(); box.hidden = up < 0 && !l.length;
  const leg = (t, ...kids) => box.append(el("div", { className: "leg" }, el("span", { textContent: t }), el("div", {}, ...kids)));
  if (up >= 0) { const b = el("button", { className: "par", textContent: it.g }); b.onclick = () => goTo(up); leg(it.k === "veins" ? "Drains into" : /gangli|plexus/i.test(it.n) ? "Joins" : "Branch of", b); }
  if (l.length) leg("Through", ...l.flatMap((m, j) => { const b = el("button", {}, el("i", { className: "rng" }), el("bdi", { textContent: MARKS[m].n })); b.onclick = () => openVia(m, i); return j ? [el("em", { textContent: "›", ariaHidden: "true" }), b] : [b]; }));
  return up >= 0;
}
function showVias(it, i) { // a ring and a name on each opening of the chosen structure
  vias.forEach((v) => { scene.remove(v.o); v.tag.remove(); }); vias = []; if (it && THIN.has(it.k)) viaOf(it.n).forEach((j) => { const m = MARKS[j], s = it.s === "L" && !m.one ? -1 : 1, o = new THREE.Group(), rings = [], q = m.p[m.p.length >> 1];
    if (m.t === "f" && m.e) [[m.p[0], m.d], [m.p2, m.d2]].forEach(([p, d]) => { if (p) { const x = ring(m, s, p, d); x.material = viaMat; x.renderOrder = 8; o.add(x); rings.push(x); } });
    const tag = el("button", { className: "via" }, el("i", { className: "rng" }), el("bdi", { textContent: m.n })); tag.dataset.off = 1; tag.onclick = () => openVia(j, i); $("#vias").append(tag); scene.add(o);
    vias.push({ i: j, o, rings, tag, at: new THREE.Vector3(q[0] * s, q[1], q[2]).addScaledVector(new THREE.Vector3(m.d[0] * s, m.d[1], m.d[2]), 0.0008), ok: false }); });
  stale = true; moved = 0; fillDots();
}
function seeVias() { // named only while the opening itself is in sight
  if (!vias.length) return; const r = canvas.getBoundingClientRect(), v = new THREE.Vector3();
  vias.forEach((x) => { v.copy(x.at).project(cam); x.ok = false; if (v.z > 1 || Math.abs(v.x) > 0.97 || Math.abs(v.y) > 0.97 || (cut && plane.distanceToPoint(x.at) < 0)) return; const [w, q] = hit(((v.x + 1) / 2) * r.width + r.left, ((1 - v.y) / 2) * r.height + r.top, VIS); x.ok = w < 0 || THIN.has(items[w].k) || q > cam.position.distanceTo(x.at) - 0.004; }); placeVias();
}
function placeVias() {
  const W = canvas.clientWidth, H = canvas.clientHeight, lo = wide() ? 66 : $("#chip").hidden && $("#bchip").hidden ? 76 : 124, hi = H - covered() + (wide() ? 0 : 6), x0 = coveredX() + 8, v = new THREE.Vector3(), put = [];
  vias.forEach((x) => { x.rings.forEach(fitRing); if (!x.ok) { x.tag.dataset.off = 1; return; } v.copy(x.at).project(cam); const w = x.tag.offsetWidth, h = 34, px = ((v.x + 1) / 2) * W, py = ((1 - v.y) / 2) * H; if (py < lo || py > hi || px < x0) { x.tag.dataset.off = 1; return; } const left = px > W * 0.62 || px + w + 26 > W, X = Math.max(x0, Math.min(W - w - 8, left ? px - w - 16 : px + 16)); let Y = Math.max(lo, Math.min(hi - h, py - h / 2)); for (let n = 0; n < 6; n++) { const o = put.find((q) => Math.abs(q[1] - Y) < h + 3 && X < q[0] + q[2] + 4 && q[0] < X + w + 4); if (!o) break; Y = o[1] + h + 4; } put.push([X, Y, w]); delete x.tag.dataset.off; x.tag.style.transform = `translate(${X}px, ${Y}px)`; });
}
// the opening on its own bone, with the vessel or nerve in it
const lineOf = (it) => { const l = new Set([it.n]); for (let g = it.g; g && !l.has(g); ) { const p = items.find((x) => x.k === it.k && x.n === g); if (!p) break; l.add(g); g = p.g; } return l; }; // a structure and everything it springs from
async function openVia(m, i) {
  const it = items[i], line = lineOf(it); // with its trunk, so it never starts in mid-air
  await openMark(m); await apply((x, j) => (x.k === it.k && line.has(x.n) && x.s !== "L" ? VIS : st[j]), true); backTo = i; const b = $("#mback"); b.hidden = false; b.textContent = `Back to ${it.n}`;
}
const goBack = async () => { const i = backTo; closeMarks(); setCut(null); await withBranches(items[i]); select(i); };

/* ---------- picking ---------- */
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0); let cut = null;
function hit(x, y, want) {
  const r = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2), cam);
  const o = ray.ray.origin, d = ray.ray.direction; let best = Infinity, who = -1;
  for (let i = 0; i < items.length; i++) {
    if (st[i] !== want) continue; const it = items[i], l = L[it.k]; if (!l) continue;
    let a = 0, b = best; if (!(jaw && it.mv)) for (let e = 0; e < 3 && a <= b; e++) { const oo = o.getComponent(e), inv = 1 / d.getComponent(e), p = (it.b[e] - oo) * inv, q = (it.b[e + 3] - oo) * inv; a = Math.max(a, Math.min(p, q)); b = Math.min(b, Math.max(p, q)); } if (a > b) continue;
    const P = l.pos, X = l.idx, BX = jaw && it.mv ? null : l.box, end = it.i + it.c, ix = 1 / d.x, iy = 1 / d.y, iz = 1 / d.z;
    for (let q = it.i; q < end; q += 3) {
      if (BX && (q === it.i || q % (CHUNK * 3) === 0)) { // a whole box of triangles that the finger's ray misses is passed over at once
        for (; q < end; q = (Math.floor(q / (CHUNK * 3)) + 1) * CHUNK * 3) { const o6 = Math.floor(q / (CHUNK * 3)) * 6, x0 = (BX[o6] - o.x) * ix, x1 = (BX[o6 + 3] - o.x) * ix, y0 = (BX[o6 + 1] - o.y) * iy, y1 = (BX[o6 + 4] - o.y) * iy, z0 = (BX[o6 + 2] - o.z) * iz, z1 = (BX[o6 + 5] - o.z) * iz; if (Math.max(0, Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)) <= Math.min(best, Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)) + 1e-7) break; }
        if (q >= end) break;
      }
      const A = X[q] * 3, B = X[q + 1] * 3, C = X[q + 2] * 3, ax = P[A], ay = P[A + 1], az = P[A + 2], e1x = P[B] - ax, e1y = P[B + 1] - ay, e1z = P[B + 2] - az, e2x = P[C] - ax, e2y = P[C + 1] - ay, e2z = P[C + 2] - az;
      const px = d.y * e2z - d.z * e2y, py = d.z * e2x - d.x * e2z, pz = d.x * e2y - d.y * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-16) continue;
      const iv = 1 / det, tx = o.x - ax, ty = o.y - ay, tz = o.z - az, u = (tx * px + ty * py + tz * pz) * iv; if (u < 0 || u > 1) continue;
      const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (d.x * qx + d.y * qy + d.z * qz) * iv; if (v < 0 || u + v > 1) continue;
      const t = (e2x * qx + e2y * qy + e2z * qz) * iv; if (t <= 0 || t >= best) continue;
      if (cut && !(cut === "open" && it.k === "brain") && plane.normal.x * (o.x + d.x * t) + plane.normal.y * (o.y + d.y * t) + plane.normal.z * (o.z + d.z * t) + plane.constant < 0) continue;
      best = t; who = i;
    }
  }
  return [who, best];
}
const fitRing = (x) => { const k = (Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * 2) / canvas.clientHeight, { U, V, w, ru, rv, at } = x.userData, px = cam.position.distanceTo(at) * k, f = Math.max(1.08, (7 * px) / Math.max(ru, rv)); x.matrix.makeBasis(U.clone().multiplyScalar(ru * f), V.clone().multiplyScalar(rv * f), w.clone().multiplyScalar(f * Math.min(ru, rv))).setPosition(at); x.matrixWorldNeedsUpdate = true; };
function pick(x, y) {
  let [who, dist] = hit(x, y, VIS);
  if (who < 0 || !THIN.has(items[who].k)) for (const [dx, dy] of [[7, 0], [-7, 0], [0, 7], [0, -7], [5, 5], [-5, 5], [5, -5], [-5, -5]]) { const [w, d] = hit(x + dx, y + dy, VIS); if (w >= 0 && (who < 0 || (THIN.has(items[w].k) && d < dist + 0.002))) { who = w; dist = d; break; } }
  return who >= 0 ? who : hit(x, y, GHOST)[0];
}
let down = null, fingers = 0;
canvas.addEventListener("pointerdown", (e) => { fingers++; down = fingers === 1 ? [e.clientX, e.clientY, performance.now()] : null; fly = null; sheet(null); });
canvas.addEventListener("pointercancel", () => { fingers = 0; down = null; });
addEventListener("pointerup", (e) => { fingers = Math.max(0, fingers - 1); if (!down || e.target !== canvas) return; const [x, y, t] = down; down = null; if (intro) return; if (Math.hypot(e.clientX - x, e.clientY - y) < 9 && performance.now() - t < 500) { if (quiz) return quizTap(e.clientX, e.clientY); if (jaw) return jawTap(e.clientX, e.clientY); if (fol) return $("#fplay").click(); const m = shown.length ? pickMark(e.clientX, e.clientY) : null; if (m) selectMark(m.i, m.s); else { selectMark(-1); select(pick(e.clientX, e.clientY)); } } });

/* ---------- landmarks on the bones ---------- */
const TYPES = { f: ["Foramina", "Foramen or canal", "#7c5cff"], g: ["Fossae and grooves", "Fossa or groove", "#12a150"], p: ["Processes and prominences", "Process", "#ff7a1a"], l: ["Lines and sutures", "Line or suture", "#e0245e"], s: ["Parts and surfaces", "Part or surface", "#0b8bd9"] }, KINDS = Object.keys(TYPES).join("");
MARKS.forEach((m) => { const f = (PG.f || {})[m.n]; if (f) { m.s = f; delete m.nb; } else if (f === 0) m.nb = 1; });
const PAGES = [[1, "Norma verticalis"], [3, "Norma frontalis"], [6, "Norma occipitalis"], [7, "Norma lateralis"], [11, "Pterygopalatine fossa"], [12, "Norma basalis externa"], [17, "Roof of the cranial cavity"], [18, "Anterior cranial fossa"], [20, "Middle cranial fossa"], [23, "Posterior cranial fossa"], [27, "Skull of the newborn"], [29, "Sex differences and fractures"], [31, "Mandible"], [35, "Muscles attached to the mandible"], [37, "Nerves and vessels of the mandible"], [39, "Age and sex of the mandible"], [42, "Hyoid bone"], [43, "Temporal and infratemporal fossae"], [44, "Muscles of mastication"], [46, "Temporomandibular joint"], [49, "Trigeminal nerve"], [51, "Maxillary nerve"], [55, "Sphenopalatine ganglion"], [59, "Mandibular nerve"], [65, "Otic ganglion"], [67, "Maxillary artery"], [69, "Middle meningeal artery"], [71, "Branches of the maxillary artery"], [73, "Pterygoid venous plexus"], [75, "Scalp"], [79, "Face: muscles"], [83, "Face: nerves"], [85, "Face: vessels"], [89, "Parotid gland"], [97, "Folds of dura mater"], [99, "Dural venous sinuses"], [103, "Cavernous sinus"], [105, "Emissary veins"], [107, "Pituitary gland"], [108, "Oral cavity"], [111, "Tongue"], [119, "Soft palate"], [122, "Pharynx"], [125, "Gaps in the wall of the pharynx"], [127, "Cavity of the pharynx"], [129, "Palatine tonsil"], [131, "Nose"], [137, "Paranasal sinuses"], [141, "Ear"], [145, "Facial nerve"], [147, "Orbit"], [153, "Cervical fascia"], [155, "Posterior triangle"], [160, "External jugular vein"], [161, "Root of the neck"], [163, "Sternomastoid"], [165, "Anterior triangle"], [166, "Digastric triangle"], [167, "Carotid triangle"], [169, "Muscular and submental triangles"], [171, "Median region of the neck"], [173, "Thyroid gland"], [175, "Common and external carotid arteries"], [177, "Facial artery"], [179, "Lingual artery"], [181, "Internal carotid artery"], [183, "Internal jugular vein"], [185, "Suprahyoid muscles"], [189, "Styloid apparatus"], [191, "Extrinsic muscles of the tongue"], [195, "Submandibular gland"], [201, "Sublingual gland"], [202, "Submandibular ganglion"], [203, "Glossopharyngeal nerve"], [205, "Vagus nerve"], [207, "Laryngeal nerves"], [209, "Accessory nerve"], [211, "Hypoglossal nerve"], [213, "Ansa cervicalis"], [214, "Larynx"], [216, "Muscles of the larynx"], [217, "Nerves and vessels of the larynx"], [218, "Lymph nodes of the head and neck"]], LASTPAGE = 220;
const pageName = (p) => PAGES.filter((x) => x[0] <= p).pop()[1], SKULL = /^((Frontal|Parietal|Occipital|Temporal|Sphenoid|Ethmoid|Zygomatic|Nasal|Lacrimal|Palatine|Inferior nasal concha) bone|Maxilla|Vomer|Mandible)(\||$)/, APART = { test: (b) => !SKULL.test(b) };
const AROUND = [[/^Parotid/, /^(Mandible|Temporal bone|Zygomatic bone)$/], [/^Submandibular/, /^(Mandible|Hyoid bone|Mylohyoid muscle)$/], [/^Maxillary artery/, /^(Mandible|Temporal bone|Sphenoid bone|Maxilla|Zygomatic bone)$|^Lateral pterygoid/], [/^(Maxillary nerve|Infraorbital nerve|Palpebral)/, /^(Temporal bone|Sphenoid bone|Maxilla|Zygomatic bone|Palatine bone)$/], [/^(Mandibular nerve|Auriculotemporal)/, /^(Temporal bone|Sphenoid bone|Mandible)$/], [/^(Nasopalatine|Greater palatine)/, /^(Maxilla|Palatine bone)$/], [/^Facial nerve/, /^(Temporal bone|Mandible)$/], [/^Temporalis/, /^(Temporal bone|Parietal bone|Frontal bone|Sphenoid bone|Zygomatic bone|Mandible)$/], [/^Medial pterygoid/, /^(Sphenoid bone|Maxilla|Palatine bone|Mandible)$/], [/^(Orbicularis oris|Gingiva)/, /^(Maxilla|Mandible)$/], [/^Auditory tube/, /^(Temporal bone|Sphenoid bone)$/], [/^Mucous membrane of cheek/, /^(Maxilla|Mandible)$/]];
const BONES = [...new Set(MARKS.flatMap((m) => m.b.split("|")))].sort((a, b) => MARKS.filter((m) => m.b.includes(b)).length - MARKS.filter((m) => m.b.includes(a)).length), HARD = /^(Hyoid bone|Atlas|Axis|Vertebra|Clavicle|First rib|Manubrium|Thyroid cartilage|Cricoid cartilage|Arytenoid)/, isHard = (n) => SKULL.test(n) || HARD.test(n), marksOf = (n) => MARKS.filter((m) => liveM(m) && m.b.split("|").includes(n)).length;
const V3 = (a) => new THREE.Vector3(...a), dotG = new THREE.SphereGeometry(1, 14, 10);
let pv = null, lmAll = false, lmBone = null, keepMarks = false; // landmarks on the current view: everywhere, or on the tapped bone
let shown = [], mark = -1, bone = null, kinds = new Set(KINDS), markSide = "";
// Each landmark wears its own shape: a ring on the rim of a foramen, a patch that hugs a fossa or a process, a line along a groove or a suture
const patchMat = (c, k) => { const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 loc; varying vec4 vLoc;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvLoc = loc;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec4 vLoc;").replace("#include <color_fragment>", `#include <color_fragment>\nfloat q = length(vLoc.xy); if (q > 1.0 || abs(vLoc.z) > 1.0) discard; float e = smoothstep(1.0 - abs(vLoc.w) * 1.3, 1.0 - abs(vLoc.w) * 0.7, q); diffuseColor.a = mix(vLoc.w > 0.0 ? ${k} : ${k} * 0.3, 0.95, e) * opacity;`); };
  return m; };
const markMat = Object.fromEntries(Object.entries(TYPES).map(([k, [, , c]]) => [k, new THREE.MeshBasicMaterial({ color: c, transparent: true })])), patches = Object.fromEntries(Object.entries(TYPES).map(([k, [, , c]]) => [k, patchMat(c, "0.42")])), hotMat = new THREE.MeshBasicMaterial({ color: "#00e5d0", transparent: true }), hotPatch = patchMat("#00e5d0", "0.6"), patchCache = {};
const axes = (d, s) => { const w = new THREE.Vector3(d[0], d[1], d[2]).normalize(), up = Math.abs(w.y) > 0.98 ? new THREE.Vector3(0, 0, w.y > 0 ? -1 : 1) : new THREE.Vector3(0, 1, 0), u = up.cross(w).normalize(), v = w.clone().cross(u); [u, v, w].forEach((x) => { x.x *= s; }); return [u, v, w]; };
function patchOf(i, s) {
  const m = MARKS[i], lone = bone && bone !== "Whole skull" ? bone : "", key = i + "," + s + lone; if (patchCache[key]) return patchCache[key];
  const [ru, rv, rot, dep, one] = m.e, [u, v, w] = axes(m.d, s), c = [m.p[0][0] * s, m.p[0][1], m.p[0][2]], a = (rot * Math.PI) / 180, U = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a)).multiplyScalar(1000 / ru), W2 = v.clone().multiplyScalar(Math.cos(a)).addScaledVector(u, -Math.sin(a)).multiplyScalar(1000 / rv), D = w.clone().multiplyScalar(1000 / dep), edge = Math.min(0.45, 0.45 / Math.min(ru, rv)) * (ru * rv > 90 ? -1 : 1), R = Math.hypot(ru, rv, dep) / 1000, P = [], Q = [], names = lone && !APART.test(m.b) ? [lone] : m.b.split("|").filter((n) => !lone || items.some((it, j) => it.n === n && st[j] !== HIDE)), sd = s > 0 ? "R" : "L";
  items.forEach((it) => { if (!names.includes(it.n) || it.k === "attach" || it.k === "skin" || (it.s && it.s !== sd && Math.abs(c[0]) > 0.0001)) return; const l = L[it.k]; if (!l) return; if ([0, 1, 2].some((e) => it.b[e] > c[e] + R || it.b[e + 3] < c[e] - R)) return;
    const q = new Float32Array(9); for (let k = it.i; k < it.i + it.c; k += 3) { let n = 0, lo0 = 9, hi0 = -9, lo1 = 9, hi1 = -9, lo2 = 9, hi2 = -9;
      for (let e = 0; e < 3; e++) { const j = l.idx[k + e], x = l.pos[j * 3] - c[0], y = l.pos[j * 3 + 1] - c[1], z = l.pos[j * 3 + 2] - c[2], a0 = x * U.x + y * U.y + z * U.z, a1 = x * W2.x + y * W2.y + z * W2.z, a2 = x * D.x + y * D.y + z * D.z; q[e * 3] = a0; q[e * 3 + 1] = a1; q[e * 3 + 2] = a2; if (a0 < lo0) lo0 = a0; if (a0 > hi0) hi0 = a0; if (a1 < lo1) lo1 = a1; if (a1 > hi1) hi1 = a1; if (a2 < lo2) lo2 = a2; if (a2 > hi2) hi2 = a2; n += l.nor[j * 4] * w.x + l.nor[j * 4 + 1] * w.y + l.nor[j * 4 + 2] * w.z; }
      if (lo0 > 1 || hi0 < -1 || lo1 > 1 || hi1 < -1 || lo2 > 1 || hi2 < -1 || (one && (one < 0 ? -n < -one : n < (one > 1 ? one : 8)))) continue; for (let e = 0; e < 3; e++) { const j = l.idx[k + e] * 3; P.push(l.pos[j], l.pos[j + 1], l.pos[j + 2]); Q.push(q[e * 3], q[e * 3 + 1], q[e * 3 + 2], edge); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("loc", new THREE.Float32BufferAttribute(Q, 4)); return (patchCache[key] = g);
}
const ringG = {}; // an oval ring that fits the rim
function ring(m, s, p, d) { const [ru, rv, rot] = m.e, k = Math.max(ru, rv) > 3, g = (ringG[k] ??= (() => { const t = new THREE.TorusGeometry(1, Math.max(ru, rv) > 3 ? 0.1 : 0.16, 8, 40); return t; })()), x = new THREE.Mesh(g, markMat[m.t]), [u, v, w] = axes(d, s), a = (rot * Math.PI) / 180, U = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a)), V = v.clone().multiplyScalar(Math.cos(a)).addScaledVector(u, -Math.sin(a)); x.matrixAutoUpdate = false; x.userData = { U, V, w, ru: ru / 1000, rv: rv / 1000, at: new THREE.Vector3(p[0] * s, p[1], p[2]).addScaledVector(w, 0.0006) }; return x; }
let inside = false; // the open landmark lies inside its bone, so the bone is drawn faintly
const halfModel = () => items.some((it, i) => it.k === "bones" && it.s === "L" && st[i] !== HIDE);
function drawMarks(list, only) {
  shown.forEach((s) => { s.o.children.forEach((x) => { if (x.userData.tube) x.geometry.dispose(); }); scene.remove(s.o); }); shown = []; stale = true; moved = 0;
  const up = new Set(items.filter((it, j) => st[j] === VIS || ((viaMarks || inside) && st[j] === GHOST)).map((it) => it.n)), single = bone && bone !== "Whole skull";
  list.filter((i) => { const b = MARKS[i].b.split("|"); if (!liveM(MARKS[i])) return false; return MARKS[i].t === "l" && !single ? b.every((n) => up.has(n)) : b.some((n) => up.has(n)); }).forEach((i) => { const m = MARKS[i], mid = m.one || m.p.every((p) => Math.abs(p[0]) < 0.002), sides = mid ? [1] : only ? [only] : halfModel() ? [1, -1] : [1];
    sides.forEach((s) => { const g = new THREE.Group(), pts = m.p.map((p) => new THREE.Vector3(p[0] * s, p[1], p[2])); scene.add(g); shown.push({ i, s, o: g, rings: [], pts: pts.length > 1 ? pts : [m.p[0], m.p2].filter(Boolean).map((p) => new THREE.Vector3(p[0] * s, p[1], p[2])), at: pts[pts.length >> 1], nd: new THREE.Vector3(m.d[0] * s, m.d[1], m.d[2]).normalize() }); }); });
  dotSet = []; fillDots(); dress(); scaleMarks(); dirty = true;
}
function shapeOf(S) {
  const { i, s, o: g, rings } = S, m = MARKS[i], single = bone && bone !== "Whole skull";
  if (m.p.length > 1) [m.p, ...(m.q || [])].forEach((path, w) => { const bit = single && m.z ? 1 << m.b.split("|").indexOf(bone) : 0, runs = [[]]; path.forEach((p, j) => { if (bit && !(parseInt(m.z[w][j], 16) & bit)) { if (runs.at(-1).length) runs.push([]); } else runs.at(-1).push(new THREE.Vector3(p[0] * s, p[1], p[2])); });
    runs.filter((v) => v.length > 1).forEach((v) => { const c = new THREE.CatmullRomCurve3(v), t = new THREE.Mesh(new THREE.TubeGeometry(c, Math.max(8, v.length * 2), (m.r ? m.r : m.t === "l" ? 0.55 : 0.7) / 1000, 6), hotMat); t.userData.tube = 1; g.add(t); }); });
  else if (m.t === "f") [[m.p[0], m.d], [m.p2, m.d2]].forEach(([p, d]) => { if (p) { const x = ring(m, s, p, d); x.material = hotMat; g.add(x); rings.push(x); } });
  else { const x = new THREE.Mesh(patchOf(i, s), hotPatch); x.userData.patch = 1; x.frustumCulled = false; g.add(x); }
  g.children.forEach((c) => { c.renderOrder = c.userData.patch ? 7 : 8; });
}
const dress = () => { shown.forEach((s) => { const hot = s.i === mark && s.s === markSide, has = s.o.children.length; if (hot && !has) shapeOf(s); else if (!hot && has) { s.o.children.forEach((x) => { if (x.userData.tube) x.geometry.dispose(); }); s.o.clear(); s.rings.length = 0; } }); fillDots(); };
// One small dot for each landmark. Dots never overlap: from afar the view shows the ones with room, closer up the rest appear
let dotSet = [], stale = false, settling = false, softly = false /* drawn again, but with nothing new to see */, moved = 0;
const dotGeo = new THREE.BufferGeometry(), dotMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { size: { value: 13 * renderer.getPixelRatio() }, dim: { value: 1 } }, vertexShader: "attribute vec3 tint; varying vec3 vT; uniform float size; void main() { vT = tint; vec4 q = modelViewMatrix * vec4(position, 1.0); q.xyz -= normalize(q.xyz) * 0.004; gl_Position = projectionMatrix * q; gl_PointSize = size; }", fragmentShader: "varying vec3 vT; uniform float dim; void main() { float r = length(gl_PointCoord - 0.5) * 2.0, e = 0.12; float a = 1.0 - smoothstep(1.0 - e, 1.0, r); if (a <= 0.0) discard; gl_FragColor = vec4(mix(vT, vec3(1.0), smoothstep(0.62, 0.62 + e, r)), a * dim); }" });
const dots = new THREE.Points(dotGeo, dotMat); dots.frustumCulled = false; dots.renderOrder = 6; dots.visible = false; scene.add(dots);
function fillDots() { const l = dotSet.filter((s) => s.o.visible && s.i !== mark && !vias.some((v) => v.i === s.i)), P = [], T = [], c = new THREE.Color(); l.forEach((s) => { P.push(...s.at); c.set(TYPES[MARKS[s.i].t][2]).convertLinearToSRGB(); T.push(c.r, c.g, c.b); }); dotGeo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); dotGeo.setAttribute("tint", new THREE.Float32BufferAttribute(T, 3)); dots.visible = l.length > 0; dotMat.uniforms.dim.value = mark >= 0 ? 0.35 : 1; dirty = true; }
const farMat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, clipping: true, vertexShader: "#include <clipping_planes_pars_vertex>\nvarying float vD; void main() { vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); vD = length(mvPosition.xyz); gl_Position = projectionMatrix * mvPosition;\n#include <clipping_planes_vertex>\n}", fragmentShader: "#include <clipping_planes_pars_fragment>\nvarying float vD; void main() {\n#include <clipping_planes_fragment>\nfloat k = clamp(vD / 3.0, 0.0, 0.9999) * 255.0; gl_FragColor = vec4(floor(k) / 255.0, fract(k), 0.0, 1.0); }" });
let farRT = null;
function settle() { // once the view rests: what is really in sight, and has room
  const slack = layerState("skin") === 2 ? 0.0035 : 0.0006; // under the skin no dot of a bone may shine through
  stale = false; if (!shown.length) { if (dots.visible) { dotSet = []; fillDots(); settling = true; } return; }
  const W = canvas.clientWidth, H = canvas.clientHeight, w = W >> 1, h = H >> 1; if (!farRT || farRT.width !== w || farRT.height !== h) { farRT?.dispose(); farRT = new THREE.WebGLRenderTarget(w, h); }
  const off = scene.children.filter((x) => x.visible && (x === dots || shown.some((s) => s.o === x) || (x.material && x.material.transparent))); off.forEach((x) => (x.visible = false));
  if (cap?.visible) { cap.visible = false; off.push(cap); } scene.overrideMaterial = farMat; renderer.setRenderTarget(farRT); renderer.clear(); renderer.shadowMap.autoUpdate = false; drawScene(); renderer.shadowMap.autoUpdate = true; const B = new Uint8Array(w * h * 4); renderer.readRenderTargetPixels(farRT, 0, 0, w, h, B); renderer.setRenderTarget(null); scene.overrideMaterial = null; off.forEach((x) => (x.visible = true));
  const v = new THREE.Vector3(), old = new Set(dotSet), got = [], ok = shown.filter((s) => { if (!s.o.visible) return false; v.copy(s.at).project(cam); if (v.z > 1 || Math.abs(v.x) > 0.98 || Math.abs(v.y) > 0.98 || (cut && plane.distanceToPoint(s.at) < 0)) return false; s.xy = [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H]; if (s.i === mark) return true; const d = cam.position.distanceTo(s.at); if (!viaMarks && v.copy(cam.position).sub(s.at).normalize().dot(s.nd) < 0.05) return false;
    const X = s.xy[0] >> 1, Y = h - 1 - (s.xy[1] >> 1); let far = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const q = ((Math.min(h - 1, Math.max(0, Y + a))) * w + Math.min(w - 1, Math.max(0, X + b))) * 4; far = Math.max(far, B[q + 3] ? ((B[q] + B[q + 1] / 255) / 255) * 3 : 9); } return far > d - slack; });
  ok.sort((a, b) => (b.i === mark) - (a.i === mark) || old.has(b) - old.has(a) || (MARKS[a.i].nb || 0) - (MARKS[b.i].nb || 0) || KINDS.indexOf(MARKS[a.i].t) - KINDS.indexOf(MARKS[b.i].t)); ok.forEach((s) => { if (got.every((q) => Math.hypot(q.xy[0] - s.xy[0], q.xy[1] - s.xy[1]) > 21)) got.push(s); });
  dotSet = got; fillDots(); settling = true;
}
function refreshMarks() {
  document.querySelector("[data-marks]").setAttribute("aria-pressed", lmAll); if (bone || $("#mpass").getAttribute("aria-pressed") === "true") return;
  const list = MARKS.map((m, i) => i).filter((i) => kinds.has(MARKS[i].t) && (lmAll || (lmBone ? MARKS[i].b.split("|").includes(lmBone.n) : pv ? pv.marks.has(i) : viaMarks && viaMarks.has(i))));
  if (!list.length && !shown.length) return;
  drawMarks(list, lmAll ? 0 : lmBone ? { R: 1, L: -1 }[lmBone.s] || 0 : pv ? +!!pv.right : viaMarks ? viaSide : 0); dress();
}
function boneMarks(it) {
  const l = BONES.includes(it.n) ? MARKS.map((m, i) => [m, i]).filter(([m]) => liveM(m) && m.b.split("|").includes(it.n)) : []; $("#lmwrap").hidden = !l.length; $("#lmcount").textContent = `Landmarks (${l.length})`;
  $("#lmrow").replaceChildren(...l.map(([m, i]) => { const b = el("button", {}, dot(TYPES[m.t][2]), el("bdi", { textContent: m.n })); b.onclick = () => openMark(i); return b; })); $("#lmrow").scrollLeft = 0;
}
// A foramen keeps its real size close up, and never gets smaller than a finger can find from afar
function scaleMarks() { const k = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * 2 / canvas.clientHeight; shown.forEach((s) => s.rings.forEach((x) => { const { U, V, w, ru, rv, at } = x.userData, px = cam.position.distanceTo(at) * k, f = Math.max(1.08, ((s.i === mark ? 8 : 4.5) * px) / Math.max(ru, rv)), t = f * Math.min(ru, rv); x.matrix.makeBasis(U.clone().multiplyScalar(ru * f), V.clone().multiplyScalar(rv * f), w.clone().multiplyScalar(t)).setPosition(at); x.matrixWorldNeedsUpdate = true; })); }
function pickMark(x, y, only = -1) {
  const r = canvas.getBoundingClientRect(), v = new THREE.Vector3(), [who, dist] = hit(x, y, VIS), P = who >= 0 ? ray.ray.origin.clone().addScaledVector(ray.ray.direction, dist) : null; let best = 1e9, got = null;
  const flat = (p) => { v.copy(p).project(cam); return [((v.x + 1) / 2) * r.width + r.left, ((1 - v.y) / 2) * r.height + r.top]; }, seen = (p, a, b) => { if (cut && plane.distanceToPoint(p) < 0) return false; const [w, q] = hit(a, b, VIS); return w < 0 || q > cam.position.distanceTo(p) - 0.004; };
  if (only < 0) { let g = null, b = 24; [...dotSet, ...shown.filter((s) => s.i === mark && s.s === markSide)].forEach((s) => { if (!s.o.visible) return; const [p, q] = flat(s.at), d = Math.hypot(p - x, q - y); if (d < b) { b = d; g = s; } }); return g; }
  shown.forEach((s) => { if (!s.o.visible || (only >= 0 && s.i !== only)) return; const m = MARKS[s.i]; let score = 1e9;
    if (m.e && m.t !== "f") { if (!P) return; const [ru, rv, rot, dep] = m.e, [a, b, c] = axes(m.d, s.s), q = P.clone().sub(s.pts[0]).multiplyScalar(1000), t = (rot * Math.PI) / 180, x0 = q.dot(a), y0 = q.dot(b), e = Math.hypot((x0 * Math.cos(t) + y0 * Math.sin(t)) / ru, (y0 * Math.cos(t) - x0 * Math.sin(t)) / rv); if (e < 1.05 && Math.abs(q.dot(c)) < dep * 1.05) score = 3 + Math.min(9, (ru * rv) / 40); }
    else for (const p of s.pts) { const [a, b] = flat(p), d = Math.hypot(a - x, b - y), z = m.t === "f" && m.e ? d - 4 : d; if (z < 14 && seen(p, a, b)) score = Math.min(score, z); }
    if (score < best) { best = score; got = s; } });
  return got;
}
const passing = (m) => FORAMINA.find((f) => f.t === m.n);
function selectMark(i, side = 1) { if (!quiz && MARKS[i]) db.set("last", "m|" + MARKS[i].n);
  if (i >= 0) { keepMarks = true; select(-1); keepMarks = false; } mark = i; markSide = side; backTo = -1; $("#mback").hidden = true; const c = $("#mcard"); c.hidden = i < 0; $("#tag").hidden = i < 0; document.body.classList.toggle("has-mark", i >= 0);
  dress(); scaleMarks(); dirty = true; if (i < 0) return; if (!quiz) mayPush(); stars();
  const m = MARKS[i], [t, ar] = TYPES[m.t];
  $("#mname").textContent = $("#tag").textContent = m.n; $("#mtype").textContent = ar; $("#mbone").textContent = m.b.split("|").join(", ");
  $("#mnote").hidden = !m.w; $("#mnotelabel").textContent = m.t === "f" && !/^(Leads|Leave|Opens|Opening|Lodges|Part|Site|In |Not |From |Winding|Upper|Lower)/.test(m.w || "") ? "Transmits:" : "Note:"; $("#mtext").textContent = m.w || "";
  const at = PG.m[m.n] || []; if (m.nb) $("#mpage").textContent = m.nb === 2 ? `Beyond your book. Checked with ${SRC[m.u] || SRC.rn}.` : "Extra: not named in your book"; else if (at.length) pageLinks($("#mpage"), at, m.s); else $("#mpage").textContent = m.s > LASTPAGE ? `Book, chapter that begins on p. ${m.s}: ${pageName(m.s)}` : `Book p. ${m.s}: ${pageName(m.s)}`; $("#mabout").hidden = !m.a; $("#mpass").hidden = !passing(m); $("#mpass").setAttribute("aria-pressed", false);
}
function lookMark(i, side = 1, second) {
  const m = MARKS[i], d = second && m.d2 ? m.d2 : m.v || m.d, b = new THREE.Box3(); m.p.forEach((p) => b.expandByPoint(new THREE.Vector3(p[0] * side, p[1], p[2])));
  if (m.k) { const c = b.getCenter(new THREE.Vector3()), k = m.k / 1000; b.set(new THREE.Vector3(c.x - k, c.y - k, c.z - k), new THREE.Vector3(c.x + k, c.y + k, c.z + k)); } else b.expandByScalar(Math.max(m.b === "Tympanic membrane" ? 0.007 : 0.012, m.e ? (Math.max(m.e[0], m.e[1]) * 1.5) / 1000 : 0.03 - b.getSize(new THREE.Vector3()).length() / 2)); look(b, [d[0] * side, d[1], d[2]], 1.05, m.k ? 0.07 : 0.14);
}
// Landmarks on the inner side of the right half are hidden by the left half, so cut it away
const cutFor = (i) => { const m = MARKS[i], put = (a, v) => { setCut(a); level(v); placeCap(); }; if (m.c === "y") setCut("open"); else if (m.c === "r") roofCut(); else if (m.c === "n") put("x", m.p[0][0] + 0.002); else setCut(m.d[0] > 0.45 && m.p[0][0] < 0.002 && !APART.test(m.b) ? "x" : null); };
// bone: a bone's name, or null for the whole skull
async function openBone(b, i = -1) {
  const m = MARKS[i], names = b ? [b] : [...new Set(MARKS.flatMap((x) => x.b.split("|")))].filter((n) => !APART.test(n)), hide = m && !b && m.h ? new RegExp(m.h) : null;
  sheet(null); select(-1); selectMark(-1); setCut(null); bone = b || "Whole skull"; chapter = null; $("#chip").hidden = true;
  const below = m && !b && m.d[1] < -0.4, soft = b && APART.test(b), own = m && (soft || m.x) ? m.b.split("|") : null, near = own && soft && !own.some((n) => SKULL.test(n)) ? (AROUND.find(([r]) => r.test(b)) || [])[1] : null, also = m && m.y ? new RegExp(m.y) : null; inside = !!(m && m.x);
  if (own) await apply((it) => (it.k === "attach" || it.k === "skin" || (it.s === "L" && !m.one) ? HIDE : own.includes(it.n) ? (inside ? GHOST : VIS) : also && also.test(it.n) ? VIS : (near && near.test(it.n)) || (it.k === "teeth" && (inside || near) && !(also && also.test("Upper")) && [[/^Upper/, "Maxilla"], [/^Lower/, "Mandible"]].some(([r, n]) => r.test(it.n) && (inside ? own.includes(n) : near.test(n)))) ? GHOST : HIDE));
  else await apply((it) => (b && it.s === "L" && it.k === "bones" && !APART.test(b) ? HIDE : (it.k === "bones" ? names.includes(it.n) && !(below && it.n === "Mandible") && !(hide && hide.test(it.n)) : b === it.n && it.k !== "attach" && it.k !== "skin") ? VIS : it.k === "teeth" && !(below && /^Lower/.test(it.n)) && !hide && ((!b || b === "Mandible") && /^Lower/.test(it.n) || (!b || b === "Maxilla") && /^Upper/.test(it.n)) && !(m && m.n === "Incisive fossa") ? VIS : HIDE));
  $("#bchip").hidden = false; $("#bchipname").textContent = bone; listMarks();
  drawMarks(MARKS.map((x, j) => j).filter((j) => (b ? MARKS[j].b.split("|").includes(b) : !APART.test(MARKS[j].b)) && (kinds.has(MARKS[j].t) || j === i)));
  if (i >= 0) { selectMark(i, 1); cutFor(i); lookMark(i, 1); } else look(boxOf(items.filter((it, j) => st[j] === VIS)), b === "Occipital bone" ? [0, -0.7, -1] : b === "Palatine bone" ? [0, -1, 0.01] : [-0.8, 0.1, 1], 1.1);
}
// A landmark is always shown on the bones around it, never floating alone
const CONTEXT = (m) => m.o || (m.b === "Mandible" || m.x || APART.test(m.b) ? m.b.split("|")[0] : null);
const openMark = (i) => openBone(CONTEXT(MARKS[i]), i);
function closeMarks() { lmBone = null; pv = null; viaMarks = null; inside = false; drawMarks([]); selectMark(-1); bone = null; $("#bchip").hidden = true; }
function listMarks() {
  const on = (m) => !bone || bone === "Whole skull" ? true : m.b.split("|").includes(bone);
  $("#marklist").replaceChildren(...Object.entries(TYPES).flatMap(([k, [en, , c]]) => { const l = MARKS.map((m, i) => [m, i]).filter(([m]) => m.t === k && liveM(m) && on(m)); if (!l.length) return []; return [el("li", { className: "part" }, dot(c), el("bdi", { textContent: en, dir: "ltr" })), ...l.map(([m, i]) => { const b = el("button", { className: "chap" }, el("bdi", { textContent: m.n, dir: "ltr" }), el("span", { textContent: m.nb ? "extra" : `p. ${m.s}` })); b.onclick = () => (bone && shown.some((s) => s.i === i) && bone !== "Whole skull" ? (sheet(null), selectMark(i, 1), cutFor(i), lookMark(i, 1)) : openMark(i)); return el("li", {}, b); })]; }));
}
const dot = (c) => { const s = el("i", { className: "dot" }); s.style.background = c; return s; };
/* ---------- the book ---------- */
const on = (spec, it) => { const re = spec && spec[it.k]; return !!re && (re.test(it.n) || (!THIN.has(it.k) && re.test(it.g))); };
const isMain = (c, it) => it.k !== "attach" && (it.k !== "skin" || c.x) && ((c.main && c.main.test(it.n)) || (c.mainGroup && c.mainGroup.test(it.g)) || c.mainKey === it.k);
const CH = BOOK.filter((c) => c.t), XC = EXTRA.filter((c) => c.t);
let chapter = null;
const setColors = (b, t = null) => { if (tints !== t) { tints = t; if (L.skin) paint("skin"); } if (boneColors === b) return; boneColors = b; $("#paint").setAttribute("aria-pressed", b); $("#paint2").setAttribute("aria-pressed", b); if (L.bones) paint("bones"); };
async function open(c) {
  if (c.page) return openPage(c.page, c); if (c.x && !refs) setRefs(1);
  sheet(null); closeMarks(); select(-1); setCut(null); chapter = c; $("#chip").hidden = false; $("#chipname").textContent = c.t; $("#chippage").textContent = c.p ? `p. ${c.p}` : "";
  setColors(!!c.colors, c.tints || null);
  await apply((it) => ((c.right && it.s === "L") || (it.z && !c.x) ? HIDE : on(c.show, it) ? VIS : on(c.ghost, it) ? GHOST : HIDE));
  if (c.cut) { setCut(c.cut[0]); level(c.cut[1]); placeCap(); }
  const vis = items.filter((it, i) => st[i] === VIS), pickd = c.frame ? items.filter((it, i) => st[i] !== HIDE && it.k !== "attach" && c.frame.test(it.n)) : vis.filter((it) => isMain(c, it));
  if (c.box) return look(new THREE.Box3(new THREE.Vector3(...c.box[0]), new THREE.Vector3(...c.box[1])), c.dir, 1.06, 0.05); look(pickd.length ? boxOf(pickd) : boxOf(vis), c.dir, pickd.length ? 1.35 : 1.12);
}
// One page of the book: the model shows what that page names, with its landmarks
const LIKE = { 17: 1, 37: 31, 38: 31, 39: 31, 40: 31, 41: 31, 58: 51, 71: 67, 72: 67 }, WHOLE = new Set([37, 38, 105, 106, 125, 126]); // pages drawn like another chapter, and pages where every name is the topic
const roofCut = () => { setCut("y"); plane.normal.negate(); plane.constant = -1.625; $("#slide").hidden = true; placeCap(); }; // the skull cap alone, to look up into it
const FOSSA = { 18: [[-0.055, 1.6, 0.066], [0.055, 1.61, 0.133], [0, 1, -0.3]], 19: [[-0.07, 1.57, -0.05], [0.07, 1.6, 0.133], [0, 1, -0.12]], 20: [[-0.062, 1.575, 0.04], [0.062, 1.605, 0.1], [0, 1, -0.22]], 21: [[-0.062, 1.575, 0.03], [0.062, 1.605, 0.095], [0, 1, -0.3]], 22: [[-0.045, 1.575, 0.045], [0.045, 1.605, 0.095], [0, 1, -0.3]], 23: [[-0.06, 1.555, -0.045], [0.06, 1.6, 0.066], [0, 1, 0.22]], 24: [[-0.06, 1.555, -0.045], [0.06, 1.6, 0.066], [0, 1, 0.4]] }; // where to look on the pages of the cranial cavity
const pageHas = (p) => ({ names: new Set(Object.keys(PG.s).filter((n) => PG.s[n].includes(p))), marks: new Set(MARKS.map((m, i) => i).filter((i) => (PG.m[MARKS[i].n] || []).includes(p))) });
async function openPage(p, c) {
  const { names, marks } = pageHas(p), like = LIKE[p] || p, base = CH.filter((x) => x.p && !x.page && !x.own && x.p <= like).reduce((a, x) => (x.p > a.p ? x : a)), roof = p === 17;
  const topic = (it) => !it.z && names.has(it.n) && it.k !== "bones" && it.k !== "teeth" && (isMain(base, it) || on(base.show, it)), any = !WHOLE.has(p) && items.some(topic);
  const inTongue = names.has("Genioglossus muscle") || names.has("Hyoglossus muscle"); // the muscles lie inside the tongue
  sheet(null); closeMarks(); select(-1); setCut(null); setColors(false); lmAll = false; chapter = c || { t: pageName(p), p }; pv = { p, names, marks, right: base.right, topic }; $("#chip").hidden = false; $("#chipname").textContent = chapter.t; $("#chippage").textContent = `p. ${p}`;
  await apply((it) => { if (it.z || it.k === "attach" || it.k === "skin" || it.k === "areas" || (base.right && it.s === "L")) return HIDE; if (roof) return it.k === "bones" && /^(Frontal|Parietal|Occipital) bone$/.test(it.n) ? VIS : HIDE;
    if (it.k === "bones" || it.k === "teeth") return on(base.show, it) ? VIS : on(base.ghost, it) || names.has(it.n) ? GHOST : HIDE; return !names.has(it.n) ? HIDE : it.n === "Tongue" && inTongue ? GHOST : !any || topic(it) ? VIS : GHOST; });
  const cutAt = roof ? null : base.cut; if (cutAt) { setCut(cutAt[0]); level(cutAt[1]); placeCap(); }
  if (roof) roofCut();
  const vis = items.filter((it, i) => st[i] === VIS), soft = vis.filter((it) => it.k !== "bones" && it.k !== "teeth"), box = boxOf(p > 42 && soft.length ? soft : vis.length ? vis : items.filter((it, i) => st[i] !== HIDE)).intersect(p > 152 ? NECK : HEAD); if (FOSSA[p]) look(new THREE.Box3(new THREE.Vector3(...FOSSA[p][0]), new THREE.Vector3(...FOSSA[p][1])), FOSSA[p][2], 1.06); else look(box, roof ? [0, -1, 0.01] : base.dir, 1.15);
}
function pageLinks(box, list, main) {
  const l = main ? [main, ...list.filter((p) => p !== main)] : list; box.replaceChildren(el("span", { textContent: "In your book" }), el("span", { className: "pgs" }, ...l.map((p) => { const b = el("button", { textContent: `p. ${p}`, title: pageName(p) }); b.setAttribute("aria-label", `Open page ${p}, ${pageName(p)}`); b.onclick = () => openPage(p); return b; })));
}
const foramen = (f) => openMark(MARKS.findIndex((m) => m.n === f.t));
async function showPassing() {
  const i = mark, side = markSide, f = passing(MARKS[i]); if (!f) return;
  const on = $("#mpass").getAttribute("aria-pressed") === "true"; $("#mpass").setAttribute("aria-pressed", !on); shown.forEach((s) => { s.o.visible = on || s.i === i; });
  await apply((it, j) => (f.show[it.k] && f.show[it.k].test(it.n) ? (on ? HIDE : VIS) : it.k === "bones" && st[j] !== HIDE ? (on ? VIS : GHOST) : st[j]));
}
function parts() {
  chapterBar();
  $("#say").hidden = !chapter.say; $("#say").textContent = chapter.say || ""; $("#partstitle").textContent = pv ? `Page ${pv.p}: ${chapter.t}` : chapter.t; $("#what").hidden = !chapter.what; $("#what").textContent = chapter.what ? "Transmits: " : ""; if (chapter.what) $("#what").append(el("bdi", { textContent: chapter.what, dir: "ltr" }));
  const seen = new Set(), list = []; items.forEach((it, i) => { if ((st[i] === HIDE && !(pv && it.k === "areas")) || (chapter.what && st[i] !== VIS) || (pv && !pv.names.has(it.n))) return; if (seen.has(it.k + it.n)) return; seen.add(it.k + it.n); const j = it.s === "L" ? items.findIndex((x, q) => x.n === it.n && x.k === it.k && x.s === "R" && st[q] !== HIDE) : i; list.push([pv ? (pv.topic(it) ? 0 : it.k === "bones" || it.k === "teeth" ? 2 : 1) : chapter.t && isMain(chapter, it) ? 0 : 1, j < 0 ? i : j]); });
  list.sort((a, b) => a[0] - b[0]); $("#partlist").replaceChildren(...list.map(([, i]) => rowFor(i)), ...(pv && pv.marks.size ? [el("li", { className: "part" }, el("bdi", { textContent: "Landmarks on this page" })), ...[...pv.marks].map((i) => { const m = MARKS[i], b = el("button", { className: "row" }, el("bdi", { textContent: m.n }), el("small", { textContent: TYPES[m.t][1] })); b.onclick = () => openMark(i); return el("li", {}, b); })] : []));
}
const goTo = async (i, zoom) => { sheet(null); if (zoom) { const it = items[i]; await withBranches(it); if (family(it).size < 2) select(i); return; } if (st[i] !== VIS) await apply((x, j) => (j === i ? VIS : st[j])); select(i); };
const rowFor = (i, zoom) => { const it = items[i], b = el("button", { className: "row" }, el("bdi", { textContent: it.n, dir: "ltr" }), el("small", { textContent: `${LAYERS.find((l) => l[0] === it.k)[1]} · ${SIDE[it.s]}` })); b.onclick = () => goTo(i, zoom); return el("li", {}, b); };
const pageOf = (it) => CH.filter((c) => !it.z && c.p && (c.main || c.mainGroup) && isMain(c, it)).sort((a, b) => (b.sub || 0) - (a.sub || 0))[0];
async function reset() { P?.reset(); P?.setScope(false); lmAll = false; sheet(null); closeMarks(); select(-1); setCut(null); setColors(false); chapter = null; $("#chip").hidden = true; await apply((it) => (it.k === "teeth" || (it.k === "bones" && (/Bones of cranium|Hyoid|skull/i.test(it.g + it.n) || /^(Mandible|Incus|Malleus|Stapes)$/.test(it.n))) ? VIS : HIDE)); look(FACE, [-0.55, 0.06, 1], 1.08); }

/* ---------- interface ---------- */
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
let timer; const toast = (t) => { const x = $("#toast"); x.textContent = t; x.hidden = false; clearTimeout(timer); timer = setTimeout(() => (x.hidden = true), 2600); };
const busy = (b) => { $("#busy").hidden = !b; };
function sheet(id) { document.querySelectorAll(".sheet").forEach((s) => (s.hidden = s.id !== id)); document.querySelectorAll("[data-sheet]").forEach((b) => b.setAttribute("aria-expanded", b.dataset.sheet === id)); document.body.classList.toggle("has-sheet", !!id); if (id) mayPush(); if (id === "pick") { select(-1); pickList(); } if (id === "find") { search(); if (matchMedia("(pointer: fine)").matches) $("#q").focus(); } if (id === "ask" && matchMedia("(pointer: fine)").matches) $("#askq").focus(); }
document.querySelectorAll("[data-sheet]").forEach((b) => { b.onclick = () => sheet($("#" + b.dataset.sheet).hidden ? b.dataset.sheet : null); });
document.querySelectorAll("[data-close]").forEach((b) => { b.onclick = () => sheet(null); });
addEventListener("keydown", (e) => { if (ink) return; if (e.key === "Escape") { if (jaw) return endJaw(); if (fol) return endFollow(); if (quiz) return endQuiz(); sheet(null); select(-1); selectMark(-1); } if (mark >= 0 && !quiz && e.target.tagName !== "INPUT") { if (e.key === "ArrowRight") stepMark(1); if (e.key === "ArrowLeft") stepMark(-1); } });
const layerState = (k) => { let v = 0, g = 0; items.forEach((it, i) => { if (it.k === k) { if (st[i] === VIS) v++; else if (st[i] === GHOST) g++; } }); return v ? VIS : g ? GHOST : HIDE; };
function sync() {
  LAYERS.forEach(([k]) => { const s = layerState(k); document.querySelectorAll(`[data-layer="${k}"]`).forEach((b) => b.setAttribute("aria-pressed", +b.dataset.v === s)); });
  document.querySelectorAll("[data-quick]").forEach((b) => b.setAttribute("aria-pressed", layerState(b.dataset.quick) === VIS));
  refreshMarks(); $("#chip b").textContent = chapter && chapter.say ? "Note" : "Parts";
  $("#undo").disabled = !undo.length; if (!$("#pick").hidden) pickMarks();
}
LAYERS.forEach(([k, name]) => { if (k === "areas") return; // these lie over one another, so they come one kind at a time: in the Extra views, or by Pick
  const seg = el("div", { className: "seg" }); [[VIS, "Show"], [GHOST, "Fade"], [HIDE, "Hide"]].forEach(([v, t]) => { const b = el("button", { textContent: t }); b.dataset.layer = k; b.dataset.v = v; b.setAttribute("aria-label", `${name}: ${t}`); b.onclick = () => apply((it, i) => (it.k === k ? v : st[i])); seg.append(b); });
  const li = el("li", {}, el("span", { textContent: name }), seg); $("#layerlist").append(li);
});
/* ---------- pick: show or hide single structures of any layer ---------- */
let pickK = "muscles", pickS = "";
const pickHas = (it, k, names) => it.k === k && live(it) && names.has(it.n) && (!pickS || !it.s || it.s === pickS);
const pickOn = (k, names) => items.some((it, i) => st[i] === VIS && pickHas(it, k, names)), pickAll = (k, names) => items.every((it, i) => st[i] === VIS || !pickHas(it, k, names));
const pickSet = (k, names, v) => apply((it, i) => (pickHas(it, k, names) ? v : st[i]));
function pickList() {
  const q = norm($("#pq").value), words = q.split(" "), out = $("#picklist"), rows = [], top = out.parentElement;
  document.querySelectorAll("[data-pk]").forEach((b) => b.setAttribute("aria-pressed", !q && b.dataset.pk === pickK));
  const seen = new Set(), list = items.filter((it) => { if (!live(it)) return false; if (q ? !words.every((w) => norm(it.n).includes(w)) : it.k !== pickK) return false; const key = it.k + "|" + it.n; return !seen.has(key) && seen.add(key); });
  const line = (it) => { const names = new Set([it.n]), b = el("button", { className: "tick" }, el("i"), el("bdi", { textContent: it.n })), li = el("li", { className: "pickrow" }, b); if (q) b.append(el("small", { textContent: LAYERS.find((l) => l[0] === it.k)[1] })); b.names = names; b.k = it.k; b.onclick = () => pickSet(it.k, names, pickOn(it.k, names) ? HIDE : VIS);
    const fam = family(it); if (fam.size > 1) { const f = el("button", { className: "fam", textContent: `+ ${fam.size - 1} branches` }); f.names = fam; f.k = it.k; f.setAttribute("aria-label", `${it.n} with its branches`); f.onclick = () => pickSet(it.k, fam, pickAll(it.k, fam) ? HIDE : VIS); li.append(f); } return li; };
  const byName = (x, y) => x.n.localeCompare(y.n);
  if (q || THIN.has(pickK)) rows.push(...list.sort(byName).slice(0, q ? 60 : 999).map(line));
  else { const G = new Map(); list.forEach((it) => { const g = it.g || "Other"; if (!G.has(g)) G.set(g, []); G.get(g).push(it); });
    [...G].forEach(([g, l]) => { const names = new Set(l.map((x) => x.n)), k = pickK; if (l.length > 1) { const f = el("button", { className: "fam", textContent: "All" }); f.names = names; f.k = k; f.setAttribute("aria-label", `All of ${g}`); f.onclick = () => pickSet(k, names, pickAll(k, names) ? HIDE : VIS); rows.push(el("li", { className: "part pickrow" }, el("bdi", { textContent: g }), f)); } else rows.push(el("li", { className: "part pickrow" }, el("bdi", { textContent: g }))); rows.push(...l.sort(byName).map(line)); }); }
  $("#pnone").hidden = !!rows.length; $("#pall").parentElement.hidden = !!q; out.replaceChildren(...rows); top.scrollTop = 0; pickMarks();
}
function pickMarks() { document.querySelectorAll("#picklist button").forEach((b) => b.setAttribute("aria-pressed", b.className === "fam" ? pickAll(b.k, b.names) : pickOn(b.k, b.names))); }
LAYERS.forEach(([k, name]) => { const b = el("button", { textContent: name }); b.dataset.pk = k; b.onclick = () => { pickK = k; $("#pq").value = ""; pickList(); }; $("#pickkinds").append(b); });
[["", "Both sides"], ["R", "Right"], ["L", "Left"]].forEach(([v, t]) => { const b = el("button", { textContent: t }); b.setAttribute("aria-pressed", v === pickS); b.onclick = () => { pickS = v; [...$("#pickside").children].forEach((x) => x.setAttribute("aria-pressed", x === b)); pickMarks(); }; $("#pickside").append(b); });
$("#pq").oninput = pickList; $("#pall").onclick = () => apply((it, i) => (it.k === pickK && (!pickS || !it.s || it.s === pickS) ? VIS : st[i])); $("#pclear").onclick = () => apply((it, i) => (it.k === pickK && (!pickS || !it.s || it.s === pickS) ? HIDE : st[i]));
// the small pictures come after the skull; until then their place is empty
const pics = [], pic = (k) => { const x = el("img", { alt: "", width: 52, height: 52, src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E" }); pics.push([k, x]); return x; }, showPics = () => bin("icons").then((b) => { const I = JSON.parse(HN.text(b)); pics.forEach(([k, x]) => { x.src = I[k] || I.bones; }); }).catch(() => setTimeout(showPics, 8000));
const pickBtn = el("button"); pickBtn.innerHTML = '<svg viewBox="0 0 52 52" width="52" height="52" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 15l4 4 7-8M8 35l4 4 7-8M27 16h17M27 36h17"/></svg><span>Pick</span>'; pickBtn.dataset.pick = 1; pickBtn.setAttribute("aria-label", "Pick single structures"); pickBtn.onclick = () => sheet("pick"); $("#quick").append(pickBtn);
const markBtn = el("button", {}, pic("marks"), el("span", { textContent: "Landmarks" })); markBtn.dataset.marks = 1; markBtn.setAttribute("aria-label", "Landmarks");
markBtn.onclick = async () => { selectMark(-1); if (bone) { const was = shown.length; lmAll = false; closeMarks(); if (was) { refreshMarks(); return; } } lmAll = !lmAll; if (lmAll && layerState("bones") !== VIS) await apply((it, i) => (it.k === "bones" || it.k === "teeth" ? VIS : st[i])); refreshMarks(); };
const openBtn = el("button", {}, pic("open"), el("span", { textContent: "Open skull" })); openBtn.dataset.cut = "open"; openBtn.setAttribute("aria-pressed", false);
QUICK.forEach((k) => { const b = el("button", {}, pic(k), el("span", { textContent: { organs: "Glands", senses: "Eye, ear", brain: "Brain", lymph: "Lymph" }[k] || LAYERS.find((l) => l[0] === k)[1] })); b.dataset.quick = k; b.onclick = () => { const to = layerState(k) === VIS ? HIDE : VIS; apply((it, i) => (it.k === k || (k === "bones" && it.k === "teeth") || (k === "muscles" && it.k === "fascia" && /aponeurosis/.test(it.n)) ? to : st[i])); }; $("#quick").append(b); if (k === "bones") $("#quick").append(markBtn, openBtn); });
BOOK.forEach((c) => { if (c.part) return $("#booklist").append(el("li", { className: "part" }, el("bdi", { textContent: c.part, dir: "ltr" })));
  const b = el("button", { className: c.sub ? "chap sub" : "chap" }, el("bdi", { textContent: c.t, dir: "ltr" }), el("span", { textContent: c.p ? `p. ${c.p}` : "" })); b.onclick = () => open(c); $("#booklist").append(el("li", {}, b)); });
const boneGrid = () => [["#bonegrid", [[null, "Whole skull"], ...BONES.filter((b) => isHard(b) && marksOf(b)).map((b) => [b, b])]], ["#softgrid", BONES.filter((b) => !isHard(b) && marksOf(b) > 1).map((b) => [b, b])]].forEach(([g, l]) => $(g).replaceChildren(...l.map(([b, t]) => { const x = el("button", {}, el("bdi", { textContent: t })); x.onclick = () => openBone(b); return x; }))); boneGrid();
Object.entries(TYPES).forEach(([k, [en, , c]]) => { const b = el("button", {}, dot(c), el("bdi", { textContent: en, dir: "ltr" })); b.setAttribute("aria-pressed", true); b.onclick = () => { kinds.has(k) ? kinds.delete(k) : kinds.add(k); b.setAttribute("aria-pressed", kinds.has(k)); if (bone) { selectMark(-1); const nm = bone === "Whole skull" ? null : bone; drawMarks(MARKS.map((x, j) => j).filter((j) => (nm ? MARKS[j].b.split("|").includes(nm) : !APART.test(MARKS[j].b)) && kinds.has(MARKS[j].t))); } else refreshMarks(); }; $("#kinds").append(b); });
$("#bchip").onclick = () => sheet($("#bone").hidden ? "bone" : null); $("#mx").onclick = async () => { if ($("#mpass").getAttribute("aria-pressed") === "true") await showPassing(); selectMark(-1); }; $("#mpass").onclick = showPassing; $("#mback").onclick = goBack; $("#mzoom").onclick = () => lookMark(mark, markSide, ($("#mzoom").dataset.n = 1 - +($("#mzoom").dataset.n || 0)));
const foraList = () => $("#foralist").replaceChildren(...MARKS.map((m, i) => [m, i]).filter(([m]) => m.t === "f" && liveM(m)).map(([m, i]) => { const b = el("button", { className: "chap" }, el("bdi", { textContent: m.n, dir: "ltr" }), el("span", { textContent: m.nb ? "extra" : `p. ${m.s}` })); b.onclick = () => openMark(i); return el("li", {}, b); })); foraList();
document.querySelectorAll("[data-tab]").forEach((b) => { b.onclick = () => { document.querySelectorAll("[data-tab]").forEach((o) => { o.setAttribute("aria-pressed", o === b); $("#" + o.dataset.tab).hidden = o !== b; }); }; });
$("#oi").onclick = () => open({ t: "Origin and insertion", show: { bones: /./, teeth: /./, attach: /./ }, dir: [-1, 0, 0.55] });
$("#chip").onclick = () => { if ($("#parts").hidden) { parts(); sheet("parts"); } else sheet(null); };
[["Front", [0, 0, 1]], ["Right", [-1, 0, 0]], ["Left", [1, 0, 0]], ["Back", [0, 0, -1]], ["Top", [0, 1, -0.01]], ["Below", [0, -1, 0.01]]].forEach(([t, d]) => { const b = el("button", { textContent: t }); b.onclick = () => { const v = items.filter((it, i) => st[i] === VIS); look(sel >= 0 ? boxOf([items[sel]]) : v.length ? boxOf(v).intersect(HEAD) : HEAD, d, sel >= 0 ? 2 : 1.15); }; $("#views").append(b); });
const CUTS = { x: [[-1, 0, 0], -0.08, 0.08, 0], z: [[0, 0, -1], -0.09, 0.14, 0.04], y: [[0, -1, 0], 1.4, 1.74, 1.57], open: [[0, -1, 0.09], 1.6, 1.735, 1.6185] }; // open: the skull cap comes off, a little lower behind
let cap = null, capping = null;
const level = (v) => { plane.constant = cut === "open" ? -(plane.normal.y * v + plane.normal.z * 0.04) : v; $("#slide").value = v; studio.news = 12; dirty = true; };
// the bone is solid where it is cut, as long as all the bones there are shown
const CASE = ["Frontal bone", "Occipital bone", "Sphenoid bone", "Ethmoid bone", "Parietal bone", "Temporal bone"]; let caseOf = null;
function placeCap() {
  if (!cut || !meta.cap) { if (cap) cap.visible = false; return; } caseOf ??= ["R", "L"].map((s) => items.map((it, i) => i).filter((i) => items[i].k === "bones" && CASE.includes(items[i].n) && (!items[i].s || items[i].s === s)));
  const roofOnly = plane.normal.y > 0.5, on = caseOf.map((l) => l.every((i) => st[i] === VIS || (roofOnly && /Sphen|Ethm|Temp/.test(items[i].n)))); if (!on[0] && !on[1]) { if (cap) cap.visible = false; return; }
  if (!cap) { capping ??= bin("cap").then(async (b) => { const c = makeCap(b, meta.cap); await warm(c.material, "cap", false, true); cap = c; scene.add(cap); placeCap(); dirty = true; }).catch(() => { capping = null; }); return; }
  cap.visible = true; cap.material.uniforms.show.value.set(+on[0], +on[1]); cap.position.set(0, 1.6, 0.04); cap.position.addScaledVector(plane.normal, -plane.distanceToPoint(cap.position)); cap.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), plane.normal); dirty = true;
}
function setCut(a) { cut = a; $("#slide").hidden = !a; document.querySelectorAll("[data-cut]").forEach((b) => b.setAttribute("aria-pressed", (b.dataset.cut || null) === a)); if (a) { const [n, lo, hi, v] = CUTS[a]; plane.normal.set(...n).normalize(); Object.assign($("#slide"), { min: lo, max: hi, step: 0.0005, value: v }); level(v); } renderer.clippingPlanes = a ? [plane] : []; placeCap(); dirty = true; }
document.querySelectorAll("[data-cut]").forEach((b) => { b.onclick = async () => { const a = b.dataset.cut || null; if (a === "open") return openSkull(); if (a) await cutWarm(); setCut(a); if (a) look(HEAD, { x: [1, 0, 0], z: [0, 0, 1], y: [0, 1, -0.01] }[a]); }; });
const INNER = new THREE.Box3(new THREE.Vector3(-0.072, 1.56, -0.055), new THREE.Vector3(0.072, 1.6, 0.135));
let brainWas = null, saw = 0;
// the saw passes down to the level of the cut, or back up
const sawTo = (from, to, then) => { const id = ++saw, t0 = performance.now(), step = () => { if (id !== saw || cut !== "open") return; const f = calm.matches ? 1 : Math.min(1, (performance.now() - t0) / 900), e = 1 - (1 - f) ** 3; level(from + (to - from) * e); placeCap(); if (f < 1) requestAnimationFrame(step); else then?.(); }; step(); };
async function openSkull() {
  sheet(null); closeMarks(); select(-1); if (cut === "open") { const top = 1.735; sawTo(+$("#slide").value, top, () => setCut(null)); if (brainWas) { const w = brainWas; brainWas = null; await apply((it, i) => (w.has(i) ? VIS : st[i])); } look(HEAD, [-0.55, 0.3, 1]); return; }
  chapter = null; $("#chip").hidden = true; const w = new Set(items.map((it, i) => i).filter((i) => st[i] !== HIDE && (items[i].k === "brain" || items[i].k === "skin"))); await apply((it, i) => (it.k === "bones" && CASE.includes(it.n) ? VIS : w.has(i) ? HIDE : st[i])); brainWas = w.size ? w : null;
  await cutWarm(); setCut("open"); look(INNER, [0, 1, -0.16], 1.06); sawTo(1.735, CUTS.open[3]); toast("Tap Brain to put the brain in, or Open skull again to close it");
}
$("#slide").oninput = (e) => { level(+e.target.value); placeCap(); };
$("#halfL").onclick = () => apply((it, i) => (it.s === "L" ? HIDE : st[i])); $("#halfR").onclick = () => apply((it, i) => (it.s === "R" ? HIDE : st[i]));
$("#paint").onclick = $("#paint2").onclick = (e) => { setColors(!boneColors, tints); };
$("#undo").onclick = () => { if (!undo.length) return; const s = undo.pop(); apply((it, i) => s[i], true); };
$("#reset").onclick = reset;
$("#hide").onclick = () => { const i = sel, n = items[i].n; select(-1); apply((it, j) => (j === i ? HIDE : st[j])); toast(`${n} hidden. Tap Undo to bring it back`); };
$("#fade").onclick = () => { const i = sel; apply((it, j) => (j === i ? (st[j] === GHOST ? VIS : GHOST) : st[j])); };
$("#solo").onclick = () => { const i = sel; apply((it, j) => (j === i ? VIS : HIDE)); look(boxOf([items[i]]), null, 1.4); };
$("#around").onclick = () => { const i = sel; apply((it, j) => (j === i ? VIS : st[j] === VIS ? GHOST : st[j])); look(boxOf([items[i]]), null, 2); };
$("#x").onclick = () => select(-1);
$("#more").onclick = (e) => { const d = $("#info"); d.hidden = !d.hidden; e.currentTarget.setAttribute("aria-expanded", !d.hidden); };

/* ---------- search ---------- */
const norm = (s) => s.toLowerCase().replace(/-/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim(), tight = (s) => s.replace(/ /g, "");
const CN = ["olfactory", "optic", "oculomotor", "trochlear", "trigeminal", "abducens", "facial", "vestibulocochlear", "glossopharyngeal", "vagus", "accessory", "hypoglossal"], ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii"];
const SHORT = { v1: "ophthalmic nerve", v2: "maxillary nerve", v3: "mandibular nerve", eca: "external carotid artery", ica: "internal carotid artery", cca: "common carotid artery", ijv: "internal jugular vein", ejv: "external jugular vein", scm: "sternocleidomastoid", sternomastoid: "sternocleidomastoid", ian: "inferior alveolar nerve", iana: "inferior alveolar artery", psa: "posterior superior alveolar", msa: "middle superior alveolar", asa: "anterior superior alveolar", mma: "middle meningeal artery", iam: "internal acoustic meatus", eam: "external acoustic meatus", rln: "recurrent laryngeal nerve", sof: "superior orbital fissure", iof: "inferior orbital fissure", ppf: "pterygopalatine fossa" };
// how many letters differ, for words typed with a slip
function slips(a, b, max) { if (Math.abs(a.length - b.length) > max) return max + 1; let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); } p = c; } return p[b.length]; }
const ALSO = {"Pterygoid canal":"vidian canal","Opening of pterygoid canal":"vidian canal","Mandibular canal":"inferior alveolar dental canal","Dorsum (upper surface) of the tongue":"body of tongue","External occipital protuberance":"inion","Oropharyngeal isthmus":"isthmus of fauces","Opening of parotid duct":"stensen papilla","Incisive fossa":"incisive foramen","Orbital opening":"entrance aditus","Optic foramen":"optic canal","Greater palatine canal":"pterygopalatine canal","Palatovaginal canal":"pharyngeal canal","Superior genial tubercle":"mental spine","Inferior genial tubercle":"mental spine","Laryngeal prominence":"adams apple","Mandibular fossa":"glenoid fossa","Mandibular notch":"sigmoid notch","Internal acoustic meatus":"auditory","External acoustic meatus":"auditory","Hypophyseal fossa":"pituitary fossa","Suprameatal triangle":"macewen","Suprameatal spine":"henle","Posterior condylar foramen":"condylar canal","Vallate papillae":"circumvallate","Retromolar fossa":"retromolar trigone pad","Anterior nasal aperture":"piriform pyriform aperture","Frontal eminence":"tuber","Parietal eminence":"tuber","Upper gingiva":"gum","Lower gingiva":"gum","Rough area for medial pterygoid":"pterygoid tuberosity","Facial canal":"fallopian","Symphysis menti":"mandibular symphysis","External oblique line":"ridge","Mylohyoid line":"internal oblique ridge","Depressions for arachnoid granulations":"granular foveolae","Spheno-occipital junction":"synchondrosis","Greater horn of hyoid":"cornu","Lesser horn of hyoid":"cornu","Supraorbital notch":"supraorbital foramen","Trigeminal impression":"meckel cave","Calvaria (skull cap)":"calvarium vault","Squamous part of temporal bone":"squama","Lower border (base) of mandible":"inferior border","Parotid duct":"stensen","Submandibular duct":"wharton","Ducts of sublingual gland":"rivinus bartholin","Buccal pad of fat":"bichat","Auditory tube":"eustachian pharyngotympanic","Trigeminal ganglion":"gasserian semilunar","Sphenopalatine (pterygopalatine) ganglion":"meckel","Labyrinthine artery":"internal auditory","Accessory branch of middle meningeal artery":"accessory meningeal artery","Palpebral branch of lacrimal nerve":"cutaneous","Tensor palati muscle":"tensor veli palatini","Levator palati muscle":"levator veli palatini","Nerve to tensor palati":"tensor veli palatini","Buccal nerve":"long buccal","Inferior alveolar nerve":"inferior dental nerve","Inferior alveolar artery":"inferior dental artery","Posterior superior alveolar nerve":"dental","Middle superior alveolar nerve":"dental","Anterior superior alveolar nerve":"dental","Abducens nerve (VI)":"abducent","Submandibular gland":"submaxillary","Jugulodigastric node":"tonsillar","Nasopharyngeal tonsil":"adenoid","Tympanic nerve and plexus":"jacobson","Auricular branch of vagus nerve":"arnold","Occipitalis muscle":"occipitofrontalis","Frontalis muscle":"occipitofrontalis","Epicranial aponeurosis":"galea aponeurotica","Tympanic membrane":"ear drum eardrum","Malleus":"hammer ossicle","Incus":"anvil ossicle","Stapes":"stirrup ossicle","Levator nasolabialis":"levator labii superioris alaeque nasi","Palatoglossal arch":"anterior pillar of fauces","Palatopharyngeal arch":"posterior pillar of fauces","Fimbriated fold":"plica fimbriata","Sublingual papilla":"caruncle","Sublingual fold":"plica sublingualis","Deep lingual vein":"ranine","Nervus spinosus":"meningeal branch of mandibular nerve","Common tendinous ring":"annulus of zinn","Frenulum linguae":"frenulum of tongue","Common facial vein":"facial","Superficial investing cervical fascia":"deep fascia investing layer","Lingual tonsil":"tongue","Buccinator muscle":"cheek"}; // other names in use
let INDEX = null;
const openKey = (k) => { const [t, ...r] = k.split("|"); if (t === "m") { const i = MARKS.findIndex((m) => m.n === r[0]); if (i >= 0 && !liveM(MARKS[i])) setRefs(1); return i >= 0 && openMark(i); } if (t === "c") { const c = [...CH, ...XC].find((x) => x.t === r[0]); return c && open(c); } if (t === "p") return +r[0] >= 1 && +r[0] <= LASTPAGE && openPage(+r[0]); const i = items.findIndex((x) => x.k === r[0] && x.n === r[1] && x.s !== "L"); if (i >= 0 && !live(items[i])) { if (realOnly && drawn(items[i])) setReal(0); if (!live(items[i])) setRefs(1); } return i >= 0 && goTo(i, true); };
const keyName = (k) => k.split("|").pop(), keyKind = (k) => { const [t, a] = k.split("|"); if (t === "c") { const c = CH.find((x) => x.t === a); if (!c && XC.some((x) => x.t === a)) return "Extra view"; return c && c.p ? `Book chapter · p. ${c.p}` : "Book chapter"; } if (t === "m") { const m = MARKS.find((x) => x.n === a); return m ? TYPES[m.t][1] : ""; } return (LAYERS.find((l) => l[0] === a) || ["", ""])[1]; };
function rowKey(k, small) { const b = el("button", { className: "row" }, el("bdi", { textContent: keyName(k), dir: "ltr" }), el("small", { textContent: small || keyKind(k) })); b.onclick = () => { db.set("recent", [k, ...db.get("recent", []).filter((x) => x !== k)].slice(0, 6)); openKey(k); }; return el("li", {}, b); }
function search() {
  INDEX ??= (() => { const seen = new Set(), o = []; const add = (k, more, w) => { if (seen.has(k)) return; seen.add(k); const n = norm(keyName(k)), all = norm(keyName(k) + " " + (more || "")); o.push({ k, n, t: tight(n), w: [...new Set(all.split(" "))], pen: w }); }; CH.forEach((c) => add("c|" + c.t, "", -0.2)); if (refs) XC.forEach((c) => add("c|" + c.t, "", -0.15)); MARKS.forEach((m) => liveM(m) && add("m|" + m.n, ALSO[m.n] || NICK[m.n], 0)); items.forEach((it) => live(it) && add(`s|${it.k}|${it.n}`, (it.la || "") + " " + (ALSO[it.n] || NICK[it.n] || ""), it.k === "attach" || it.k === "brain" || it.k === "skin" ? 0.8 : 0.05)); return o; })();
  const out = $("#results"); out.replaceChildren(); $("#none").hidden = true; let q = norm($("#q").value);
  if (!q) { const s = db.get("saved", []), r = db.get("recent", []); const part = (t, l) => { if (l.length) out.append(el("li", { className: "part" }, t), ...l.map((k) => rowKey(k))); }; part("Saved", s); part("Recent", r); if (!s.length) out.append(el("li", { className: "about", textContent: "Tap the star on any structure to keep it here." })); if (!r.length) part("Try", ["s|arteries|Maxillary artery", "m|Pterion", "s|nerves|Lingual nerve", "m|Foramen ovale"]); return; }
  q = q.replace(/\bcn ?(\d+|[ivx]+)\b/g, (a, n) => { const i = ROMAN.indexOf(n) >= 0 ? ROMAN.indexOf(n) : +n - 1; return CN[i] ? CN[i] + " nerve" : a; }).split(" ").map((w) => SHORT[w] || w).join(" ");
  const words = q.split(" "), all = tight(q), hits = [];
  INDEX.forEach((e) => { let s = 0; for (const w of words) { let m = 9; for (const t of e.w) { if (t === w) { m = 0; break; } if (t.startsWith(w)) m = Math.min(m, 0.1); else if (w.length > 2 && t.includes(w)) m = Math.min(m, 0.4); else if (w.length > 3) { const mx = w.length > 6 ? 2 : 1; m = Math.min(m, 1 + Math.min(slips(w, t, mx), slips(w, t.slice(0, w.length), mx)) + (9 * (Math.min(slips(w, t, mx), slips(w, t.slice(0, w.length), mx)) > mx))); } } s += m; if (s > 8) break; } if (s > 8 && all.length > 3 && e.t.includes(all)) s = 0.3; if (s > 8) return; if (e.n === q) s -= 1; hits.push([s + e.pen + e.n.length * 0.006 + (e.n.startsWith(words[0]) ? 0 : 0.15), e.k]); });
  const pn = /^(?:p|pg|page)?\s*(\d{1,3})$/.exec(q); if (pn && +pn[1] >= 1 && +pn[1] <= LASTPAGE) { const n = +pn[1], b = el("button", { className: "row" }, el("bdi", { textContent: `Page ${n}` }), el("small", { textContent: pageName(n) })); b.onclick = () => openPage(n); out.append(el("li", {}, b)); }
  hits.sort((a, b) => a[0] - b[0]); const exact = hits.some((h) => h[0] < 0.9 * words.length); $("#none").hidden = !!hits.length; if (hits.length && !exact) out.append(el("li", { className: "about", textContent: "No exact match. Closest names:" }));
  out.append(...(exact ? hits.filter((h) => h[0] < 0.95 * words.length + 0.6) : hits.slice(0, 12)).slice(0, 40).map((h) => rowKey(h[1])));
}
$("#q").oninput = search; $("#q").onkeydown = (e) => { if (e.key === "Enter") { const b = $("#results .row"); if (b) b.click(); $("#q").blur(); } };

/* ---------- ask the books ---------- */
// The structures an answer names, longest name first, so "external carotid artery" is not also taken for a shorter one
let NAMED = null;
function namesIn(text) {
  NAMED ??= (() => { const seen = new Map(), add = (n, k) => { const t = norm(n.replace(/\(.*?\)/g, "")); if (t.length > 4 && !seen.has(t)) seen.set(t, k); }; items.forEach((it) => { if (it.k === "attach" || it.k === "areas" || it.k === "skin") return; const k = `s|${it.k}|${it.n}`; add(it.n, k); if (/ muscle$/.test(it.n)) add(it.n.replace(/ muscle$/, ""), k); }); MARKS.forEach((m) => add(m.n, "m|" + m.n)); return [...seen].sort((a, b) => b[0].length - a[0].length); })();
  let t = " " + norm(text).replace(/ /g, "  ") + " "; const out = []; for (const [n, k] of NAMED) { const w = " " + n.replace(/ /g, "  ") + " ", at = t.indexOf(w); if (at < 0) continue; out.push([at, k]); t = t.split(w).join(" ".repeat(w.length)); } return [...new Set(out.sort((a, b) => a[0] - b[0]).map((x) => x[1]))].slice(0, 4);
}
if (inline) document.querySelector(".dock [data-sheet=ask]").remove(); else asker({ $, el, names: namesIn, go: openKey, title: (k) => k.split("|").pop() }); // one file on its own has no server to ask

/* ---------- tell us ---------- */
if (inline) $("#tellopen").remove(), $("#htell").remove(); else { teller({ $, toast, close: () => sheet(null), device: () => { const d = device(); return { k: d.k, s: d.s, a: d.i ? 1 : 0, w: innerWidth + "x" + innerHeight }; } }); $("#tellopen").onclick = () => sheet("tell"); $("#htell").onclick = () => enter(async () => { await reset(); sheet("tell"); }); }

/* ---------- save, share, step ---------- */
const cardKey = (c) => (c === "m" ? "m|" + MARKS[mark].n : `s|${items[sel].k}|${items[sel].n}`), SITE = inline ? "https://head-neck-3d.vercel.app/" : location.origin + location.pathname;
function stars() { const s = db.get("saved", []); document.querySelectorAll("[data-star]").forEach((b) => { const c = b.dataset.star; if (c === "m" ? mark < 0 : sel < 0) return; const on = s.includes(cardKey(c)); b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", on ? "Remove from saved" : "Save"); }); }
document.querySelectorAll("[data-star]").forEach((b) => { b.onclick = () => { const k = cardKey(b.dataset.star), s = db.get("saved", []), on = s.includes(k); db.set("saved", on ? s.filter((x) => x !== k) : [k, ...s]); stars(); toast(on ? "Removed from saved" : "Saved. Find it under Search"); }; });
document.querySelectorAll("[data-share]").forEach((b) => { b.onclick = async () => { const k = cardKey(b.dataset.share), url = SITE + "#" + encodeURIComponent(k); try { if (navigator.share && matchMedia("(pointer: coarse)").matches) return await navigator.share({ title: `${keyName(k)} in 3D`, url }); } catch (e) { if (e.name === "AbortError") return; } try { await navigator.clipboard.writeText(url); toast("Link copied"); } catch { prompt("Copy this link", url); } }; });
function openHash() { let k = ""; try { k = decodeURIComponent(location.hash.slice(1)); } catch { /* a broken link opens the start view */ } if (jaw || fol) return endModes().then(openHash); const [t, x, y] = k.split("|"); if (t === "jaw" && MOVES[x]) return startJaw(x); if (t === "follow") { const i = items.findIndex((q) => q.k === x && q.n === y && q.s !== "L"); if (i >= 0 && canFollow(items[i])) return follow(i); } return k.includes("|") ? openKey(k) : false; }
addEventListener("hashchange", openHash);
// Next and previous landmark, in book order, on the bone that is open
function stepMark(d) { const lone = bone && bone !== "Whole skull" ? bone : null, l = MARKS.map((m, i) => i).filter((i) => liveM(MARKS[i]) && (lone ? MARKS[i].b.split("|").includes(lone) : !APART.test(MARKS[i].b)) && (kinds.has(MARKS[i].t) || i === mark)), n = l[(l.indexOf(mark) + d + l.length) % l.length]; if ($("#mpass").getAttribute("aria-pressed") === "true" || !lone || CONTEXT(MARKS[mark]) !== lone) return openMark(n); if (!shown.some((s) => s.i === n)) return openBone(lone, n); selectMark(n, 1); cutFor(n); lookMark(n, 1); }
$("#mprev").onclick = () => stepMark(-1); $("#mnext").onclick = () => stepMark(1);
// Chapters: step through them and tick the ones studied
const done = () => new Set(db.get("done", []));
const mates = () => (chapter && chapter.x ? XC : CH);
function chapterBar() { const i = mates().indexOf(chapter), page = pv && i < 0; $("#chbar").hidden = i < 0 && !page; $("#chdone").hidden = !!page; $("#chprev").textContent = page ? "Previous page" : "Previous"; $("#chnext").textContent = page ? "Next page" : "Next"; if (page) { $("#chprev").disabled = pv.p < 2; $("#chnext").disabled = pv.p >= LASTPAGE; } if (i < 0) return; const on = done().has(chapter.t); $("#chdone").setAttribute("aria-pressed", on); $("#chdone").textContent = on ? "Studied ✓" : "Mark as studied"; $("#chprev").disabled = !i; $("#chnext").disabled = i === mates().length - 1; }
function progress() { const d = done(), n = CH.filter((c) => d.has(c.t)).length; $("#prog").textContent = `${n} of ${CH.length} views studied`; $("#progbar").style.width = `${(n / CH.length) * 100}%`; document.querySelectorAll("#booklist .chap, #extralist .chap").forEach((b) => b.classList.toggle("done", d.has(b.firstChild.textContent))); }
const stepCh = (d) => { const C = mates(), i = C.indexOf(chapter); return i < 0 && pv ? openPage(pv.p + d) : open(C[i + d]); }; $("#chprev").onclick = () => stepCh(-1); $("#chnext").onclick = () => stepCh(1);
// Every page of the book, under its heading
PAGES.filter(([p]) => p <= LASTPAGE).forEach(([p, t], i) => { const to = Math.min(LASTPAGE, (PAGES[i + 1]?.[0] ?? 999) - 1), g = el("div", { className: "pgs" }); for (let n = p; n <= to; n++) { const b = el("button", { textContent: n }), k = n; b.setAttribute("aria-label", `Page ${n}, ${t}`); b.onclick = () => openPage(k); g.append(b); } $("#pagelist").append(el("li", {}, el("b", { textContent: t }), g)); });
$("#pageform").onsubmit = (e) => { e.preventDefault(); const p = Math.round(+$("#pageno").value); if (p >= 1 && p <= LASTPAGE) { $("#pageno").blur(); openPage(p); } else toast(`Type a page from 1 to ${LASTPAGE}`); };
$("#chdone").onclick = () => { const d = done(); d.has(chapter.t) ? d.delete(chapter.t) : d.add(chapter.t); db.set("done", [...d]); chapterBar(); progress(); };
/* ---------- what the other references add ---------- */
EXTRA.forEach((c) => { if (c.part) return $("#extralist").append(el("li", { className: "part" }, el("bdi", { textContent: c.part, dir: "ltr" }))); const b = el("button", { className: "chap" }, el("bdi", { textContent: c.t, dir: "ltr" }), el("span")); b.onclick = () => open(c); $("#extralist").append(el("li", {}, b)); });
const showRefs = () => { document.body.classList.toggle("mybook", !refs); document.querySelectorAll("[data-refs]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.refs === refs)); };
async function setRefs(v) { // the lists follow at once, and the model leaves out (or lets in) what the book does not name
  if (refs === (v ? 1 : 0)) return; refs = v ? 1 : 0; db.set("refs", refs); INDEX = null; showRefs(); boneGrid(); foraList(); if (!items) return;
  if (!$("#pick").hidden) pickList(); if (!$("#find").hidden) search(); if (!$("#quiz").hidden) quizMenu(); toast(refs ? "All references: more structures and views are in" : "My book: only what your book names"); if (intro) return;
  if (mark >= 0 && !liveM(MARKS[mark])) selectMark(-1); if (!refs && chapter && chapter.x) { const open2 = document.querySelector(".sheet:not([hidden])"); await reset(); if (open2) sheet(open2.id); return; }
  await apply((it, i) => st[i], true); if (bone) { listMarks(); drawMarks(MARKS.map((x, j) => j).filter((j) => (bone === "Whole skull" ? !APART.test(MARKS[j].b) : MARKS[j].b.split("|").includes(bone)) && kinds.has(MARKS[j].t))); }
}
const showReal = () => document.querySelectorAll("[data-real]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.real === realOnly));
async function setReal(v) { // leaves out what was drawn by us, or brings it back as it was
  if (realOnly === (v ? 1 : 0)) return; if (v && items) kept = [...st]; realOnly = v ? 1 : 0; db.set("real", realOnly); INDEX = null; showReal(); if (!items) return;
  if (!$("#pick").hidden) pickList(); if (!$("#find").hidden) search(); if (!$("#quiz").hidden) quizMenu(); toast(realOnly ? "Real 3D models only. Drawn parts are hidden" : "Drawn parts are back"); if (intro) return;
  const back = !realOnly && kept; kept = realOnly ? kept : null; await apply((it, i) => (back && drawn(it) ? back[i] : st[i]), true); }
document.querySelectorAll("[data-real]").forEach((b) => { b.onclick = () => setReal(+b.dataset.real); }); showReal();
document.querySelectorAll("[data-refs]").forEach((b) => { b.onclick = () => setRefs(+b.dataset.refs); }); showRefs();
// everything that was added, by kind; the list is written when it is opened for the first time
$("#xall").onclick = () => { const o = $("#xlist"), G = new Map(), seen = new Set(); o.hidden = !o.hidden; $("#xall").setAttribute("aria-expanded", !o.hidden); if (o.hidden || o.children.length) return;
  const put2 = (g, x) => { if (!G.has(g)) G.set(g, []); G.get(g).push(x); }; items.forEach((it, i) => { const id = it.k + "|" + it.n; if (!it.z || it.s === "L" || seen.has(id)) return; seen.add(id); put2(LAYERS.find((l) => l[0] === it.k)[1], [it.n, () => goTo(i, true)]); }); MARKS.forEach((m, i) => { if (m.nb === 2) put2("Landmarks: " + TYPES[m.t][0].toLowerCase(), [m.n, () => openMark(i)]); });
  o.append(...[...G].flatMap(([g, l]) => [el("li", { className: "part" }, el("bdi", { textContent: `${g} (${l.length})` })), ...l.sort((a, b) => a[0].localeCompare(b[0])).map(([t, go]) => { const b = el("button", { className: "chap sub" }, el("bdi", { textContent: t, dir: "ltr" })); b.onclick = go; return el("li", {}, b); })])); };
progress();
// Which kinds of landmark are drawn, right on the screen
Object.entries(TYPES).forEach(([k, [, , c]], i) => { const b = el("button", {}, dot(c), el("span", { textContent: { f: "Foramina", g: "Grooves", p: "Processes", l: "Lines", s: "Parts" }[k] })), twin = $("#kinds").children[i]; b.setAttribute("aria-pressed", true); b.onclick = () => twin.click(); new MutationObserver(() => b.setAttribute("aria-pressed", twin.getAttribute("aria-pressed"))).observe(twin, { attributes: true }); $("#legend").append(b); });

/* ---------- quiz ---------- */
const TOPICS = [["marks", "Landmarks"], ["foramina", "What passes through"], ["nerves", "Nerves"], ["arteries", "Arteries"], ["veins", "Veins"], ["muscles", "Muscles"], ["facts", "Muscle facts"], ["teeth", "Teeth"], ["extra", "Beyond the book"], ["miss", "My mistakes"]], WAYS = [["mix", "Mixed"], ["name", "Name it"], ["find", "Find it"]];
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let quiz = null, qTopic = "marks", qWay = "mix";
const FQ = () => FORAMINA.filter((f) => !/canals?$|fissure$|sinuosus$/.test(f.t) || /^(Hypoglossal|Carotid|Opening|Superior orbital|Inferior orbital)/.test(f.t));
// which nerve a note speaks of, so that a branch and its own nerve are never two answers of one question
const NERVES = [["vii", /facial|\(VII/], ["xii", /hypoglossal|\(XII/], ["xi", /accessory|\(XI\)/], ["v", /mandibular|trigeminal|mylohyoid|alveolar|temporal nerve|masseteric|pterygoid|\bV\d?\)/], ["ix", /glossopharyngeal|\(IX/], ["x", /vagus|pharyngeal plexus|laryngeal|\(X\)/], ["iii", /oculomotor|\(III/], ["vi", /abducens|\(VI\)/], ["iv", /trochlear|\(IV/], ["ansa", /ansa/], ["scapular", /scapular/], ["cervical", /cervical|suboccipital|rami|plexus|\bC\d/]];
const nerveOf = (s) => NERVES.find(([, r]) => r.test(s[0].toLowerCase() + s.slice(1)))?.[0] ?? s.toLowerCase();
const fact = (n, t) => factsOf(n).find((r) => r[0] === t)?.[1] || "";
function pool(t) {
  if (t === "foramina") return FQ().map((f) => ({ key: "f|" + f.t, n: f.t, g: "", f }));
  const M2 = (two) => MARKS.map((m, i) => ({ key: "m|" + m.n, n: m.n, g: m.t, i, m })).filter((x) => (x.m.nb === 2) === two), S2 = () => items.map((it, i) => ({ key: `s|${it.k}|${it.n}`, n: it.n, g: it.g, i, it }));
  if (t === "marks") return M2(false); if (t === "extra") { const seen = new Set(); return refs ? [...S2().filter((x) => x.it.z && x.it.s !== "L" && !seen.has(x.key) && seen.add(x.key)), ...M2(true)] : []; }
  if (t === "miss") { const due = db.get("due", {}), now = Date.now(); return db.get("miss", []).filter((k) => !(due[k] && due[k][1] > now)).map((k) => { const p = k.split("|"); return [...pool(p[0] === "m" ? "marks" : p[0] === "f" ? "foramina" : p[0] === "q" ? "facts" : p[1]), ...pool("extra")].find((x) => x.key === k); }).filter(Boolean); }
  if (t === "facts") { const had = new Set(); return items.map((it, i) => ({ it, i })).filter(({ it }) => it.k === "muscles" && live(it) && it.s !== "L" && factsOf(it.n).length && !had.has(it.n) && had.add(it.n)).flatMap(({ it, i }) => ["nerve", "which", "act"].filter((q) => (q === "nerve" ? fact(it.n, "Nerve") : q === "act" ? fact(it.n, "Action") : fact(it.n, "Origin") && fact(it.n, "Insertion"))).map((q) => ({ key: `q|${it.n}|${q}`, n: it.n, g: it.g, i, it, q }))); }
  const seen = new Set(); return S2().filter((x) => x.it.k === t && x.it.s !== "L" && !seen.has(x.n) && (t === "teeth" ? live(x.it) : pageOf(x.it)) && seen.add(x.n));
}
function quizMenu() { const list = (id, L, cur, set) => $(id).replaceChildren(...L.map(([k, t]) => { const n = k === "miss" ? pool(k).length : 0, b = el("button", { textContent: k === "miss" ? `${t} (${n})` : t }); b.setAttribute("aria-pressed", k === cur()); b.disabled = k === "miss" && !n; b.onclick = () => { set(k); quizMenu(); }; return b; })); if ((qTopic === "miss" && !pool("miss").length) || (qTopic === "extra" && !refs)) qTopic = "marks"; list("#qtopics", TOPICS.filter(([k]) => k !== "extra" || refs), () => qTopic, (k) => (qTopic = k)); list("#qways", WAYS, () => qWay, (k) => (qWay = k)); $("#qwaywrap").hidden = qTopic === "foramina" || qTopic === "facts"; }
document.querySelectorAll("[data-sheet=quiz]").forEach((b) => b.addEventListener("click", quizMenu));
$("#qstart").onclick = () => startQuiz();
function startQuiz(list) { sheet(null); const p = list || shuffle(pool(qTopic)).slice(0, 10); quiz = { list: p, n: -1, right: 0, wrong: [], ask: null }; document.body.classList.add("quiz"); $("#qz").hidden = false; nextQ(); }
function endQuiz(then) { quiz = null; document.body.classList.remove("quiz", "asking"); $("#qz").hidden = true; closeMarks(); return Promise.resolve(then ? then() : reset()).then(() => { undo = []; sync(); }); }
const kinOf = (x) => (x.f ? pool("foramina") : x.q ? pool("facts").filter((o) => o.q === x.q) : (x.m ? x.m.nb === 2 : x.it.z) ? pool("extra").filter((o) => (x.m ? o.m : o.it && o.it.k === x.it.k)) : pool(x.m ? "marks" : x.it.k)); // what a question may be mixed up with
const findable = (x) => (x.q || (x.it && x.it.z) ? false : x.m ? !x.m.c && !x.m.o && !x.m.h && !x.m.x && !x.m.k && x.m.d[0] <= 0.45 : !/^(Inferior tarsus|Nervus intermedius|Deep petrosal nerve)$/.test(x.n));
const mid = (it) => [0, 1, 2].map((e) => (it.b[e] + it.b[e + 3]) / 2);
async function nextQ() {
  const z = quiz; z.n++; if (z.n >= z.list.length) return quizEnd(); const x = z.list[z.n]; z.ask = null; document.body.classList.add("asking");
  $("#qcount").textContent = `Question ${z.n + 1} of ${z.list.length}`; $("#qscore").textContent = `${z.right} correct`; $("#qtext").textContent = "One moment…"; $("#qopts").replaceChildren(); $("#qnote").hidden = true; $("#qnext").hidden = true;
  let way = x.q ? "fact" : x.f ? "pass" : qWay === "mix" ? (Math.random() < 0.5 ? "name" : "find") : qWay; if (way === "find" && !findable(x)) way = "name";
  if (way === "fact") { if (x.q === "nerve") { await withBranches(x.it); select(x.i); look(boxOf([x.it]), [-1, 0.03, 0.5], 1.8); $("#qtext").textContent = `Which nerve supplies: ${x.n}?`; } else { await reset(); $("#qtext").textContent = "Which muscle is it?"; $("#qnote").hidden = false; $("#qnote").textContent = x.q === "act" ? `Action: ${fact(x.n, "Action")}. Nerve: ${fact(x.n, "Nerve")}` : `Origin: ${fact(x.n, "Origin")}. Insertion: ${fact(x.n, "Insertion")}`; } }
  else if (way === "pass") { await reset(); $("#qtext").textContent = "Which opening transmits this?"; $("#qnote").hidden = false; $("#qnote").textContent = x.f.what; }
  else if (way === "name" && x.m) { await openMark(x.i); shown.forEach((s) => { s.o.visible = s.i === x.i && s.s === 1; }); $("#qtext").textContent = "What is the marked landmark?"; }
  else if (way === "name") { await withBranches(x.it); select(x.i); look(boxOf([x.it]), [-1, 0.03, 0.5], 1.8); $("#qtext").textContent = `Which ${{ nerves: "nerve", arteries: "artery", veins: "vein", muscles: "muscle", teeth: "tooth", bones: "bone", spaces: "space" }[x.it.k] || "structure"} is this?`; }
  else if (x.m) { kinds = new Set(KINDS); [...$("#kinds").children].forEach((b) => b.setAttribute("aria-pressed", true)); await openBone(x.m.b.includes("|") ? null : x.m.b); if (!shown.some((s) => s.i === x.i)) { way = "name"; await openMark(x.i); } $("#qtext").textContent = way === "find" ? `Tap on: ${x.n}` : "What is the marked landmark?"; }
  else { // the structure among its neighbours, leaving out what would lie over it
    const c = mid(x.it), near = pool(x.it.k).filter((o) => o.n !== x.n && !family(x.it).has(o.n) && !family(o.it).has(x.n)).map((o) => { const q = mid(o.it); return [Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]), o, q]; }).filter(([, o, q]) => x.it.k !== "muscles" || !(q[0] < c[0] - 0.002 && [1, 2].every((e) => o.it.b[e] < c[e] && o.it.b[e + 3] > c[e]))).sort((a, b) => a[0] - b[0]).slice(0, x.it.k === "muscles" ? 6 : 8).map((o) => o[1].i), set = new Set([x.i, ...near]);
    closeMarks(); select(-1); setCut(null); chapter = null; await apply((it, i) => (set.has(i) ? VIS : (it.k === "bones" && (/Bones of cranium/.test(it.g) || it.n === "Mandible")) || it.k === "teeth" ? GHOST : HIDE)); look(boxOf([...set].map((i) => items[i])), [-1, 0.03, 0.5], 1.15); $("#qtext").textContent = `Tap on: ${x.n}`; }
  if (quiz !== z) return;
  if (way === "fact" && x.q === "nerve") { const plain = (s) => s.split(/;|,(?![^(]*\))/)[0], right = plain(fact(x.n, "Nerve")), had = new Set([nerveOf(right)]), wrong = []; shuffle(pool("facts")).forEach((o) => { const t = plain(fact(o.n, "Nerve")); if (wrong.length < 3 && !had.has(nerveOf(t))) { had.add(nerveOf(t)); wrong.push(t); } });
    x.says = right; $("#qopts").replaceChildren(...shuffle([right, ...wrong]).map((t) => { const b = el("button", { textContent: t }); b.onclick = () => answer(t === right, t); return b; })); }
  else if (way !== "find") { const same3 = (o) => x.q && (x.q === "act" ? ["Action"] : ["Origin", "Insertion"]).every((t) => fact(o.n, t) === fact(x.n, t)), kin = (o) => { const p = norm(o.n), q = norm(x.n); if (p.includes(q) || q.includes(p)) return true; if (x.it) return family(x.it).has(o.n) || family(o.it).has(x.n); return !!x.m && o.m.t === x.m.t && Math.hypot(...x.m.p[0].map((v, e) => v - o.m.p[0][e])) < 0.004; }, same = kinOf(x).filter((o) => o.n !== x.n && !kin(o) && !same3(o)), rel = shuffle(same.filter((o) => (x.m ? o.g === x.g && o.m.b.split("|").some((b) => x.m.b.includes(b)) : o.g === x.g))), pickd = [...rel.slice(0, 3)]; shuffle(same).forEach((o) => { if (pickd.length < 3 && !pickd.includes(o)) pickd.push(o); });
    $("#qopts").replaceChildren(...shuffle([x, ...pickd]).map((o) => { const b = el("button", { textContent: o.n }); b.onclick = () => answer(o.n === x.n, o.n); return b; })); }
  else { const b = el("button", { textContent: "Show me" }); b.onclick = () => answer(false, null); $("#qopts").replaceChildren(b); }
  z.ask = { x, way }; dirty = true;
}
function quizTap(x, y) { const a = quiz.ask; if (!a || a.way !== "find") return; if (a.x.m) { if (pickMark(x, y, a.x.i)) return answer(true, a.x.n); const g = pickMark(x, y); return g ? answer(false, MARKS[g.i].n) : toast("No landmark there. Try again"); } const i = pick(x, y); if (i < 0 || items[i].k !== a.x.it.k) return toast("Tap one of the coloured structures"); answer(items[i].n === a.x.n, items[i].n); }
async function answer(ok, got) {
  const z = quiz, a = z.ask; if (!a) return; z.ask = null; const x = a.x; document.body.classList.remove("asking"); ok ? z.right++ : z.wrong.push(x);
  const old = db.get("miss", []), miss = old.filter((k) => k !== x.key), due = db.get("due", {}), DAYS = [1, 3, 7], times = ok ? (due[x.key]?.[0] || 0) + 1 : 0; // a mistake comes back after one, three and seven days, until it was right each time
  if (!ok) { due[x.key] = [0, 0]; db.set("miss", [x.key, ...miss].slice(0, 90)); } else if (old.includes(x.key)) { if (times > DAYS.length) { delete due[x.key]; db.set("miss", miss); } else due[x.key] = [times, Date.now() + DAYS[times - 1] * 864e5 - 36e5 * 4]; } db.set("due", due);
  $("#qscore").textContent = `${z.right} correct`; $("#qtext").textContent = ok ? "Correct" : a.way === "find" ? (got ? `That is ${got}` : "Here it is") : "Not this one"; $("#qnote").hidden = false; $("#qnote").textContent = x.m && x.m.w ? `${x.n}. ${x.m.w}` : x.f ? `${x.n}: ${x.f.what}` : (x.q ? factsOf(x.n).slice(0, 4) : notes(x).slice(0, 2)).reduce((s, [t, v]) => `${s} ${t}: ${v}.`, `${x.n}.`);
  if (a.way === "find") $("#qopts").replaceChildren(); else [...$("#qopts").children].forEach((b) => { b.disabled = true; b.className = b.textContent === (x.q === "nerve" ? x.says : x.n) ? "ok" : b.textContent === got ? "no" : ""; });
  $("#qnext").hidden = false; $("#qnext").textContent = z.n + 1 < z.list.length ? "Next" : "See result";
  if (x.q && x.q !== "nerve") { await withBranches(x.it); select(x.i); look(boxOf([x.it]), [-1, 0.03, 0.5], 1.8); } else if (x.f) { await openMark(MARKS.findIndex((m) => m.n === x.n)); } else if (a.way === "find") { if (x.m) { selectMark(x.i, 1); lookMark(x.i, 1); } else { select(x.i); look(boxOf([x.it]), null, 1.8); } } else if (x.m) selectMark(x.i, 1);
}
$("#qnext").onclick = () => nextQ(); $("#qx").onclick = () => endQuiz();
function quizEnd() {
  const z = quiz; z.ask = null; z.over = true; document.body.classList.remove("asking"); closeMarks(); reset(); $("#qcount").textContent = "Result"; $("#qscore").textContent = ""; $("#qtext").textContent = `${z.right} of ${z.list.length} correct`; $("#qnext").hidden = true; $("#qnote").hidden = !z.wrong.length; $("#qnote").textContent = "To review. Tap one to see it:";
  const again = el("button", { textContent: "New quiz", className: "main" }); again.onclick = () => startQuiz(qTopic === "miss" && !pool("miss").length ? shuffle(pool("marks")).slice(0, 10) : null); const re = el("button", { textContent: "Repeat the missed ones" }); re.onclick = () => startQuiz(shuffle([...z.wrong]));
  $("#qopts").replaceChildren(...z.wrong.map((x) => { const b = el("button", { textContent: x.n }); b.onclick = () => endQuiz(() => openKey(x.f ? "m|" + x.n : x.q ? "s|muscles|" + x.n : x.key)); return b; }), ...(z.wrong.length ? [re] : []), again);
}

/* ---------- phone and tablet: back button, home screen, offline ---------- */
const mayPush = () => { try { if (!inline && !(history.state && history.state.hn)) history.pushState({ hn: 1 }, ""); } catch { /* framed page */ } };
addEventListener("popstate", () => { if (!items) return; if (ink) setInk(false); else if (jaw) endJaw(); else if (fol) endFollow(); else if (quiz) endQuiz(); else if (document.querySelector(".sheet:not([hidden])")) sheet(null); else if (mark >= 0) $("#mx").click(); else if (sel >= 0) select(-1); else if (bone || chapter) reset(); else if (!intro) home(); });
if (!inline && "serviceWorker" in navigator && isSecureContext) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
  const files = async (c) => { const l = ["./", "manifest.webmanifest", "icon-192.png", "icon-180.png"]; for (const k of kept()) l.push(...HN.urls(k)); return l; }, kept = () => HN.names.filter((k) => !k.endsWith("+") || fineOK());
  const keep = async (tell) => { const c = await caches.open("hn"), l = await files(c); let n = 0;
    await Promise.all(l.map((u) => HN.lane(async () => { if (u === "./" || !(await c.match(u))) { const b = await HN.again((t) => HN.pull(u, t)); await c.put(u, new Response(b, { headers: { "content-type": b.type } })); } if (tell) tell(++n, l.length); })));
    try { const css = document.querySelector("link[href*='fonts.googleapis']").href, r = await fetch(css); await c.put(css, r.clone()); for (const [, f] of (await r.text()).matchAll(/url\((https:[^)]+)\)/g)) if (!(await c.match(f))) await c.put(f, await fetch(f)); } catch { /* the page falls back to the device font */ }
    await tidy(c, l); };
  const tidy = async (c, l) => { const want = new Set(l.map((u) => new URL(u, location.href).href)); for (const r of await c.keys()) if (r.url.startsWith(location.origin) && !want.has(r.url)) await c.delete(r); }; // what an older version left behind
  const label = () => { $("#offline").textContent = db.get("offline", 0) ? "Saved for offline use ✓" : `Save for offline use (${(kept().reduce((s, k) => s + HN.kb(k), 0) / 1024).toFixed(0)} MB)`; };
  $("#appwrap").hidden = false; label(); $("#offline").onclick = async () => { const b = $("#offline"); b.disabled = true; try { await keep((n, m) => { b.textContent = `Saving ${n} of ${m}…`; }); db.set("offline", 1); toast("Saved. It now opens without internet"); } catch { toast("Saving stopped. Check your connection and try again."); } b.disabled = false; label(); };
  setTimeout(async () => { try { if (!db.get("offline", 0)) { const c = await caches.open("hn"); await tidy(c, await files(c)); } else if (navigator.onLine) await keep(); } catch { /* the next visit tries again */ } }, 6000);
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); $("#install").hidden = false; $("#install").onclick = () => { e.prompt(); $("#install").hidden = true; }; });
}
$("#tipgo").onclick = () => { db.set("tips", 1); sheet(null); }; $("#tipopen").onclick = () => sheet("tips");

// In these two modes the faded bones are clear glass: only the nearest surface is drawn, brighter where it turns away
const setGlass = (on) => { glass = on; rimOf.value = on ? 1 : 0; M.ghost.opacity = on ? 1 : 0.15; Object.keys(L).forEach(rebuild); };

/* ---------- the jaw: it opens, slides and swings, and its muscles stretch with it ---------- */
// Order, wording and actions follow pages 44 to 47 of the book
const WORK = { Temporalis: /^Temporalis/, Masseter: /part of masseter$/, "Medial pterygoid": /^Medial pterygoid muscle/, "Lateral pterygoid": /lateral pterygoid muscle$/, Digastric: /digastric/, Mylohyoid: /^Mylohyoid/, Geniohyoid: /^Geniohyoid/ };
const MOVES = {
  open: ["Open", ["Lateral pterygoid", "Digastric", "Mylohyoid", "Geniohyoid"], "The lateral pterygoids open the mouth, with gravity. Digastric, mylohyoid and geniohyoid help against resistance."],
  close: ["Close", ["Masseter", "Temporalis", "Medial pterygoid"], "Masseter, temporalis and medial pterygoid of both sides raise the mandible."],
  fwd: ["Forward", ["Lateral pterygoid", "Medial pterygoid", "Masseter"], "The pterygoids of both sides draw the lower teeth in front of the upper teeth. The superficial fibres of masseter help a little."],
  back: ["Back", ["Temporalis"], "The posterior fibres of temporalis draw the mandible back to rest."],
  side: ["Sideways", ["Lateral pterygoid", "Medial pterygoid"], "The pterygoids of one side swing the chin to the opposite side. The two sides take turns in chewing."] };
const ACTS = { Temporalis: [["close", "back"], "The anterior fibres raise the mandible. The posterior fibres draw it back."], Masseter: [["close", "fwd"], "The deep fibres raise the mandible. The superficial fibres help to bring it forward."], "Medial pterygoid": [["close", "fwd", "side"], "Both together raise the mandible, and with the lateral pterygoids bring it forward. One side swings the chin to the opposite side."], "Lateral pterygoid": [["open", "fwd", "side"], "Both together open the mouth, and with the medial pterygoids bring the mandible forward. One side swings the chin to the opposite side."], Digastric: [["open"], "Helps to open the mouth against resistance."], Mylohyoid: [["open"], "Helps to open the mouth against resistance."], Geniohyoid: [["open"], "Helps to open the mouth against resistance."] };
const BEAT = { open: [[0, 0], [2.6, 1], [3.7, 1], [5, 0], [5.8, 0]], close: [[0, 1], [2.2, 0], [3.5, 0], [4.8, 1], [5.4, 1]], fwd: [[0, 0], [1.7, 1], [2.7, 1], [3.9, 0], [4.7, 0]], back: [[0, 1], [1.7, 0], [2.9, 0], [4, 1], [4.6, 1]] }; // seconds and how far along
const JAWK = ["bones", "teeth", "muscles", "joints", "organs"], HX = 0.044, HY = 1.5725, HZ = 0.0608, ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
let jaw = null, carried = null;
async function jawReady() {
  if (carried) return; await Promise.all(JAWK.filter((k) => !L[k]).map(load)); const W = await bin("jaw"), w = {}; let at = 0; ["muscles", "joints", "organs"].forEach((k) => { w[k] = W.subarray(at, (at += meta.layers[k].nv)); });
  // parts: for every structure that moves, its points (those of the light triangles first), where they are at rest, and how much each goes with the jaw
  carried = JAWK.map((k) => { const l = L[k], seen = new Set(), parts = [], n0 = meta.layers[k].n0 || Infinity;
    items.forEach((it, i) => { if (it.k !== k) return; const disc = /^Articular disc of temporom/.test(it.n), firm = disc || (k === "bones" ? it.n === "Mandible" : k === "teeth" && /^Lower/.test(it.n)); if (!firm && !w[k]) return; const V = [], U = [];
      for (let q = it.i; q < it.i + it.c; q++) { const v = l.idx[q]; if ((firm || w[k][v]) && !seen.has(v)) { seen.add(v); (v < n0 ? V : U).push(v); } } if (!V.length && !U.length) return; it.mv = 1; const all = Uint32Array.from([...V, ...U]), n = all.length, P0 = new Float32Array(n * 3), N0 = new Int8Array(n * 3), end = (a) => (a.length ? [a.reduce((m, v) => Math.min(m, v), Infinity), a.reduce((m, v) => Math.max(m, v), 0)] : null);
      all.forEach((v, x) => { for (let e = 0; e < 3; e++) { P0[x * 3 + e] = l.pos[v * 3 + e]; N0[x * 3 + e] = l.nor[v * 4 + e]; } }); parts.push({ i, V: all, light: V.length, A: Float32Array.from(all, (v) => (firm ? 1 : w[k][v] / 255)), side: disc ? (l.pos[all[0] * 3] < 0 ? -1 : 1) : 0, P0, N0, ends: [end(V), end(U)] }); });
    return { l, parts }; });
  { const r = new THREE.BufferAttribute(L.bones.pos.slice(), 3), b = L.bones; b.made.forEach((g) => g.setAttribute("rest", r)); const was = b.base; b.base = () => { const g = was(); g.setAttribute("rest", r); return g; }; } // the grain of the bone stays with the bone
}
// o: mouth open 0 to 1, f: forward 0 to 1, s: chin to the left (+1) or to the right (-1)
let jawNow = [0, 0, 0], jawHalf = false; // jawHalf: only the light triangles are in place, the fine ones follow when the picture stands still (rest)
function setJaw(o, f, s, fully = false) {
  jawNow = [o, f, s]; jawHalf = false;
  const deg = Math.PI / 180, base = 9.5 * ease((o - 0.3) / 0.7) + 9 * f, r = base + 9 * Math.max(0, s), l = base + 9 * Math.max(0, -s), down = (u) => 4.5 * ease(u / 9), sink = (down(r) + down(l)) / 2, turn2 = 28 * o * deg + (f || s ? (2.9 * Math.min(1, Math.max(f, Math.abs(s)) * 3) - sink) / 79 : 0); // the front teeth just clear each other
  const R = [-HX, HY - down(r) / 1000, HZ + r / 1000], E = [HX, HY - down(l) / 1000, HZ + l / 1000], ax = new THREE.Vector3(E[0] - R[0], E[1] - R[1], E[2] - R[2]).normalize(), m = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromAxisAngle(ax, turn2).multiply(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), ax))).elements, my = (R[1] + E[1]) / 2, mz = (R[2] + E[2]) / 2;
  for (const { l: L1, parts } of carried) { const P = L1.pos, N = L1.nor; let any = false;
    for (const { i: who, V, light, A, side, P0, N0, ends } of parts) { if (st[who] === HIDE) continue; const part = L1.low && !fully && light < V.length, n = part ? light : V.length; if (part) jawHalf = true; any = true;
      if (side) { const t = side < 0 ? r : l, dy = (down(t) * 0.95) / 1000, dz = (t * 0.88) / 1000; for (let i = 0, q = 0; i < n; i++, q += 3) { const v = V[i] * 3; P[v + 1] = P0[q + 1] - dy; P[v + 2] = P0[q + 2] + dz; } } // the disc glides with the head, but does not turn
      else for (let i = 0, q = 0; i < n; i++, q += 3) { const v = V[i] * 3, u = V[i] * 4, a = A[i], x = P0[q], y = P0[q + 1], z = P0[q + 2], Y = y - HY, Z = z - HZ, X1 = m[0] * x + m[4] * Y + m[8] * Z, Y1 = m[1] * x + m[5] * Y + m[9] * Z + my, Z1 = m[2] * x + m[6] * Y + m[10] * Z + mz; P[v] = x + (X1 - x) * a; P[v + 1] = y + (Y1 - y) * a; P[v + 2] = z + (Z1 - z) * a;
        const nx = N0[q], ny = N0[q + 1], nz = N0[q + 2], ex = nx + (m[0] * nx + m[4] * ny + m[8] * nz - nx) * a, ey = ny + (m[1] * nx + m[5] * ny + m[9] * nz - ny) * a, ez = nz + (m[2] * nx + m[6] * ny + m[10] * nz - nz) * a, k = 127 / (Math.sqrt(ex * ex + ey * ey + ez * ez) || 1); N[u] = ex * k; N[u + 1] = ey * k; N[u + 2] = ez * k; }
      ends.forEach((e, x) => { if (e && !(x && part)) { L1.P.addUpdateRange(e[0] * 3, (e[1] - e[0] + 1) * 3); L1.N.addUpdateRange(e[0] * 4, (e[1] - e[0] + 1) * 4); } }); }
    if (any) L1.P.needsUpdate = L1.N.needsUpdate = true; }
  dirty = true;
}
const jawAt = (v) => { const m = jaw.mv; jaw.v = v; if (m === "open" || m === "close") setJaw(v, 0, 0); else if (m === "side") setJaw(0, 0, v); else setJaw(0, v, 0); $("#jslide").value = m === "side" ? (v + 1) / 2 : v; jawSay(); };
function jawSay() { // the stage of the movement, in words
  const { mv: m, v, dv } = jaw, up = dv < 0; let t = "";
  if (m === "open" || m === "close") { const back = m === "close" ? !(dv > 0) : up; t = v < 0.02 ? "Teeth together, at rest" : v > 0.98 ? "The head lies below the articular tubercle" : v < 0.32 ? (back ? "The head turns up like a hinge" : "First: the head turns like a hinge") : back ? "The head glides back into the mandibular fossa" : "Then: the head glides forwards and down with the disc"; }
  else if (m === "side") t = Math.abs(v) < 0.08 ? "At rest" : v > 0 ? "Right pterygoids: the chin goes to the left" : "Left pterygoids: the chin goes to the right";
  else t = v < 0.03 ? "At rest" : v > 0.97 ? "Both heads are forward" : up ? "Both heads glide back" : "Both heads glide forwards and down";
  if ($("#jsay").textContent !== t) $("#jsay").textContent = t; const lead = m === "side" && Math.abs(v) > 0.08 ? (v > 0 ? "R" : "L") : m === "side" ? jaw.lead : ""; if (lead !== jaw.lead) { jaw.lead = lead; if (lead) { items.forEach((it, i) => { if (it.k === "muscles" && st[i] !== HIDE && it.s) st[i] = it.s === lead ? VIS : GHOST; }); rebuild("muscles"); } }
}
async function jawView(turnTo) { // the bones and the working muscles of this movement
  const names = jaw.mus ? [jaw.mus] : MOVES[jaw.mv][1], deep = names.some((n) => /pterygoid|hyoid$/.test(n)) && !jaw.joint && jaw.mv !== "side"; jaw.lead = "";
  await apply((it) => { if (it.k === "teeth") return VIS; if (it.k === "organs") return it.n === "Gingiva" ? VIS : HIDE; if (it.k === "joints") return /^Articular disc of temporom/.test(it.n) ? VIS : HIDE;
    if (it.k === "bones") return it.n === "Mandible" ? (deep ? GHOST : VIS) : it.n === "Hyoid bone" ? (names.some((n) => /Dig|hyoid$/.test(n)) && !jaw.joint ? VIS : HIDE) : /Bones of cranium/.test(it.g) ? (it.n === "Zygomatic bone" && (deep || jaw.joint) ? GHOST : VIS) : HIDE;
    return it.k === "muscles" && names.some((n) => WORK[n].test(it.n) && (!jaw.joint || n === "Lateral pterygoid")) ? VIS : HIDE; }, true);
  if (!turnTo) return; const b = (a, c) => new THREE.Box3(new THREE.Vector3(...a), new THREE.Vector3(...c));
  if (jaw.joint) look(b([-0.062, 1.548, 0.042], [-0.034, 1.592, 0.09]), [-1, -0.12, 0.28], 1.05); else if (jaw.mv === "side") look(b([-0.066, 1.5, 0.025], [0.066, 1.57, 0.14]), [0, -1, 0.42], 1.04); else look(b([-0.06, deep ? 1.47 : 1.46, 0.0], [0.06, names.includes("Temporalis") ? 1.665 : 1.62, 0.145]), [-1, -0.04, deep ? 0.32 : 0.42], 1.02);
}
function jawBar() {
  const byMus = jaw.tab === "mus", chip = (t, on, fn) => { const b = el("button", { textContent: t }); b.setAttribute("aria-pressed", on); b.onclick = fn; return b; }; document.querySelectorAll("[data-jtab]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.jtab === jaw.tab));
  $("#jmus").hidden = !byMus; $("#jmus").replaceChildren(...Object.keys(ACTS).map((n) => chip(n, jaw.mus === n, () => jawGo(ACTS[n][0][0], n))));
  const l = byMus ? ACTS[jaw.mus][0] : Object.keys(MOVES); $("#jmoves").hidden = byMus && l.length < 2; $("#jmoves").replaceChildren(...l.map((m) => chip(MOVES[m][0], jaw.mv === m, () => jawGo(m, jaw.mus))));
  $("#jnote").textContent = byMus ? ACTS[jaw.mus][1] : MOVES[jaw.mv][2]; $("#jplay").textContent = jaw.play ? "Pause" : "Play"; $("#jjoint").setAttribute("aria-pressed", jaw.joint); [...$("#jmus").children].find((b) => b.getAttribute("aria-pressed") === "true")?.scrollIntoView({ block: "nearest", inline: "center" });
}
async function jawGo(mv, mus = null) { const turnTo = !jaw.on || mv !== jaw.mv || mus !== jaw.mus; Object.assign(jaw, { mv, mus, tab: mus ? "mus" : "moves", t: 0, dv: 0, on: true, play: !calm.matches }); jawBar(); await jawView(turnTo); if (!jaw) return; jawAt(mv === "side" ? 0 : BEAT[mv][0][1]); jaw.at = performance.now(); }
async function startJaw(mv = "open", mus = null) {
  if (fol) await endFollow(false); if (jaw) return jawGo(mv, mus); sheet(null); closeMarks(); select(-1); setCut(null); setColors(false); lmAll = false; chapter = null; $("#chip").hidden = true; busy(true); try { await jawReady(); } catch { toast("This did not load. Check your connection and try again."); return; } finally { busy(false); }
  jaw = { back: st.slice(), joint: false }; setGlass(true); document.body.classList.add("mode"); $("#jawp").hidden = false; mayPush(); await jawGo(mv, mus);
}
async function endJaw(show = true) { const w = jaw.back; carried.forEach(({ l, parts }) => { parts.forEach(({ V, P0, N0 }) => V.forEach((v, i) => { for (let e = 0; e < 3; e++) { l.pos[v * 3 + e] = P0[i * 3 + e]; l.nor[v * 4 + e] = N0[i * 3 + e]; } })); [l.P, l.N].forEach((b) => { b.clearUpdateRanges(); b.needsUpdate = true; }); }); jawHalf = false; dirty = true; jaw = null; setGlass(false); document.body.classList.remove("mode"); $("#jawp").hidden = true; if (show) { await apply((it, i) => w[i], true); look(FACE, [-0.55, 0.06, 1], 1.08); } }
function jawFrame(now) {
  const dt = Math.min(0.1, (now - (jaw.at || now)) / 1000); jaw.at = now; if (!jaw.play || !jaw.on) return; jaw.t += dt; let v;
  if (jaw.mv === "side") v = Math.sin((jaw.t / 5.2) * Math.PI * 2); else { const B = BEAT[jaw.mv], T = jaw.t % B.at(-1)[0], i = B.findIndex((b) => b[0] > T), a = B[i - 1], b = B[i]; v = a[1] + (b[1] - a[1]) * ease((T - a[0]) / (b[0] - a[0])); }
  if (v !== jaw.v) { jaw.dv = v - jaw.v; jawAt(v); }
}
function jawTap(x, y) { const i = pick(x, y), n = i >= 0 && items[i].k === "muscles" && Object.keys(WORK).find((k) => WORK[k].test(items[i].n)); if (n) jawGo(ACTS[n][0].includes(jaw.mv) ? jaw.mv : ACTS[n][0][0], n); else if (i >= 0) toast(items[i].n); }
$("#jslide").oninput = (e) => { jaw.play = false; const v = jaw.mv === "side" ? +e.target.value * 2 - 1 : +e.target.value; jaw.dv = v - jaw.v; jawAt(v); $("#jplay").textContent = "Play"; };
$("#jplay").onclick = () => { jaw.play = !jaw.play; jaw.at = performance.now(); $("#jplay").textContent = jaw.play ? "Pause" : "Play"; };
$("#jjoint").onclick = async () => { jaw.joint = !jaw.joint; $("#jjoint").setAttribute("aria-pressed", jaw.joint); await jawView(true); };
$("#jx").onclick = () => endJaw(); $("#jbook").onclick = async () => { await endJaw(false); openPage(47); };
document.querySelectorAll("[data-jtab]").forEach((b) => { b.onclick = () => (b.dataset.jtab === "mus" ? jawGo(ACTS[jaw.mus || "Temporalis"][0][0], jaw.mus || "Temporalis") : jawGo(jaw.mv)); });

/* ---------- follow a vessel or a nerve along its course ---------- */
const canFollow = (it) => THIN.has(it.k) && !/gangli(on|a)\b|plexus|^Sympathetic trunk|^Roots |^Ganglionic|^Spinal (?!root)/i.test(it.n);
let courses = null, coming = null; const getCourses = () => (coming ??= bin("courses").then((B) => { // courses.js wrote this file when the app was built
  const n = new DataView(B.buffer, B.byteOffset).getUint32(0, true), out = new Map(); let at = 4 + n; const next = () => { let z = 0, k = 1, b; do { b = B[at++]; z += (b & 127) * k; k *= 128; } while (b > 127); return z & 1 ? -(z + 1) / 2 : z / 2; };
  JSON.parse(HN.text(B.subarray(4, 4 + n))).forEach(([i, runs, ev]) => { const line = runs.flatMap(([w, c]) => Array.from({ length: c }, () => ({ p: [0, 0, 0], r: 0, i: w }))); for (let e = 0; e < 4; e++) { let a = 0, b = 0; line.forEach((q) => { b += next(); a += b; if (e < 3) q.p[e] = a / 1e5; else q.r = a / 1e5; }); }
    out.set(i, { line, ev: ev.map(([s, t, w, x]) => { const type = ["start", "part", "via", "join", "ganglion", "branch", "end"][t], o = { s, type, i: w }; if (type === "via") [o.m, o.side] = x; else if (type === "part") o.from = x; else if (type === "end") o.into = x || []; else if (x) o.kids = x; return o; }) }); }); courses = out;
}).catch((e) => { coming = null; throw e; })), courseOf = (i) => courses.get(i);
const ENDS = { "Facial nerve (VII)": ["Ends as", "Temporal, zygomatic, buccal, marginal mandibular and cervical branches"], "Vagus nerve (X)": ["Goes on", "Down into the chest and the abdomen"], "Vertebral artery": ["Joins", "The other vertebral artery, to form the basilar artery"], "Chorda tympani": ["Joins", "Lingual nerve"], "Spinal root of accessory nerve": ["Joins", "Cranial root. Together they leave through the jugular foramen as the accessory nerve"], "Cranial root of accessory nerve": ["Joins", "Vagus nerve at the jugular foramen, for the muscles of palate, pharynx and larynx"], "Accessory nerve (XI)": ["Supplies", "Sternocleidomastoid and trapezius"], "Nerve of pterygoid canal (Vidian nerve)": ["Ends in", "Sphenopalatine ganglion, in the pterygopalatine fossa"], "Greater superficial petrosal nerve": ["Joins", "Deep petrosal nerve, to form the nerve of the pterygoid canal"], "Deep petrosal nerve": ["Joins", "Greater superficial petrosal nerve, to form the nerve of the pterygoid canal"], "Lesser superficial petrosal nerve": ["Ends in", "Otic ganglion"], "Pharyngeal branch of vagus nerve": ["Joins", "Pharyngeal plexus, on the middle constrictor"], "Superficial temporal artery": ["Ends as", "Frontal and parietal branches"], "Internal jugular vein": ["Joins", "Subclavian vein, to form the brachiocephalic vein"], "Subclavian vein": ["Joins", "Internal jugular vein, to form the brachiocephalic vein"] };
let fol = null; const trailMat = new THREE.MeshStandardMaterial({ color: "#00e5d0", emissive: "#079e90", roughness: 0.35 }), headMat = new THREE.MeshBasicMaterial({ color: "#eafffb" });
const glow = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "#9ffff2ee"); r.addColorStop(0.3, "#2de8d680"); r.addColorStop(1, "#00e5d000"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }); })();
// the same course with only what the book names: it starts at the first part that is in the book, and passes over the other branches
function bookCourse(c) { const k = Math.max(0, c.line.findIndex((p) => !items[p.i].z)), ev = c.ev.map((e) => (e.kids || e.into ? { ...e, ...(e.kids ? { kids: e.kids.filter((j) => !items[j].z) } : {}), ...(e.into ? { into: e.into.filter((j) => !items[j].z) } : {}) } : e)).filter((e) => e.s >= k && (!e.kids || e.kids.length) && !(e.type === "part" && items[e.from].z)).map((e) => ({ ...e, s: e.s - k })); if (k && ev[0].type !== "start") ev.unshift({ s: 0, type: "start", i: c.line[k].i }); return { line: c.line.slice(k), ev }; }
async function follow(i) {
  if (jaw) await endJaw(false); if (fol) await endFollow(false); const it = items[i]; await withBranches(it); viaMarks = null; drawMarks([]); let c; try { await getCourses(); c = courseOf(i); } catch { return toast("The course did not load. Check your connection and try again."); } if (!c) return toast("This one is too short to follow"); if (!refs) c = bookCourse(c); const on = new Set(c.line.map((p) => p.i)); await apply((x, j) => (on.has(j) ? VIS : st[j]), true);
  const o = new THREE.Group(), tube = sleeve(c.line, trailMat), head = new THREE.Mesh(dotG, headMat), halo = new THREE.Sprite(glow); tube.renderOrder = 4; head.renderOrder = 5; halo.renderOrder = 6; o.add(tube, head, halo); scene.add(o);
  setGlass(true); fol = { ...c, i, o, tube, head, halo, rings: [], s: 0, e: 0, wait: 0, goal: null, play: !calm.matches, at: performance.now(), free: false }; document.body.classList.add("mode"); $("#fol").hidden = false; $("#fslide").max = c.line.length - 1; $("#fdots").replaceChildren(...c.ev.map((e) => { const d = el("i"); d.style.left = `${(e.s / (c.line.length - 1)) * 100}%`; d.dataset.t = e.type; return d; })); mayPush(); folAt(0);
  const p = new THREE.Vector3(...c.line[0].p), v = folDir().clone().multiplyScalar(folFar()); fly = { t: calm.matches ? 1 : 0, p0: cam.position.clone(), t0: ctl.target.clone(), p1: p.clone().add(v), t1: p }; dirty = true;
}
const folFar = () => (wide() ? 0.24 : 0.3) * (/^(Superior sagittal|Inferior sagittal)/.test(items[fol.i].n) ? 1.8 : 1);
function folDir() { const F = fol, e = F.ev[F.e], s = items[F.i].s, d = new THREE.Vector3(s === "L" ? 1 : -1, 0.05, 0.55).normalize(); if (e.type === "via") { const m = MARKS[e.m], q = m.v || m.d, w = new THREE.Vector3(q[0] * e.side, q[1], q[2]).normalize(); if (w.dot(d) > -0.35) d.lerp(w, 0.5).normalize(); } return d; }
const viaSay = (m, n) => (m.n === "Crossing of the facial artery" ? ["Crosses", "Lower border of the mandible, in front of masseter"] : [n === "Ophthalmic nerve" ? "Reaches" : /impression/i.test(m.n) ? "Lies in" : /fossa/i.test(m.n) ? "Enters" : /opening|fissure/i.test(m.n) ? "Goes through" : /groove|canal|sulcus/i.test(m.n) ? "Runs in" : m.t === "f" ? "Goes through" : "Passes", m.n]);
function folAt(n) { // what happens at this point of the course
  const F = fol, e = F.ev[n]; F.e = n; F.wait = { start: 1.1, part: 1, via: 2.2, join: 1.5, ganglion: 1.5, branch: 1.5, end: 0 }[e.type]; const it = items[e.i], vein = it.k === "veins", names = (l) => l.map((j) => items[j].n).join(", "), rows = notes(items[F.i]), kids = items.map((x, j) => j).filter((j) => items[j].k === it.k && live(items[j]) && items[j].g === items[F.i].n && (!items[j].s || !items[F.i].s || items[j].s === items[F.i].s));
  F.rings.forEach((r) => F.o.remove(r)); F.rings = []; let lab = "", txt = "", go = [];
  if (e.type === "start") { lab = F.i === e.i ? "Course" : "On the way to"; txt = F.i === e.i ? "Starts here" : items[F.i].n; }
  else if (e.type === "part") { lab = vein ? "Receives" : "Comes from"; txt = items[e.from].n; }
  else if (e.type === "via") { const m = MARKS[e.m]; [lab, txt] = viaSay(m, F.i === e.i ? it.n : ""); if (m.t === "f" && m.e) [[m.p[0], m.d], [m.p2, m.d2]].forEach(([p, d]) => { if (p) { const x = ring(m, e.side, p, d); x.material = viaMat; x.renderOrder = 8; F.o.add(x); F.rings.push(x); } }); }
  else if (e.type === "join" || e.type === "ganglion") { lab = e.type === "join" ? "Joined by" : "Connected to"; txt = names(e.kids); if (e.type === "join") go = e.kids; }
  else if (e.type === "branch") { lab = vein ? "Receives" : "Gives"; txt = names(e.kids); go = e.kids; const v = e.kids.length === 1 ? viaOf(items[e.kids[0]].n)[0] : undefined; if (v !== undefined && !viaOf(items[F.i].n).includes(v) && !/^Crossing/.test(MARKS[v].n)) { const m = MARKS[v]; txt += `, ${/meatus/i.test(m.n) ? "to" : /opening/i.test(m.n) ? "through" : /groove|canal$|fossa/i.test(m.n) ? "in" : "through"} the ${m.n[0].toLowerCase()}${m.n.slice(1)}`; } }
  else { const r = ENDS[items[F.i].n] || (vein && e.i !== F.i && ["Then", "The blood goes on towards the heart"]) || (e.into.length ? [vein ? "Receives" : "Ends as", names(e.into)] : rows.find(([a]) => /^(Supplies|Drains|Ends)/.test(a))) || (vein ? ["Then", "The blood goes on towards the heart"] : ["End", "The course ends here"]); lab = r[0]; txt = r[1]; go = kids; F.play = false; }
  $("#fname").textContent = it.n; $("#fnum").textContent = `Step ${n + 1} of ${F.ev.length}`; $("#flab").textContent = lab; $("#ftxt").textContent = txt; $("#fbone").hidden = e.type !== "via"; go = go.filter((j) => canFollow(items[j])); $("#fgo").hidden = !go.length; $("#fgo").replaceChildren(...go.map((j) => { const b = el("button", { textContent: e.type === "end" ? items[j].n : `Follow ${items[j].n[0].toLowerCase()}${items[j].n.slice(1)}` }); b.onclick = () => follow(j); return b; })); folBar();
}
function folBar() { const F = fol; $("#fplay").textContent = F.play ? "Pause" : F.e === F.ev.length - 1 ? "Play again" : "Play"; $("#fprev").disabled = !F.e; $("#fnext").disabled = F.e === F.ev.length - 1; [...$("#fdots").children].forEach((d, i) => d.classList.toggle("on", i <= F.e)); }
function folFrame(now) {
  const F = fol, dt = Math.min(0.06, (now - F.at) / 1000); F.at = now; const was = F.s;
  if (F.goal !== null) { const e = F.ev[F.goal], d = e.s - F.s, v = Math.max(30, Math.abs(d) * 2.6) * dt; if (calm.matches || Math.abs(d) <= v) { F.s = e.s; const n = F.goal; F.goal = null; if (n !== F.e) folAt(n); } else F.s += Math.sign(d) * v; }
  else if (F.play && !fly) { if (F.wait > 0) F.wait -= dt; else { const nx = F.ev[F.e + 1]; if (nx) { const gap = nx.s - F.s, v = 21 * Math.max(0.3, Math.min(1, gap / 8, (F.s - F.ev[F.e].s + 3) / 8)); F.s = Math.min(nx.s, F.s + v * dt); if (F.s >= nx.s - 1e-6) folAt(F.e + 1); } } }
  const a = Math.floor(F.s), b = Math.min(F.line.length - 1, a + 1), f = F.s - a, A = F.line[a], B = F.line[b], p = new THREE.Vector3(...A.p).lerp(new THREE.Vector3(...B.p), f), r = Math.min(0.0024, Math.max(0.0012, A.r * 1.35));
  F.tube.geometry.setDrawRange(0, a * F.tube.userData.seg); F.head.position.copy(p); F.head.scale.setScalar(r); F.halo.position.copy(p); F.halo.scale.setScalar(0.013 + 0.0012 * Math.sin(now / 260)); F.rings.forEach(fitRing); if (F.s !== was || F.play) dirty = true; if (F.s !== was) $("#fslide").value = F.s; if (fly) return;
  const g = 1 - Math.exp(-dt * 5), move = p.sub(ctl.target).multiplyScalar(g); if (move.lengthSq() > 1e-12) { ctl.target.add(move); cam.position.add(move); dirty = true; }
  if (!F.free) { const v = cam.position.clone().sub(ctl.target), d = v.length(), w = folDir(), far = folFar(), h = 1 - Math.exp(-dt * 1.7); if (v.normalize().distanceToSquared(w) > 1e-5 || Math.abs(d - far) > 1e-4) { v.lerp(w, h).normalize(); cam.position.copy(ctl.target).addScaledVector(v, d + (far - d) * h); dirty = true; } }
}
async function endFollow(show = true) { const i = fol.i; scene.remove(fol.o); fol.tube.geometry.dispose(); fol = null; setGlass(false); document.body.classList.remove("mode"); $("#fol").hidden = true; dirty = true; if (show) { await withBranches(items[i]); select(i); } }
ctl.addEventListener("start", () => { if (fol) fol.free = true; });
const folStep = (n) => { const F = fol; n = Math.max(0, Math.min(F.ev.length - 1, n)); F.play = false; F.free = false; F.goal = n; folAt(n); };
$("#fprev").onclick = () => folStep(fol.e - 1); $("#fnext").onclick = () => folStep(fol.e + 1); $("#fx").onclick = () => endFollow();
$("#fplay").onclick = () => { const F = fol; F.play = !F.play; F.goal = null; F.free = false; F.at = performance.now(); if (F.play && F.e === F.ev.length - 1) { F.s = 0; folAt(0); F.play = true; } folBar(); };
$("#fslide").oninput = (e) => { const F = fol; F.s = +e.target.value; F.goal = null; F.play = false; let n = 0; F.ev.forEach((x, j) => { if (x.s <= F.s + 0.5) n = j; }); if (n !== F.e) folAt(n); else folBar(); dirty = true; };
$("#fbone").onclick = async () => { const { i, e, ev } = fol; await endFollow(false); openVia(ev[e].m, i); };
// the list to choose from: the useful ones first, then all of them as they branch
const FIRST = { nerves: ["Inferior alveolar nerve", "Lingual nerve", "Mandibular nerve", "Maxillary nerve", "Infraorbital nerve", "Posterior superior alveolar nerve", "Greater palatine nerve", "Nasopalatine (long sphenopalatine) nerve", "Buccal nerve", "Chorda tympani", "Facial nerve (VII)", "Hypoglossal nerve (XII)"], arteries: ["Maxillary artery", "Inferior alveolar artery", "Middle meningeal artery", "Facial artery", "Lingual artery", "Sphenopalatine artery", "Superficial temporal artery", "Internal carotid artery"], veins: ["Facial vein", "Retromandibular vein", "Maxillary veins", "Superior sagittal sinus", "Cavernous sinus"] };
let tripK = "nerves";
function trips() {
  document.querySelectorAll("[data-trip]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.trip === tripK)); const find = (n) => items.findIndex((x) => x.k === tripK && x.n === n && x.s !== "L"), row = (i, deep) => { const b = el("button", { className: deep ? "chap sub" : "chap" }, el("bdi", { textContent: items[i].n })); b.onclick = () => follow(i); return el("li", {}, b); }, seen = new Set(), all = [], part = (t) => el("li", { className: "part" }, el("bdi", { textContent: t }));
  const down2 = (i, d) => { const it = items[i]; if (seen.has(it.n)) return; seen.add(it.n); if (canFollow(it)) all.push(row(i, d > 0)); items.forEach((x, j) => { if (x.k === tripK && live(x) && x.s !== "L" && x.g === it.n) down2(j, d + 1); }); }; items.forEach((x, i) => { if (x.k === tripK && live(x) && x.s !== "L" && !items.some((y) => y.k === tripK && live(y) && y.n === x.g)) down2(i, 0); });
  $("#triplist").replaceChildren(part("Start with"), ...FIRST[tripK].map(find).filter((i) => i >= 0).map((i) => row(i)), part("All"), ...all);
}
document.querySelectorAll("[data-trip]").forEach((b) => { b.onclick = () => { tripK = b.dataset.trip; trips(); $("#trips .body").scrollTop = 0; }; });
const endModes = async () => { if (jaw) await endJaw(false); if (fol) await endFollow(false); };
const tile = (label, name, art, fn) => { const b = el("button"); b.append(pic(art), el("span", { textContent: label })); b.dataset.act = art; b.setAttribute("aria-label", name); b.onclick = fn; openBtn.after(b); };
tile("Follow", "Follow a nerve or a vessel along its course", "follow", () => { trips(); sheet("trips"); }); tile("Jaw", "Jaw movement and its muscles", "jaw", () => startJaw());

/* ---------- draw on the view, for teaching and filming ---------- */
const pad = $("#pad"), pg = pad.getContext("2d"), INKS = [["Red", "#ff3b30"], ["Yellow", "#ffd60a"], ["Blue", "#2f6bff"], ["Green", "#1fc46b"], ["White", "#ffffff"]], WIDE = [3, 6, 11];
let ink = false, strokes = [], past = [], pen = null, tool = "pen", colour = INKS[0][1], thick = 1, stylus = false, inkFrame = 0;
// points are kept from the middle of the screen in units of its height, so they stay on the model when the screen turns
const toPad = (e) => { const h = innerHeight; return [(e.clientX - innerWidth / 2) / h, (e.clientY - h / 2) / h]; }, scr = (p) => [p[0] * innerHeight + innerWidth / 2, p[1] * innerHeight + innerHeight / 2];
function paintInk() { inkFrame = 0; const r = Math.min(devicePixelRatio, 2), W = Math.round(innerWidth * r), H = Math.round(innerHeight * r); if (pad.width !== W || pad.height !== H) { pad.width = W; pad.height = H; } pg.setTransform(r, 0, 0, r, 0, 0); pg.clearRect(0, 0, innerWidth, innerHeight); pg.lineCap = pg.lineJoin = "round";
  strokes.forEach((s) => { const P = s.p.map(scr), a = P[0], z = P.at(-1); pg.globalAlpha = s.tool === "marker" ? 0.42 : 1; pg.strokeStyle = pg.fillStyle = s.c; pg.lineWidth = s.w * (s.tool === "marker" ? 4 : 1); pg.beginPath();
    if (P.length === 1) { pg.arc(a[0], a[1], pg.lineWidth / 2, 0, 7); pg.fill(); return; }
    pg.moveTo(...a);
    if (s.tool === "arrow") { const d = Math.hypot(z[0] - a[0], z[1] - a[1]) || 1, u = [(z[0] - a[0]) / d, (z[1] - a[1]) / d], k = Math.min(d * 0.6, 12 + s.w * 2.4); pg.lineTo(z[0] - u[0] * k * 0.7, z[1] - u[1] * k * 0.7); pg.stroke(); pg.beginPath(); pg.moveTo(...z); pg.lineTo(z[0] - u[0] * k - u[1] * k * 0.55, z[1] - u[1] * k + u[0] * k * 0.55); pg.lineTo(z[0] - u[0] * k + u[1] * k * 0.55, z[1] - u[1] * k - u[0] * k * 0.55); pg.closePath(); pg.fill(); return; }
    for (let i = 1; i < P.length - 1; i++) pg.quadraticCurveTo(...P[i], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); pg.lineTo(...z); pg.stroke(); }); pg.globalAlpha = 1; }
const inkSoon = () => { inkFrame ||= requestAnimationFrame(paintInk); };
const segDist = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(p[0] - a[0] - x * t, p[1] - a[1] - y * t); };
function rub(e) { const p = [e.clientX, e.clientY], left = strokes.filter((s) => { const P = s.p.map(scr); return !P.some((q, i) => segDist(p, q, P[i + 1] || q) < 12 + s.w * (s.tool === "marker" ? 2 : 0.5)); }); if (left.length !== strokes.length) { if (!pen.cut) { pen.cut = true; past.push(pen.was); } strokes = left; inkSoon(); inkBar(); } }
pad.onpointerdown = (e) => { e.preventDefault(); if (e.pointerType === "pen") stylus = true; else if (stylus && e.pointerType === "touch") return; if (pen) return; try { pad.setPointerCapture(e.pointerId); } catch { /* a scripted pointer */ } pen = { id: e.pointerId, was: strokes.slice() }; if (tool === "erase") return rub(e); past.push(pen.was); pen.s = { tool, c: colour, w: WIDE[thick], p: [toPad(e)] }; strokes.push(pen.s); inkSoon(); inkBar(); };
pad.onpointermove = (e) => { if (!pen || e.pointerId !== pen.id) return; if (tool === "erase") return rub(e); if (tool === "arrow") pen.s.p[1] = toPad(e); else { const l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (l.length ? l : [e]).forEach((x) => pen.s.p.push(toPad(x))); } inkSoon(); };
pad.onpointerup = pad.onpointercancel = (e) => { if (pen && e.pointerId === pen.id) pen = null; };
function inkBar() { document.querySelectorAll("[data-tool]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tool === tool)); [...$("#inks").children].forEach((b, i) => b.setAttribute("aria-pressed", INKS[i][1] === colour)); $("#thick i").style.cssText = `width:${WIDE[thick] + 4}px;height:${WIDE[thick] + 4}px`; $("#inkundo").disabled = !past.length; $("#inkclear").disabled = !strokes.length; }
function setInk(on) { ink = on; strokes = []; past = []; pen = null; if (on) { sheet(null); mayPush(); } document.body.classList.toggle("ink", on); pad.hidden = $("#inkbar").hidden = !on; paintInk(); inkBar(); dirty = true; }
INKS.forEach(([n, c]) => { const b = el("button", {}, el("i")); b.firstChild.style.background = c; b.setAttribute("aria-label", n); b.onclick = () => { colour = c; if (tool === "erase") tool = "pen"; inkBar(); }; $("#inks").append(b); });
document.querySelectorAll("[data-tool]").forEach((b) => { b.onclick = () => { tool = b.dataset.tool; inkBar(); }; });
$("#draw").onclick = () => setInk(true); $("#inkx").onclick = () => setInk(false); $("#thick").onclick = () => { thick = (thick + 1) % WIDE.length; inkBar(); };
const inkUndo = () => { if (past.length) { strokes = past.pop(); inkSoon(); inkBar(); } }; $("#inkundo").onclick = inkUndo;
$("#inkclear").onclick = () => { past.push(strokes); strokes = []; inkSoon(); inkBar(); };
addEventListener("resize", () => { if (ink) inkSoon(); });
addEventListener("keydown", (e) => { if (!ink) return; if (e.key === "Escape") setInk(false); else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); inkUndo(); } });

/* ---------- the fine parts of the model: they come once the skull is in the hand, one layer after the other, and only where the device can hold them ---------- */
let fining = false; const refused = new Set(), quiet = () => !dirty && !fingers && !fly && !jaw && !fol && !intro && performance.now() - moved > 250;
async function finer(k = null) {
  if (fining || (!k && (!fineOK() || !quiet()))) return; k ??= Object.keys(L).find((x) => meta.layers[x].n0 && !L[x].sets[1] && !refused.has(x) && layerState(x) !== HIDE); if (!k) return; fining = true;
  try { const g = await fetchGeo(k, true); while (!quiet()) await new Promise((r) => setTimeout(r, 120)); put(k, g); if (JAWK.includes(k)) carried = null;
    if (k === "bones" || k === "organs" || k === "senses") { for (const x in patchCache) { patchCache[x].dispose(); delete patchCache[x]; } shown.forEach((s) => { if (s.o.children.length) { s.o.children.forEach((x) => { if (x.userData.tube) x.geometry.dispose(); }); s.o.clear(); s.rings.length = 0; } }); dress(); }
    if (sel >= 0) pickOut(items[sel], 0); softly = dirty = true; } catch { refused.add(k); } fining = false;
}

/* ---------- entry screen: one half of the head is bare bone, the other fills in from the top with muscles, vessels and nerves ---------- */
const OVER = ["muscles", "senses", "arteries", "veins", "nerves"], sweep = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.8), calm = matchMedia("(prefers-reduced-motion: reduce)"); let intro = 1, sweepAt = 0, turn = 0, touched = 0; renderer.localClippingEnabled = true;
const bare = (it) => it.k === "teeth" || (it.k === "bones" && !it.z && (/Bones of cranium|Hyoid|skull|ertebra|Atlas|Axis/i.test(it.g + it.n) || it.n === "Mandible")), dressed = (it) => OVER.includes(it.k) && !it.z && it.s === "R" && !/^(Platysma|Trapezius|Deltoid|Pectoral)/i.test(it.n) && !/Subclavian|Brachio|Aort/i.test(it.n);
const clipOver = (on) => OVER.forEach((k) => { if (L[k]) Object.assign(matOf(k), { clippingPlanes: on ? [sweep] : null, clipShadows: on }); }); // what is not there yet throws no shadow
async function home() {
  P?.setScope(false); if (ink) setInk(false); await endModes(); if (quiz) await endQuiz(); sheet(null); closeMarks(); select(-1); setCut(null); setColors(false); lmAll = false; chapter = null; $("#chip").hidden = true; intro = 1; sweepAt = 0; turn = 0; touched = 0; sweep.constant = -1.8; document.body.classList.add("home"); $("#home").classList.remove("out"); $("#home").hidden = false;
  const r = db.get("last", "") || db.get("recent", [])[0], b = $("#resume"); b.hidden = !r; if (r) { b.textContent = "Continue with " + keyName(r); b.onclick = () => enter(() => openKey(r)); }
  await apply((it) => (bare(it) ? VIS : HIDE)); look(new THREE.Box3(new THREE.Vector3(-0.075, 1.475, -0.05), new THREE.Vector3(0.075, 1.72, 0.12)), [-0.4, 0.04, 1], wide() ? 0.98 : 1.02); $("#home").classList.add("ready"); $("#entert").textContent = "Explore the model"; if (!pics.done) { pics.done = 1; showPics(); } ["#enter", "#hbook", "#hquiz", "#htrip", "#hjaw", "#htell"].forEach((q) => { const b = $(q); if (b) b.disabled = false; });
  if (navigator.connection && navigator.connection.saveData) return; const plain = calm.matches || tier() > 1; try { for (const k of OVER) { if (!L[k]) await load(k); if (!intro) return; } } catch { return; } if (!plain) clipOver(true); await apply((it) => (bare(it) || dressed(it) ? VIS : HIDE), true); if (intro && !plain) sweepAt = performance.now() + 250;
}
async function enter(then) { if (!intro || !$("#home").classList.contains("ready")) return; intro = 0; clipOver(false); document.body.classList.remove("home"); const h = $("#home"); h.classList.add("out"); setTimeout(() => { if (!intro) h.hidden = true; }, 360); await (then ? then() : reset()); if (!then && !db.get("tips", 0)) sheet("tips"); undo = []; sync(); }
function introFrame(now) { // a slow turn from side to side; it rests while a finger holds the model, and on a weak device it stands still
  if (sweepAt) { const t = Math.min(1, Math.max(0, (now - sweepAt) / 2600)); sweep.constant = -(1.75 - 0.4 * (t * t * (3 - 2 * t))); if (t === 1) sweepAt = 0; dirty = true; }
  if (fly || calm.matches || fingers) { if (fingers) touched = now; return; } if (now - touched < 2500 || tier() > 2) return; const a = Math.sin((turn += 0.0042 * beat)) * 0.6 - 0.36, d = cam.position.clone().sub(ctl.target), r = Math.hypot(d.x, d.z), c = Math.atan2(d.x, d.z), b = c + (a - c) * (1 - 0.97 ** beat); cam.position.set(ctl.target.x + Math.sin(b) * r, cam.position.y, ctl.target.z + Math.cos(b) * r); dirty = true;
}
$("#homebtn").onclick = home; $("#htrip").onclick = () => enter(async () => { await reset(); trips(); sheet("trips"); }); $("#hjaw").onclick = () => enter(() => startJaw()); $("#enter").onclick = () => enter(); $("#hbook").onclick = () => enter(async () => { await reset(); sheet("book"); }); $("#hquiz").onclick = () => enter(async () => { await reset(); quizMenu(); sheet("quiz"); });

/* ---------- loop ---------- */
function size() { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setPixelRatio(ratio(w, h)); thread.value = Math.max(2, renderer.getPixelRatio() * 1.5); renderer.setSize(w, h, false); cam.aspect = w / h; cam.setViewOffset(w, h, offX, off, w, h); cam.updateProjectionMatrix(); dirty = true; }
new ResizeObserver(() => { size(); if (L.bones) { dirty = false; paintScene(); } }).observe(canvas); // drawn at once, because a new size empties the picture
// Keep the model centred in the part of the screen that no panel covers
let off = 0, offX = 0;
const beside = matchMedia("(min-width: 900px) and (min-height: 560px), (min-width: 640px) and (max-height: 559px)"), wide = () => beside.matches, openPanel = () => [...document.querySelectorAll(".panel")].find((e) => e.offsetHeight);
// measured only when a panel has changed: asking the page for sizes in every picture is slow
let room2 = null; { const seen = new ResizeObserver(() => { room2 = null; }); document.querySelectorAll(".panel, #hpane, canvas").forEach((e) => seen.observe(e)); }
const free = () => (room2 && room2.intro === intro ? room2 : (room2 = { intro, y: covered(), x: coveredX(), w: canvas.clientWidth, h: canvas.clientHeight }));
function covered() { if (intro) return wide() ? 0 : $("#hpane").offsetHeight - 30; const p = openPanel(); return wide() ? 110 : p ? canvas.clientHeight - p.offsetTop : 150; }
function coveredX() { if (!wide()) return 0; if (intro) return $("#hpane").getBoundingClientRect().right * 0.96; const p = openPanel(); return p ? p.offsetLeft + p.offsetWidth : canvas.clientHeight >= 560 ? 96 : 0; }
let beat = 1; // how many sixtieths of a second the last picture took: movements last as long on a slow device as on a quick one
function shift() { const m = free(), w = m.w, h = m.h, y = m.y / 2, x = -m.x / 2; if (Math.abs(y - off) < 0.5 && Math.abs(x - offX) < 0.5) return; const ease2 = 1 - 0.75 ** beat; off += (y - off) * ease2; offX += (x - offX) * ease2; cam.setViewOffset(w, h, offX, off, w, h); dirty = true; }
function placeTag() { if (mark < 0) return; const s = shown.find((q) => q.i === mark && q.s === markSide); if (!s) return; const near = (a, b) => (cam.position.distanceTo(b) < cam.position.distanceTo(a) ? b : a), one = MARKS[mark].p.length === 1, p = (one ? s.pts.reduce(near) : s.pts[s.pts.length >> 1]).clone(); p.project(cam); if (!one) p.y = Math.min(0.72, Math.max(...s.o.children.flatMap((x) => { const a = x.geometry.attributes.position, r = []; for (let k = 0; k < a.count; k += 21) r.push(new THREE.Vector3().fromBufferAttribute(a, k).project(cam).y); return r; }))); const w = canvas.clientWidth, h = canvas.clientHeight, t = $("#tag"), tw = t.offsetWidth; t.style.transform = `translate(${Math.min(w - tw - 8, Math.max(8, ((p.x + 1) / 2) * w - tw / 2))}px, ${((1 - p.y) / 2) * h - 58}px)`; }
function frame() {
  requestAnimationFrame(frame); if (speed.resize && !dirty && studio.count() >= studio.TOTAL) { speed.resize = false; size(); softly = true; } /* never under a moving finger */ const clock = performance.now(); beat = Math.min(9, Math.max(0.25, (clock - lastBeat) / 16.7)); lastBeat = clock; ctl.dampingFactor = 1 - 0.88 ** beat; if (!dirty) speed.run = false;
  if (ink) { if (dirty) { dirty = false; if (shown.length) { scaleMarks(); placeTag(); } paintScene(); } else rest(); return; } if (intro) introFrame(performance.now()); if (jaw) jawFrame(performance.now()); if (fol) folFrame(performance.now()); shift(); // while drawing, the view stands still
  if (fly) { fly.t = Math.min(1, fly.t + Math.min(3, beat) / 28); const e = 1 - (1 - fly.t) ** 3; ctl.target.lerpVectors(fly.t0, fly.t1, e); const a = fly.p0.clone().sub(fly.t0), b = fly.p1.clone().sub(fly.t1), v = a.clone().normalize().lerp(b.clone().normalize(), e); if (v.lengthSq() < 1e-4) v.set(0, 0, 1); cam.position.copy(ctl.target).addScaledVector(v.normalize(), a.length() + (b.length() - a.length()) * e); if (fly.t === 1) fly = null; dirty = true; }
  ctl.update(); if (dirty) { P?.moving(); named = false; } else if (!named && performance.now() - moved > 180) { named = true; P?.resting(); } if (dirty) { if (settling) { settling = false; softly = true; } else { stale = true; moved = performance.now(); } } else if (stale && performance.now() - moved > 130) { settle(); seeVias(); } if (dirty) { dirty = false; document.body.classList.toggle("has-marks", !!(bone || lmAll)); if (shown.length) { scaleMarks(); placeTag(); } if (vias.length) placeVias(); const same = softly && !jaw && !fol && !intro && (cam.updateMatrixWorld(), moveAt.equals(cam.matrixWorld)); softly = false; if (!same || !studio.again()) paintScene(); } else if (performance.now() - moved > 110) { rest(); if (performance.now() - moved > 900) { finer(); if (!intro && idleJobs.length && performance.now() - warmAt > 350) { warmAt = performance.now(); idleWarm(); } } }
}
let lastBeat = performance.now(), named = true; // named: are the names on the model where they belong
P = plus({ $, el, db, toast, sheet, norm, factsOf, live, L, VIS, GHOST, HIDE, renderer, scene, cam, ctl, canvas, studio, items: () => items, st: () => st, apply, select, goTo, closeMarks, setCut, level: (v) => { level(v); placeCap(); }, cut: () => cut, covered, coveredX, still: () => { fly = null; }, dirty: () => (dirty = true), away: () => !!(intro || quiz || jaw || fol || ink) });
// a tap needs its own shaders too: made ready while the start screen is up, one after the other; the ones for a cut and for faded parts follow when nothing moves
const tapJobs = [() => warm(M.sel, "sel", true), () => warm(M.xray, "xray", true)];
idleJobs.push(() => warm(M.ghost, "ghost", true), () => warm(veil, "veil", true), () => warm(M.sel, "sel", false, true));
const tapWarm = () => { const j = tapJobs.shift(); if (j) j().finally(() => setTimeout(tapWarm, 60)); };
function ground(w) { // what is behind the model: a white studio, or the dark one
  if (w) db.set("bg", w); const bright = (w || db.get("bg", "dark")) === "bright"; document.body.classList.toggle("bright", bright); edge.value = bright ? 1 : 0; dirty = true; document.querySelectorAll("[data-bg]").forEach((b) => b.setAttribute("aria-pressed", (b.dataset.bg === "bright") === bright)); }
document.querySelectorAll("[data-bg]").forEach((b) => (b.onclick = () => ground(b.dataset.bg))); ground();
function moveWant(w) { if (w) { speed.want = w; speed.n = speed.good = 0; keepSpeed(); speed.resize = true; lean(); dirty = true; } document.querySelectorAll("[data-move]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.move === speed.want)); }
document.querySelectorAll("[data-move]").forEach((b) => { b.onclick = () => moveWant(b.dataset.move); }); moveWant();
(async () => {
  try {
    const passes = Promise.all([studio.warmAll(), bin("env").then(readEnv)]); START.forEach(warmLayer); meta = JSON.parse(HN.text(await bin("meta"))); items = meta.items; st = new Uint8Array(items.length).fill(HIDE); items.forEach((it, i) => { (of[it.k] ??= []).push(i); }); for (const k in of) of[k].reduce((o, i) => { const it = items[i]; it.all = it.c; it.c = it.m ?? it.c; it.i = o; return o + it.c; }, 0); // the light triangles first (put)
    lean(); size(); cam.position.set(-0.5, 1.6, 1.1); ctl.target.copy(HEAD.getCenter(new THREE.Vector3()));
    await Promise.all([passes, ...START.map(load)]); HN.ready(); lastBeat = performance.now(); frame(); setTimeout(tapWarm, 200); visits(tier);
    if (location.hash.length > 1) { $("#home").classList.add("ready"); intro = 0; document.body.classList.remove("home"); $("#home").hidden = true; pics.done = 1; showPics(); await reset(); await openHash(); $("#home").classList.remove("ready"); undo = []; sync(); } else await home();
  } catch (e) { HN.fail(e); }
})();
window.__atlas = { refs: () => refs, setRefs, setReal, drawn, live, more: MORE, src: SRC, extra: XC, openX: (i) => open(XC[i]), search: (q) => { $("#q").value = q; search(); return [...document.querySelectorAll("#results .row bdi")].map((b) => b.textContent); }, studio, renderer, speed, tier, wearAll, paint: paintScene, upgrade: (k) => finer(k), redraw: () => (dirty = true), openSkull, follow, courseOf, getCourses, startJaw, endJaw, setJaw, jawReady, jaw: () => jaw, fol: () => fol, folAt, folStep, jawAt, canFollow, find: (k, n) => items.findIndex((x) => x.k === k && x.n === n && x.s !== "L"), cap: () => cap, thumb: (n, q = 0.86, type = "image/webp") => { const r = renderer.getPixelRatio(); renderer.setPixelRatio(1); renderer.setSize(n, n, false); cam.aspect = 1; cam.clearViewOffset(); cam.updateProjectionMatrix(); paintScene(); while (studio.count() < studio.TOTAL) rest(true); const u = canvas.toDataURL(type, q); renderer.setPixelRatio(r); size(); return u; }, home, enter, intro: () => intro, vias: () => vias, openVia, viaOf, openPage, pageHas, pv: () => pv, lastPage: LASTPAGE, settle, dots: () => dotSet, strokes: () => strokes,  quiz: () => quiz, startQuiz, setQuiz: (t, w) => { qTopic = t; qWay = w; }, pool, stepMark, openKey, quizTap, nextQ,  pickMark, cam, hidden: HIDE, withBranches, family, scene,  lookBox: (b, d, p) => look(new THREE.Box3(V3(b[0]), V3(b[1])), d, p), sees: (p) => { const v = p.clone().project(cam), r = canvas.getBoundingClientRect(), [w, q] = hit(((v.x + 1) / 2) * r.width + r.left, ((1 - v.y) / 2) * r.height + r.top, VIS); return w < 0 || q > cam.position.distanceTo(p) - 0.004; }, marks: MARKS, openBone, openMark, selectMark, lookMark, shown: () => shown, items: () => items, st: () => st, select, open: (i) => open(CH[i]), foramen: (i) => foramen(FORAMINA[i]), chapters: CH, foramina: FORAMINA, isMain, pageOf, pick, layers: () => Object.keys(L), show: async (fn, b, dir, pad) => { await apply(fn); look(new THREE.Box3(new THREE.Vector3(...b[0]), new THREE.Vector3(...b[1])), dir, pad); }, still: () => !fly, eye: () => cam.position.toArray(), verts: (it) => { const l = L[it.k], o = []; if (l) for (let q = it.i; q < it.i + it.c; q++) { const v = l.idx[q] * 3; o.push(l.pos[v], l.pos[v + 1], l.pos[v + 2]); } return o; }, down: (x, z, dir) => { const o = [x, dir > 0 ? 1.3 : 1.9, z]; let best = null; items.forEach((it, i) => { if (st[i] !== VIS) return; const l = L[it.k]; for (let q = it.i; q < it.i + it.c; q += 3) { const t = [0, 1, 2].map((e) => new THREE.Vector3().fromArray(l.pos, l.idx[q + e] * 3)), h = new THREE.Ray(new THREE.Vector3(...o), new THREE.Vector3(0, dir, 0)).intersectTriangle(...t, false, new THREE.Vector3()); if (h && (!best || dir * h.y < dir * best.y)) best = h; } }); return best && best.toArray(); }, snap: () => { paintScene(); return canvas; }, at: (x, y) => { const [i, d] = hit(x, y, VIS); return i < 0 ? null : [items[i].n, ...ray.ray.origin.clone().addScaledVector(ray.ray.direction, d).toArray().map((v) => +v.toFixed(4))]; } };
