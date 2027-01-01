// From the packed bytes of a layer to what the graphics card wants. Runs beside the page (worker.js), or in it when that is not possible.
import { unpack, dirOf, Q } from "./codec.js"; import { unzip } from "./gunzip.js"; import { noiseData } from "./noise.js";
export const CHUNK = 64; // triangles in one box, for finding what is under the finger

// the colour of every point: its structure's own colour (T: r, g, b, x of each), darker in the pits and where little light reaches the bone
export function fill(col, { own, pos, lit, ten }, T, pits) {
  const nv = own.length; for (let v = 0, o = 0; v < nv; v++, o += 4) { const t = own[v] * 4; col[o] = T[t] * 255; col[o + 1] = T[t + 1] * 255; col[o + 2] = T[t + 2] * 255; col[o + 3] = ten ? ten[v] : T[t + 3]; }
  if (pits) for (const [x, y, z, r, w] of pits) for (let v = 0, o = 0; v < nv; v++, o += 3) { const a = pos[o] - x; if (a > r || a < -r) continue; const b = pos[o + 1] - y; if (b > r || b < -r) continue; const c = pos[o + 2] - z, d = Math.sqrt(a * a + b * b + c * c) / r; if (d < 1) { const m = 1 - w * 0.8 * Math.min(1, (1 - d) * 2.2); for (let e = 0; e < 3; e++) col[v * 4 + e] *= m; } }
  if (lit) { const R = new Float32Array(256), G = new Float32Array(256), B = new Float32Array(256); for (let i = 0; i < 256; i++) { const s = (i / 255) ** 0.7; R[i] = s ** 0.86; G[i] = s; B[i] = s ** 1.12; } for (let v = 0, o = 0; v < nv; v++, o += 4) { const s = lit[v]; if (s < 255) { col[o] *= R[s]; col[o + 1] *= G[s]; col[o + 2] *= B[s]; } } }
}

const light = {}; // the light part of a layer, until its fine part comes
export async function layer({ k, parts, fine, counts, T, pits, lo, span, keep }) {
  const u = unpack(await unzip(parts), fine ? light[k] : null); if (keep) light[k] = u; else delete light[k];
  const { nv, idx } = u, pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), own = new Uint16Array(nv), col = new Uint8Array(nv * 4), d = [0, 0, 0];
  for (let v = 0; v < nv; v++) { for (let a = 0; a < 3; a++) pos[v * 3 + a] = lo[a] + (u.q[v * 3 + a] / Q) * span; dirOf(u.n[v], d); nor[v * 4] = Math.round(d[0] * 127); nor[v * 4 + 1] = Math.round(d[1] * 127); nor[v * 4 + 2] = Math.round(d[2] * 127); }
  for (let i = 0, q = 0; i < counts.length; i++) for (const end = q + counts[i]; q < end; q++) own[idx[q]] = i;
  let F = null, ten = null; if (u.fib) { F = new Float32Array(nv * 4); ten = u.ten.slice(); const mid = [0, 1.55, 0.04]; for (let v = 0; v < nv; v++) { for (let a = 0; a < 3; a++) F[v * 4 + a] = lo[a] + (u.fib[v * 4 + a] / 65535) * span - mid[a]; F[v * 4 + 3] = (u.fib[v * 4 + 3] - 32768) / 20000; } }
  const lit = u.lit ? u.lit.slice() : null, nt = idx.length / 3, box = new Float32Array(Math.ceil(nt / CHUNK) * 6); fill(col, { own, pos, lit, ten }, T, pits);
  for (let c = 0; c < box.length / 6; c++) { const o = c * 6; box[o] = box[o + 1] = box[o + 2] = 9; box[o + 3] = box[o + 4] = box[o + 5] = -9; for (let q = c * CHUNK * 3, e = Math.min(idx.length, q + CHUNK * 3); q < e; q++) { const v = idx[q] * 3; for (let a = 0; a < 3; a++) { const x = pos[v + a]; if (x < box[o + a]) box[o + a] = x; if (x > box[o + 3 + a]) box[o + 3 + a] = x; } } }
  const out = { nv, idx: keep ? idx.slice() : idx, pos, nor, col, own, lit, F, ten, box }; return out;
}
export const job = async (m) => (m.noise ? { noise: noiseData() } : layer(m));
export const buffers = (r) => Object.values(r).filter((x) => x && x.buffer).map((x) => x.buffer);
