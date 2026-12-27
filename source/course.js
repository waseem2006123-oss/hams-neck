// The middle line of a vessel or a nerve, taken from its own surface. All lengths in metres.
import * as THREE from "three";

// One structure as a net of joined points. Loose pieces are tied to the nearest piece, at a cost, so a course can run through all of them.
export function net(l, it) {
  const id = new Map(), P = [], N = [], add = (v) => { const x = l.pos[v * 3], y = l.pos[v * 3 + 1], z = l.pos[v * 3 + 2], k = `${Math.round(x * 2e4)},${Math.round(y * 2e4)},${Math.round(z * 2e4)}`; let i = id.get(k); if (i === undefined) { i = P.length; id.set(k, i); P.push([x, y, z]); N.push(new Map()); } return i; };
  const tie = (a, b, w) => { if (a === b) return; const d = dist(P[a], P[b]) * w; N[a].set(b, d); N[b].set(a, d); };
  for (let q = it.i; q < it.i + it.c; q += 3) { const a = add(l.idx[q]), b = add(l.idx[q + 1]), c = add(l.idx[q + 2]); tie(a, b, 1); tie(b, c, 1); tie(a, c, 1); }
  const of = new Int32Array(P.length).fill(-1), parts = []; P.forEach((_, i) => { if (of[i] >= 0) return; const l2 = [i]; of[i] = parts.length; for (let n = 0; n < l2.length; n++) N[l2[n]].forEach((_, b) => { if (of[b] < 0) { of[b] = parts.length; l2.push(b); } }); parts.push(l2); });
  if (parts.length > 1) { // the biggest piece first, then always the nearest one left
    parts.sort((a, b) => b.length - a.length); const most = Math.max(8, Math.min(260, Math.round(2600 / parts.length))), thin = (a) => { const s = Math.ceil(a.length / most); return a.filter((_, i) => i % s === 0); }, left = parts.slice(1).map((a) => ({ a: thin(a), m: Infinity })); let last = thin(parts[0]);
    while (left.length) { let w = 0; left.forEach((x, i) => { x.a.forEach((p) => last.forEach((q) => { const d = dist(P[p], P[q]); if (d < x.m) { x.m = d; x.w = [p, q]; } })); if (x.m < left[w].m) w = i; }); const x = left.splice(w, 1)[0]; tie(x.w[0], x.w[1], 1.4); last = x.a; }
  }
  return { P, N };
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export function nearest(n, p) { let m = Infinity, w = 0; n.P.forEach((q, i) => { const d = dist(p, q); if (d < m) { m = d; w = i; } }); return [w, m]; }
// where two structures meet: a point of each
export function meet(a, b) { let m = Infinity, w = [0, 0]; const sa = Math.ceil(a.P.length / 900), sb = Math.ceil(b.P.length / 900); for (let i = 0; i < a.P.length; i += sa) for (let j = 0; j < b.P.length; j += sb) { const d = dist(a.P[i], b.P[j]); if (d < m) { m = d; w = [i, j]; } } const q = nearest(a, b.P[w[1]]), r = nearest(b, a.P[q[0]]); return [q[0], r[0], r[1]]; }

function walk(n, from) { // the shortest way over the surface to every point
  const D = new Float64Array(n.P.length).fill(Infinity), back = new Int32Array(n.P.length).fill(-1), H = [[0, from]]; D[from] = 0;
  const up = (x) => { let i = H.push(x) - 1; while (i) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } }, pop = () => { const t = H[0], e = H.pop(); if (H.length) { H[0] = e; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[i][0] <= H[c][0]) break; [H[c], H[i]] = [H[i], H[c]]; i = c; } } return t; };
  while (H.length) { const [d, a] = pop(); if (d > D[a]) continue; n.N[a].forEach((w, b) => { if (d + w < D[b]) { D[b] = d + w; back[b] = a; up([D[b], b]); } }); }
  return { D, back };
}
export const farthest = (n, from) => { const { D } = walk(n, from); let w = from; D.forEach((d, i) => { if (d < Infinity && d > D[w]) w = i; }); return w; };

