// Shared: straight (orthographic) pictures of the bones with a millimetre grid. Every pixel knows its bone and its 3D point.
import fs from "fs"; import zlib from "zlib"; import { layer } from "./read.mjs";
const DATA = "../site/data/"; export const items = JSON.parse(fs.readFileSync(DATA + "meta.json")).items;
const Ls = {}, get = (k) => (Ls[k] ??= layer(k, DATA));
const unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export function frame(d) { const w = unit(d), up = Math.abs(w[1]) > 0.98 ? [0, 0, w[1] > 0 ? -1 : 1] : [0, 1, 0]; const u = unit(cross(up, w)), v = cross(w, u); return { u, v, w }; }
// box: [u0,u1,v0,v1] in mm along the picture axes. sel: (item) => bool. near: hide what is closer to the viewer than this depth
export function shot(d, box, res, sel, near = 1e9) {
  const F = frame(d), W = Math.round((box[1] - box[0]) * res), H = Math.round((box[3] - box[2]) * res), z = new Float32Array(W * H).fill(-1e9), id = new Int16Array(W * H).fill(-1), sh = new Uint8Array(W * H);
  items.forEach((it, n) => { if (!sel(it)) return; const L = get(it.k), P = L.pos;
    for (let q = it.i; q < it.i + it.c; q += 3) { const t = [0, 1, 2].map((e) => { const i = L.idx[q + e] * 3, p = [P[i] * 1000, P[i + 1] * 1000, P[i + 2] * 1000]; return [(dot(p, F.u) - box[0]) * res, (box[3] - dot(p, F.v)) * res, dot(p, F.w), p]; });
      const x0 = Math.max(0, Math.floor(Math.min(t[0][0], t[1][0], t[2][0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(t[0][0], t[1][0], t[2][0]))), y0 = Math.max(0, Math.floor(Math.min(t[0][1], t[1][1], t[2][1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(t[0][1], t[1][1], t[2][1]))); if (x0 > x1 || y0 > y1) continue;
      const det = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1]); if (Math.abs(det) < 1e-9) continue; const N = unit(cross(t[1][3].map((v, e) => v - t[0][3][e]), t[2][3].map((v, e) => v - t[0][3][e]))), nw = Math.abs(dot(N, F.w)), nu = dot(N, F.u) * Math.sign(dot(N, F.w) || 1), nv = dot(N, F.v) * Math.sign(dot(N, F.w) || 1), g = Math.max(30, Math.min(255, 70 + 120 * nw - 50 * nu + 65 * nv));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const b = ((x + .5 - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (y + .5 - t[0][1])) / det, c = ((t[1][0] - t[0][0]) * (y + .5 - t[0][1]) - (x + .5 - t[0][0]) * (t[1][1] - t[0][1])) / det; if (b < -1e-6 || c < -1e-6 || b + c > 1.000001) continue; const Z = t[0][2] + b * (t[1][2] - t[0][2]) + c * (t[2][2] - t[0][2]), k = y * W + x; if (Z < near && Z > z[k]) { z[k] = Z; id[k] = n; sh[k] = g; } } } });
  const at = (a, b) => { const x = Math.floor((a - box[0]) * res), y = Math.floor((box[3] - b) * res); if (x < 0 || y < 0 || x >= W || y >= H || id[y * W + x] < 0) return null; const k = y * W + x; return { n: items[id[k]].n, p: [0, 1, 2].map((e) => a * F.u[e] + b * F.v[e] + z[k] * F.w[e]), z: z[k] }; };
  return { W, H, z, id, sh, box, res, F, at };
}
const DIG = ["757", "262", "717", "717", "571", "747", "747", "711", "777", "777"], FONT = { 0: [7, 5, 5, 5, 7], 1: [2, 6, 2, 2, 7], 2: [7, 1, 7, 4, 7], 3: [7, 1, 7, 1, 7], 4: [5, 5, 7, 1, 1], 5: [7, 4, 7, 1, 7], 6: [7, 4, 7, 5, 7], 7: [7, 1, 1, 1, 1], 8: [7, 5, 7, 5, 7], 9: [7, 5, 7, 1, 7], "-": [0, 0, 7, 0, 0] };
export function png(file, S, dots = [], grid = 10) {
  const { W, H, id, sh, box, res } = S, px = new Uint8Array(W * H * 3).fill(255), set = (x, y, c) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const k = (y * W + x) * 3; px[k] = c[0]; px[k + 1] = c[1]; px[k + 2] = c[2]; };
  const tint = {}, T = [[1, .93, .8], [.82, 1, .86], [1, .84, .82], [.84, .9, 1], [.96, .84, 1], [.98, 1, .74], [.78, 1, 1], [1, .8, .93]]; let n = 0;
  for (let k = 0; k < W * H; k++) if (id[k] >= 0) { const m = items[id[k]].n; tint[m] ??= T[n++ % T.length]; for (let e = 0; e < 3; e++) px[k * 3 + e] = sh[k] * tint[m][e]; }
  const text = (s, x, y, c) => { [...String(s)].forEach((ch, i) => FONT[ch] && FONT[ch].forEach((r, a) => { for (let b = 0; b < 3; b++) if (r & (4 >> b)) for (let q = 0; q < 9; q++) set(x + i * 12 + b * 3 + (q % 3), y + a * 3 + ((q / 3) | 0), c); })); };
  for (let g = Math.ceil(box[0] / grid) * grid; g <= box[1]; g += grid) { const x = (g - box[0]) * res; for (let y = 0; y < H; y++) { const k = (y * W + (x | 0)) * 3; px[k] = px[k] * .55 + 60; px[k + 1] *= .6; px[k + 2] = px[k + 2] * .6 + 60; } text(g, x + 3, 3, [200, 0, 0]); }
  for (let g = Math.ceil(box[2] / grid) * grid; g <= box[3]; g += grid) { const y = (box[3] - g) * res; for (let x = 0; x < W; x++) { const k = ((y | 0) * W + x) * 3; px[k] = px[k] * .55 + 60; px[k + 1] *= .6; px[k + 2] = px[k + 2] * .6 + 60; } text(g > 1000 ? g - 1000 : g, 3, y + 3, [0, 0, 200]); }
  dots.forEach(([a, b, c = [255, 0, 0], r = 2]) => { const x = (a - box[0]) * res, y = (box[3] - b) * res; for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) set(x + i, y + j, c); });
  const raw = Buffer.alloc((W * 3 + 1) * H); for (let y = 0; y < H; y++) Buffer.from(px.buffer, y * W * 3, W * 3).copy(raw, y * (W * 3 + 1) + 1);
  const crc = (b) => { let c = ~0; for (const v of b) { c ^= v; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; } return ~c >>> 0; }, chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(8 + d.length + 4); o.writeUInt32BE(d.length, 0); b.copy(o, 4); o.writeUInt32BE(crc(b), 8 + d.length); return o; }, h = Buffer.alloc(13); h.writeUInt32BE(W, 0); h.writeUInt32BE(H, 4); h[8] = 8; h[9] = 2;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", h), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
}
