// What is carved and raised on the inside of the skull, in millimetres (right side, x < 0; the left is its mirror)
export const MAGNUM = [[1561.5, 44.5], [1555.9, 6.3]]; // basion and opisthion: height, depth
const st = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, hyp = Math.hypot, un = (d) => { const l = hyp(...d) || 1; return d.map((v) => v / l); };
const smax = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.max(a, b) + (h * h * k) / 4; }, smin = (a, b, k) => -smax(-a, -b, k);
// how much to smooth: 0 = keep every edge, 1 = medium, 2 = the wide smooth vault
const FINE = [[[-8, 1602, 78], 13, 0.35], [[0, 1601, 108], 13, 0.4], [[-18, 1592, 84], 12, 0.5], [[-24, 1605, 86], 14, 0.45], [[-24, 1583, 48], 13, 0.8], [[-36, 1592, 40], 12, 0.9], [[-48, 1596, 34], 10, 1], [[-26, 1570, 42], 11, 0.7], [[-17, 1560, 38], 10, 1], [[-14, 1557, 20], 12, 1.1], [[-34, 1606, 90], 12, 0.6]];
export function sigma(x, y, z) { let s = 1.8; for (const [c, r, v] of FINE) { const d = hyp(x - c[0], y - c[1], z - c[2]); if (d < r * 1.9) s = Math.min(s, v + (1.8 - v) * st(r * 0.7, r * 1.9, d)); } const b = st(-17, -11, x) * st(42, 47, z) * (1 - st(70, 74, z)); return s + Math.max(0, 1.7 - s) * b; }

// ---------- grooves [half width, depth, lip] ----------
const TRANSVERSE = [[-0.5, 1581, -23], [-6, 1579.8, -23.4], [-14, 1580, -24], [-22, 1581.8, -23.6], [-30, 1584, -22.4], [-37, 1587.4, -19.6], [-43, 1591.4, -15], [-48.5, 1594.6, -9], [-53, 1595.4, -1.5], [-54.8, 1592.4, 4.5], [-54, 1586, 8.8], [-51.8, 1580, 12.6], [-49, 1574.4, 17], [-45.6, 1569.6, 21.6], [-41.4, 1566, 26.4], [-37, 1564.4, 31], [-32.5, 1564.6, 36]];
export const GROOVES = [
  [TRANSVERSE, [4.6, 2.1, 0.35], "venous"],
  [[[0, 1580.5, -23], [0, 1590, -29], [0, 1603, -35.5], [0, 1618, -40], [0, 1634, -42], [0, 1652, -41], [0, 1668, -34], [0, 1682, -20], [0, 1692, -2], [0, 1698, 18], [0, 1700, 40], [0, 1698, 62], [0, 1693, 82], [0, 1684, 102], [0, 1672, 118], [0, 1658, 127.5], [0, 1647, 131.5]], [5, 1.4, 0.12], "", [1, 0.45]],
  [[[-54, 1597, 25], [-48.5, 1595.6, 31], [-42, 1594, 35], [-36, 1592, 38.6], [-30.5, 1589.6, 43.4], [-25.5, 1587.8, 47.2], [-21.5, 1586.2, 50.6]], [1.35, 0.8, 0]],
  [[[-13.6, 1583, 57], [-15.6, 1579.6, 53], [-18, 1575.4, 49.4], [-20.8, 1571, 46.4], [-24, 1567, 44]], [1.7, 0.9, 0]],
  [[[-12.4, 1581, 62], [-11.6, 1585, 64], [-11.2, 1589, 66.6], [-11, 1593, 70.6], [-11.4, 1596, 74.6], [-11.6, 1598.6, 76.6]], [2.7, 1, 0]],
  [[[-7.4, 1603.6, 80.2], [-4, 1604, 80], [0, 1604.1, 79.9]], [2.3, 0.8, 0]],
  [[[-37, 1584.5, 56.6], [-31, 1584, 58], [-25, 1583.6, 59], [-19, 1583, 60]], [0.9, 0.55, 0]], [[[-39.6, 1584.6, 57.8], [-35, 1583, 60.8], [-31, 1581, 62.6]], [0.8, 0.45, 0]], [[[-39.8, 1581.8, 34.8], [-38.6, 1580.4, 36.2], [-37.8, 1579.4, 37.4]], [1.05, 1, 0]]];