// the middle line from one point to another: at each step, the middle of the ring of surface around it
export function middle(n, from, to) {
  const { D, back } = walk(n, from), way = []; for (let v = to; v >= 0; v = back[v]) way.push(v); way.reverse();
  return way.map((v) => { let h = 0.0011; n.N[v].forEach((d) => { if (d < 0.02) h = Math.max(h, d * 0.62); }); const ring = [v], seen = new Set(ring); for (let i = 0; i < ring.length && ring.length < 400; i++) n.N[ring[i]].forEach((_, b) => { if (!seen.has(b) && Math.abs(D[b] - D[v]) < h && dist(n.P[b], n.P[v]) < 0.012) { seen.add(b); ring.push(b); } });
    const c = [0, 1, 2].map((e) => ring.reduce((s, i) => s + n.P[i][e], 0) / ring.length); return { p: c, r: ring.length > 2 ? ring.reduce((s, i) => s + dist(c, n.P[i]), 0) / ring.length : 0 }; });
}
// evenly spaced points, with the small jumps between the rings smoothed away
export function even(list, step = 0.0008) {
  let l = list.filter((x, i) => !i || dist(x.p, list[i - 1].p) > 1e-5); if (l.length < 2) return null;
  const spread = (a) => { const o = [a[0]]; let at = 0; for (let i = 1; i < a.length; i++) { const d = dist(a[i - 1].p, a[i].p); let t = step - at; while (t <= d) { const f = t / d; o.push({ p: [0, 1, 2].map((e) => a[i - 1].p[e] + (a[i].p[e] - a[i - 1].p[e]) * f), r: a[i - 1].r + (a[i].r - a[i - 1].r) * f, i: a[i].i }); t += step; } at = d - (t - step); } return o; };
  const soft = (a, w) => a.map((x, i) => { const k = Math.min(w, i, a.length - 1 - i); let n = 0, r = 0; const p = [0, 0, 0]; for (let j = i - k; j <= i + k; j++) { const g = k + 1 - Math.abs(j - i); n += g; r += a[j].r * g; for (let e = 0; e < 3; e++) p[e] += a[j].p[e] * g; } return { ...x, p: p.map((v) => v / n), r: r / n }; });
  l = soft(soft(spread(l), 5), 3); return soft(spread(l), 2);
}
// a sleeve around the line, drawn from its start up to where the light has come
export function sleeve(line, material) {
  const S = 8, n = line.length, V = new Float32Array(n * S * 3), W = new Float32Array(n * S * 3), I = [], t = new THREE.Vector3(), u = new THREE.Vector3(0.31, 0.83, 0.47), v = new THREE.Vector3();
  line.forEach((x, i) => { const a = line[Math.max(0, i - 1)].p, b = line[Math.min(n - 1, i + 1)].p; t.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); u.addScaledVector(t, -u.dot(t)).normalize(); v.crossVectors(t, u); const r = Math.min(0.0045, Math.max(0.0004, x.r) * 1.1 + 0.00018);
    for (let j = 0; j < S; j++) { const g = (j / S) * Math.PI * 2, c = Math.cos(g), s = Math.sin(g), q = (i * S + j) * 3; for (let e = 0; e < 3; e++) { const d = u.getComponent(e) * c + v.getComponent(e) * s; W[q + e] = d; V[q + e] = x.p[e] + d * r; } if (i < n - 1) { const k = i * S + j, m = i * S + ((j + 1) % S); I.push(k, m, k + S, m, m + S, k + S); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(V, 3)); g.setAttribute("normal", new THREE.BufferAttribute(W, 3)); g.setIndex(I); const m = new THREE.Mesh(g, material); m.frustumCulled = false; m.userData.seg = S * 6; return m;
}