// the middle meningeal vessels: a stem from the foramen spinosum, then branches fanning over the side wall; [depth-wise points (height, depth)], [half width, depth] from start to end
export const STEM = [[-29.4, 61.3], [-32.5, 65], [-41, 70]];
export const TREE = [
  [[[1592, 74], [1605, 82], [1619, 85], [1637, 78], [1656, 67], [1673, 54], [1684, 44]], [1.25, 1], [0.8, 0.45]],
  [[[1637, 78], [1652, 84], [1664, 82], [1676, 77]], [0.95, 0.65], [0.75, 0.35]], [[[1619, 85], [1631, 91], [1645, 96], [1658, 97]], [0.95, 0.65], [0.75, 0.35]], [[[1652, 84], [1660, 90], [1669, 92]], [0.8, 0.45], [0.7, 0.3]],
  [[[1649, 71.5], [1657, 60], [1668, 44], [1680, 30]], [0.9, 0.6], [0.75, 0.35]], [[[1637, 78], [1643, 64], [1652, 48], [1662, 32], [1671, 16]], [0.95, 0.65], [0.75, 0.35]], [[[1657, 60], [1669, 62], [1681, 60]], [0.8, 0.45], [0.7, 0.3]], [[[1652, 48], [1645, 36], [1650, 24]], [0.75, 0.4], [0.7, 0.3]],
  [[[1592, 74], [1598, 60], [1605, 42], [1614, 22], [1626, 2], [1640, -16], [1650, -25]], [1.15, 0.85], [0.75, 0.35]],
  [[[1605, 42], [1622, 32], [1638, 20], [1654, 7], [1667, -4]], [0.95, 0.65], [0.75, 0.35]], [[[1598, 60], [1611, 57], [1624, 51], [1636, 43]], [0.85, 0.5], [0.7, 0.3]], [[[1626, 2], [1641, 1], [1655, -9]], [0.85, 0.5], [0.7, 0.3]], [[[1614, 22], [1609, 8], [1613, -6], [1621, -18]], [0.85, 0.5], [0.7, 0.3]]];
// ---------- ridges [half width, height], strength along the line ----------
export const RIDGES = [
  [[[0, 1604.5, 122.6], [0, 1612, 125.4], [0, 1622, 128.6], [0, 1632, 131], [0, 1643, 132.2]], [2.6, 3], [1, 1, 0.8, 0.45, 0]],
  [[[0, 1580, -22], [0, 1573, -16.6], [0, 1567, -10], [0, 1562, -3], [0, 1558.5, 3]], [3.4, 2.4], [1, 0.95, 0.8, 0.55, 0.15]],
  [[[0, 1583, -24], [0, 1580, -22.4]], [6, 2.4], [1, 1]]];
// ---------- openings: name, centre at the inner mouth, direction into the bone, half widths a × b, which way a runs, depth, 1 = goes right through, how far it is cleared above the mouth ----------
export const HOLES = [
  ["Foramen rotundum", [-16.6, 1592.3, 82.5], [-0.12, -0.12, 1], 1.7, 1.6, [1, 0, 0], 7, 1],
  ["Foramen ovale", [-23.2, 1582.6, 66.3], [-0.03, -1, 0.05], 3.4, 2.05, [-0.8, 0, -0.6], 13, 1, 7],
  ["Foramen spinosum", [-29.4, 1580, 61.3], [0, -1, 0], 1.3, 1.3, [1, 0, 0], 11, 1],
  ["Sphenoidal emissary foramen", [-20.2, 1586, 70], [0, -1, 0.1], 0.8, 0.8, [1, 0, 0], 5, 0, 5],
  ["Internal acoustic meatus", [-27.6, 1584, 43.4], [-1, 0.02, 0.12], 2.5, 2, [0, 0.35, 1], 7, 0],
  ["Optic canal", [-10, 1603.3, 82.4], [-0.43, 0, 0.9], 1.95, 1.9, [1, 0, 0], 10, 1],
  ["Foramen caecum", [0, 1603.8, 120.4], [0, -1, 0.1], 0.95, 0.95, [1, 0, 0], 3.5, 0],
  ["Hiatus for greater petrosal nerve", [-37, 1584.5, 56.6], [-0.7, -0.35, -0.6], 0.9, 0.8, [0, 1, 0], 2.5, 0],
  ["Hiatus for lesser petrosal nerve", [-39.6, 1584.6, 57.8], [-0.7, -0.4, -0.6], 0.8, 0.75, [0, 1, 0], 2, 0],
  ["Hypoglossal canal", [-14.6, 1563.6, 37], [-0.72, -0.42, 0.55], 1.7, 1.5, [0, 1, 0], 12, 1],
  ["Internal opening of carotid canal", [-13.6, 1580.4, 61], [-0.85, -0.2, -0.45], 2.6, 2.3, [0, 1, 0], 6, 0]];
// slits: name, points along the slit with half widths, direction, depth
export const SLITS = [
  ["Superior orbital fissure", [[-15.4, 1597.6, 81, 2], [-17.4, 1600.2, 82.4, 1.9], [-20.6, 1602.6, 84.4, 1.3], [-24.2, 1604.6, 87.2, 0.95], [-27.4, 1606, 90.6, 0.7]], [-0.25, 0.1, 1], 9],
  ["Jugular foramen", [[-24.4, 1567, 44.6, 1.7], [-27.6, 1565.6, 43, 2.4], [-31.4, 1564.6, 40, 3.3]], [0.05, -1, 0.15], 9],
  ["Foramen lacerum", [[-13.2, 1584.4, 63.4, 1.6], [-14.2, 1584, 61.4, 2.1]], [-0.05, -1, 0], 8, 5]];
// ---------- soft dents (−) and bumps (+): centre, size, height ----------
export const BUMPS = [[[-40, 1590.4, 46.6], 3.4, 1.9], [[-19, 1585, 55.4], 3, -1.5], [[-36.5, 1588, 37.4], 1.3, -0.8], [[-15.6, 1573, 44], 3, 0.8], [[0, 1594.4, 70], 4.2, -1.6]];
// solid rods: from, to, radius, blend
export const RODS = [[[-5.4, 1598.9, 62.1], [0, 1598.5, 61.9], 1.55, 2], [[-5.7, 1596.4, 62.3], [0, 1596, 62.2], 1.8, 2], [[-6, 1593.8, 62.6], [0, 1593.4, 62.6], 2.3, 2.6], [[-5.6, 1601.2, 62], [0, 1600.6, 61.6], 1.5, 2], [[-4.8, 1601, 62], [-7.6, 1603.4, 62.8], 1.45, 1.6], [[-14.8, 1604, 80.4], [-13.2, 1603.7, 73.8], 1.75, 3]];

export function sculpt(o) { const { G, N, LO, H, Z, SY, SW, sample, solid, veil } = o, half = N[0] >> 1, P = (i, j, k) => [LO[0] + i * H, LO[1] + j * H, LO[2] + k * H];
  const box = (c, r, f) => { const a = c.map((v, e) => Math.max(0, Math.ceil((v - r - LO[e]) / H))), b = c.map((v, e) => Math.min(e ? N[e] - 1 : half, Math.floor((v + r - LO[e]) / H))); for (let k = a[2]; k <= b[2]; k++) for (let j = a[1]; j <= b[1]; j++) for (let i = a[0]; i <= b[0]; i++) f(i + j * SY + k * SW, LO[0] + i * H, LO[1] + j * H, LO[2] + k * H); };
  const grad = (p) => { const e = 0.7, g = [sample(p[0] + e, p[1], p[2]) - sample(p[0] - e, p[1], p[2]), sample(p[0], p[1] + e, p[2]) - sample(p[0], p[1] - e, p[2]), sample(p[0], p[1], p[2] + e) - sample(p[0], p[1], p[2] - e)]; return un(g); };
  const land = (p) => { let q = [...p]; for (let n = 0; n < 14; n++) { const v = sample(...q); if (Math.abs(v) < 0.02) break; const g = grad(q); q = q.map((x, e) => x - g[e] * Math.max(-1.5, Math.min(1.5, v))); if (q[0] > 0) q[0] = 0; } return q; };
  const shoot = (y, z) => { let x = y < 1615 ? -33 : -1; while (x > -76 && sample(x, y, z) < 0) x -= 0.5; return land([x, y, z]); }, drop = (x, z) => { let y = 1600; while (y > 1560 && sample(x, y, z) < 0) y -= 0.5; return land([x, y, z]); };
  const line = (p, step) => { const at = (i) => p[Math.max(0, Math.min(p.length - 1, i))], out = []; for (let i = 0; i < p.length - 1; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], n = Math.max(1, Math.ceil(hyp(...b.map((v, e) => v - c[e])) / step)); for (let j = 0; j < n; j++) { const t = j / n; out.push([b.map((v, e) => 0.5 * (2 * v + (c[e] - a[e]) * t + (2 * a[e] - 5 * v + 4 * c[e] - d[e]) * t * t + (3 * v - a[e] - 3 * c[e] + d[e]) * t * t * t)), (i + t) / (p.length - 1)]); } } out.push([p.at(-1), 1]); return out; };
  const even = (l, r = 6) => l.map(([p, u], i) => { const m = [0, 0, 0]; let n = 0; for (let j = Math.max(0, i - r); j <= Math.min(l.length - 1, i + r); j++) { l[j][0].forEach((v, e) => (m[e] += v)); n++; } return [m.map((v) => v / n), u]; });
  const D = new Int16Array(G.length); // what is taken away (−) or added (+): the strongest wins, so lines never bead
  const stamp = (p, w, h, lip = 0, D1 = D) => box(p, w * (lip ? 2.3 : 1) + 0.1, (q, x, y, z) => { const d = hyp(x - p[0], y - p[1], z - p[2]) / w; let v = 0; if (d < 1) v = h * (1 - d * d) ** 1.6; else if (lip && d < 2.2) v = -Math.sign(h) * lip * Math.sin(((d - 1) / 1.2) * Math.PI) ** 2; const a = Math.round(v * Z), b = D1[q]; if (h < 0 ? (a < 0 && a < b) || (a > 0 && b >= 0 && a > b) : a > b) D1[q] = a; });
  const mild = (A) => { for (const s of [1, SY, SW]) { let p = 0; const e = G.length - s; const B = A.slice(); for (let i = s; i < e; i++) { p = B[i]; if (p || B[i - s] || B[i + s]) A[i] = (B[i - s] + 2 * p + B[i + s]) >> 2; } } };
  const flush = (D1 = D) => { mild(D1); for (let i = 0; i < G.length; i++) if (D1[i]) { G[i] += D1[i]; D1[i] = 0; } };
  // faint impressions of the brain's folds on the floors of the front and middle fossae
  const fold = (x, y, z) => Math.sin(x * 0.36 + 1.5 * Math.sin(z * 0.17 + 0.6)) * Math.sin(z * 0.3 + 1.4 * Math.sin(x * 0.21 + y * 0.09));
  for (let k = 0; k < N[2]; k++) for (let j = 0; j < N[1]; j++) for (let i = 0; i <= half; i++) { const q = i + j * SY + k * SW; if (Math.abs(G[q]) > 4 * Z) continue; const [x, y, z] = P(i, j, k); let w = 0; if (z > 88 && y > 1598 && y < 1640) w = 0.42 * st(88, 98, z) * st(-7, -14, x) * (1 - st(1620, 1640, y)); else if (z > 46 && z < 92 && x < -30 && y < 1604) w = 0.36 * st(-30, -37, x) * st(46, 60, z) * (1 - st(1588, 1604, y)); if (w) G[q] += fold(x, y, z) * w * Z; }
  for (const [c, s, h] of BUMPS) { const p = land(c); box(p, s * 3, (q, x, y, z) => { const d = (x - p[0]) ** 2 + (y - p[1]) ** 2 + (z - p[2]) ** 2; G[q] += h * Math.exp(-d / (2 * s * s)) * Z; }); }
  const seg = (p, a, b) => { const d = b.map((v, e) => v - a[e]), t = Math.max(0, Math.min(1, p.reduce((s, v, e) => s + (v - a[e]) * d[e], 0) / (d.reduce((s, v) => s + v * v, 0) || 1))); return [hyp(...p.map((v, e) => v - a[e] - d[e] * t)), t]; };
  for (const [a, b, r, k] of RODS) box(a.map((v, e) => (v + b[e]) / 2), hyp(...a.map((v, e) => v - b[e])) / 2 + r + 4, (q, x, y, z) => { const v = r - seg([x, y, z], a, b)[0]; if (v > -4) G[q] = Math.max(-9, Math.min(9, smax(G[q] / Z, v, k))) * Z; });
  for (const [p, [w, h], f] of RIDGES) for (const [c, u] of even(line(p, 0.3).map(([c, u]) => [land(c), u]))) { const v = u * (f.length - 1), i = Math.min(f.length - 2, Math.floor(v)), k = f[i] + (f[i + 1] - f[i]) * (v - i); if (k > 0) stamp(c, w * (0.6 + 0.4 * k), h * k); }
  flush();
  for (const [p, [w, d, lip], kind, ends] of GROOVES) { const l = even(line(p, 0.3).map(([c, u]) => [land(c), u]), Math.round(Math.max(12, w * 4))), n = l.length; l.forEach(([c, u], i) => { const e = ends ? ends[0] + (ends[1] - ends[0]) * u ** 3 : Math.min(1, 0.4 + Math.min(i, n - 1 - i) * 0.04); stamp(c, w, -d * e, lip * e, kind ? veil : D); }); }
  const ways = { stem: [], tree: [], grooves: GROOVES.map(([p]) => p) }; { const s = even(line([...STEM.map(([x, z]) => drop(x, z)), shoot(...TREE[0][0][0])], 0.3).map(([c, u]) => [land(c), u])); for (const [c] of s) { stamp(c, 1.35, -1.25); ways.stem.push(c); } let bend = 0; for (const [p, a, b] of TREE) { bend += 2.1; const mine = []; ways.tree.push(mine); const way = line(p.map((v) => [v[0], v[1], 0]), 0.8).map(([c, u]) => { const e = Math.min(1, u * 8, (1 - u) * 8 + 0.4) * 0.9; return shoot(c[0] + e * Math.sin(c[1] * 0.38 + bend), c[1] + e * Math.sin(c[0] * 0.33 + bend * 2)); }); for (const [c, u] of even(line(way, 0.3).map(([c, u]) => [land(c), u]))) { mine.push(c); stamp(c, 0.1 + a[0] + (b[0] - a[0]) * u, -1.3 * (a[1] + (b[1] - a[1]) * u) * Math.min(1, (1 - u) * 12 + 0.2)); } } }
  // pits of the arachnoid granulations beside the sagittal groove
  let r = 11; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 9; i++) { const z = 84 - i * 11 + rnd() * 7, x = -(7 + rnd() * 9), n = 1 + Math.floor(rnd() * 3.4); for (let j = 0; j < n; j++) stamp(land([x + (rnd() - 0.5) * 3.4, 1697, z + (rnd() - 0.5) * 4]), 1.3 + rnd() * 1.5, -(0.6 + rnd() * 0.8)); }
  flush(); mild(veil); for (let i = 0; i < G.length; i++) if (veil[i]) G[i] += veil[i];
  // crista galli and the sieve plate beside it
  box([-3, 1600, 108], 18, (q, x, y, z) => { if (z < 92 || z > 122 || x < -9 || y > 1613) return; let v = G[q] / Z; const floor = 1597.4 + 1.6 * st(108, 119, z) + 1.2 * (1 - st(93, 98, z)); v = smax(v, floor - y, 1.4); const top = 1598 + 12 * st(97, 113, z) * (1 - 0.62 * st(113.5, 120.5, z)), th = 0.75 + 1.25 * st(104, 117, z) * st(1611, 1600, y) + 0.7 * st(1602, 1597, y); if (z > 97 && z < 121.5) v = smax(v, smin(top - y, th - Math.abs(x), 1.5), 1.1); G[q] = Math.max(-9, Math.min(9, v)) * Z; });
  // never so deep that the bone is pierced
  for (let i = 0; i < G.length; i++) { const m = 0.65 - o.wall[i] / 20; if (m > 0 && G[i] < m * Z && G[i] > -3 * Z) G[i] = m * Z; }
  const pre = new Int8Array(G.length); for (let i = 0; i < G.length; i++) pre[i] = Math.max(-120, Math.min(120, (G[i] / Z) * 20));
  const zone = [], dig = (q, v, k = 0.8) => { if (v < 3) G[q] = Math.max(-9, Math.min(9, smin(G[q] / Z, v, k))) * Z; };
  for (const [, c, d0, a, b, ax, len, through, up = 4] of HOLES) { const d = un(d0), t = ax.reduce((s, v, e) => s + v * d[e], 0), U = un(ax.map((v, e) => v - d[e] * t)), W = [d[1] * U[2] - d[2] * U[1], d[2] * U[0] - d[0] * U[2], d[0] * U[1] - d[1] * U[0]], m = Math.min(a, b); if (through) zone.push([c, c.map((v, e) => v + d[e] * (len + 2)), Math.max(a, b) + 1.8, 1]);
    box(c.map((v, e) => v + (d[e] * len) / 2), len / 2 + a + up + 1, (q, x, y, z) => { const p = [x - c[0], y - c[1], z - c[2]], s = p[0] * d[0] + p[1] * d[1] + p[2] * d[2]; if (s < -up) return; const u = p[0] * U[0] + p[1] * U[1] + p[2] * U[2], w = p[0] * W[0] + p[1] * W[1] + p[2] * W[2], f = 1 + 0.3 * st(1.2, -2, s), rr = hyp(u / (a * f), w / (b * f)) * m * f; dig(q, hyp(Math.max(0, rr), Math.max(0, s - len + m)) - m * f); }); }
  for (const [, p, d0, len, up = 3] of SLITS) { const d = un(d0); for (let i = 0; i < p.length; i++) zone.push([p[i].slice(0, 3), p[i].slice(0, 3).map((v, e) => v + d[e] * len), p[i][3] + 3, 0]); const m = p[p.length >> 1]; box([m[0], m[1], m[2]], len + 12, (q, x, y, z) => { let v = 9; for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1], o = [x - a[0], y - a[1], z - a[2]], s = Math.max(-up, Math.min(len, o[0] * d[0] + o[1] * d[1] + o[2] * d[2])), [g, t] = seg([x - d[0] * s, y - d[1] * s, z - d[2] * s], a.slice(0, 3), b.slice(0, 3)); v = Math.min(v, g - (a[3] + (b[3] - a[3]) * t)); } dig(q, v, 1); }); }
  // the great foramen: an egg, wider behind
  { const [ba, op] = MAGNUM, zc = (ba[1] + op[1]) / 2, hz = (ba[1] - op[1]) / 2 + 0.5; o.egg = (x, y, z) => { const f = (z - zc) / hz, hw = 16.7 * (1 - 0.06 * f), rr = hyp(x / hw, f), yr = op[0] + (ba[0] - op[0]) * Math.max(0, Math.min(1, (z - op[1]) / (ba[1] - op[1]))); return [(rr - 1) * 16.5 - 0.35 * Math.max(0, Math.min(4, y - yr - 1)), y - yr]; }; box([-9, 1558, zc], 28, (q, x, y, z) => { if (y > 1572) return; const [v] = o.egg(x, y, z); dig(q, v, 2.4); }); }
  o.zone = (x, y, z) => { const X = -Math.abs(x); if (y < 1566 && o.egg(X, y, z)[0] < 3) return 1; let hit = 0; for (const [a, b, r, own] of zone) if (seg([X, y, z], a, b)[0] < r) { if (!own) return 1; hit = 2; } return hit; };
  // above zero where the new surface must stop: it may not hang in the air
  const stop = (x, y, z) => { const zn = o.zone(x, y, z); if (!zn || RODS.some(([a, b, r]) => seg([-Math.abs(x), y, z], a, b)[0] < r + 1.3)) return -1; const i = (-Math.abs(x) - LO[0]) / H, j = (y - LO[1]) / H, k = (z - LO[2]) / H, a = Math.floor(i), b = Math.floor(j), c = Math.floor(k), u = i - a, v = j - b, w = k - c; let s = 0, d = 0; for (let e = 0; e < 8; e++) { const q = a + (e & 1) + (b + ((e >> 1) & 1)) * SY + (c + (e >> 2)) * SW, f = (e & 1 ? u : 1 - u) * (e & 2 ? v : 1 - v) * (e & 4 ? w : 1 - w); s += solid[q] * f; d += pre[q] * f; } return zn === 2 && d < 10 ? -1 : (zn === 1 ? 0.36 : 0.22) - s / 200; }; stop.ways = ways; return stop; }
