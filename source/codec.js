// The packed form of the model. A layer is packed as triangles that mostly share an edge with one just seen, so a new point can be guessed
// from the triangle next to it and only the small miss is stored. Used by light.mjs (packs) and worker.js (unpacks).
// A layer comes in two parts: the light one (its own points and triangles), and the fine one, which adds points to the light ones and brings all the triangles.
export const Q = 16383, FIFO = 16;

// a direction in two bytes
const wrapO = (x, y, z) => { const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; let u = x / s, v = y / s; if (z < 0) { const a = (1 - Math.abs(v)) * (u < 0 ? -1 : 1), b = (1 - Math.abs(u)) * (v < 0 ? -1 : 1); u = a; v = b; } return (Math.round((u * 0.5 + 0.5) * 255) << 8) | Math.round((v * 0.5 + 0.5) * 255); };
export const octOf = wrapO;
export function dirOf(o, out) { const u = (o >> 8) / 127.5 - 1, v = (o & 255) / 127.5 - 1; let z = 1 - Math.abs(u) - Math.abs(v), x = u, y = v; if (z < 0) { x = (1 - Math.abs(v)) * (u < 0 ? -1 : 1); y = (1 - Math.abs(u)) * (v < 0 ? -1 : 1); } const l = Math.sqrt(x * x + y * y + z * z); out[0] = x / l; out[1] = y / l; out[2] = z / l; }
const da = [0, 0, 0], db = [0, 0, 0];
export const guessN = (N, a, b) => { dirOf(N[a], da); dirOf(N[b], db); return wrapO(da[0] + db[0], da[1] + db[1], da[2] + db[2]); };

// what is kept for a point besides its place and direction: how many numbers, how many bytes each
export const EXTRA = { lit: [1, 1], fib: [4, 2], ten: [1, 1] };

// W: the bytes. base: what the light part gave (for the fine part), or null. Gives { idx, q (places), n (directions), nv, lit, fib, ten }
export function unpack(W, base = null) {
  const H = new Uint32Array(W.slice(0, 32).buffer), [nNew, nt, lenC, lenB, flags] = H, n0 = base ? base.nv : 0, nv = n0 + nNew, idx = new Uint32Array(nt * 3), q = new Uint16Array(nv * 3), n = new Uint16Array(nv), X = Object.keys(EXTRA).filter((_, i) => flags & (1 << i)).map((k) => { const [w, b] = EXTRA[k], a = b === 2 ? new Uint16Array(nv * w) : new Uint8Array(nv * w); if (base) a.set(base[k]); return [k, w, b, a]; });
  if (base) { q.set(base.q); n.set(base.n); }
  let o = 32; const E = o, C = (o += nt), B = (o += lenC); o += lenB; const P = o; o += nNew * 6; const N = o; o += nNew * 2; const XO = X.map(([, w, b]) => { const at = o; o += nNew * w * b; return at; });
  let pc = C, pb = B, hw = 0, made = 0, lastB = 0, last = 0; const rank = base ? new Uint32Array(nv) : null; // rank: the points in the order the triangles first use them
  const fa = new Uint32Array(FIFO), fb = new Uint32Array(FIFO), fo = new Uint32Array(FIFO); let fp = 0;
  const num = () => { let v = W[pc++]; if (v < 128) return v; v &= 127; for (let s = 7; ; s += 7) { const c = W[pc++]; v |= (c & 127) << s; if (c < 128) return v; } };
  const numB = () => { let v = W[pb++]; if (v < 128) return v; v &= 127; for (let s = 7; ; s += 7) { const c = W[pb++]; v |= (c & 127) << s; if (c < 128) return v; } };
  const corner = (a, b, opp) => { // the next corner; a, b: the two points of the shared edge, opp: the point across it (or -1)
    const c = num(); if (c) return rank ? rank[hw - c] : hw - c; let v; if (rank) { const z = numB(); if (z) { const d = z - 1; v = lastB += (d >>> 1) ^ -(d & 1); rank[hw++] = v; return v; } }
    v = n0 + made; const i = made++; if (rank) rank[hw++] = v; else hw++;
    for (let e = 0; e < 3; e++) { const z = W[P + e * nNew * 2 + i] | (W[P + e * nNew * 2 + nNew + i] << 8), g = opp >= 0 ? q[a * 3 + e] + q[b * 3 + e] - q[opp * 3 + e] : a >= 0 ? q[a * 3 + e] : i ? q[last * 3 + e] : 0; q[v * 3 + e] = g + ((z >>> 1) ^ -(z & 1)); }
    const g = b >= 0 ? guessN(n, a, b) : a >= 0 ? n[a] : i ? n[last] : 0; n[v] = ((((g >> 8) + W[N + i]) & 255) << 8) | (((g & 255) + W[N + nNew + i]) & 255);
    for (let x = 0; x < X.length; x++) { const w = X[x][1], two = X[x][2] === 2, A = X[x][3]; for (let e = 0; e < w; e++) { const p = b >= 0 ? (A[a * w + e] + A[b * w + e]) >> 1 : a >= 0 ? A[a * w + e] : i ? A[last * w + e] : 0; if (two) { const at = XO[x] + e * nNew * 2, z = W[at + i] | (W[at + nNew + i] << 8), pp = opp >= 0 ? Math.max(0, Math.min(65535, A[a * w + e] + A[b * w + e] - A[opp * w + e])) : p; A[v * w + e] = pp + ((z >>> 1) ^ -(z & 1)); } else A[v * w + e] = p + W[XO[x] + e * nNew + i]; } }
    last = v; return v; };
  for (let t = 0; t < nt; t++) { const s = W[E + t]; let a, b, c, y = -1;
    if (s < FIFO) { const f = (fp - 1 - s) & (FIFO - 1); a = fb[f]; b = fa[f]; y = fo[f]; c = corner(a, b, y); } else { a = corner(-1, -1, -1); b = corner(a, -1, -1); c = corner(a, b, -1); fa[fp & (FIFO - 1)] = a; fb[fp & (FIFO - 1)] = b; fo[fp & (FIFO - 1)] = c; fp++; }
    let f = fp++ & (FIFO - 1); fa[f] = b; fb[f] = c; fo[f] = a; f = fp++ & (FIFO - 1); fa[f] = c; fb[f] = a; fo[f] = b; idx[t * 3] = a; idx[t * 3 + 1] = b; idx[t * 3 + 2] = c; }
  const out = { idx, q, n, nv }; X.forEach(([k, , , a]) => (out[k] = a)); return out;
}

// the other way round, for the build. tri: triangles (points of `d`), d: { q, n, lit, fib, ten } for every point. base: { of: point of d -> its number in the light part, nv } or null.
// Gives the bytes, the triangles in their new numbers, and for every new point the point of d it was
export function pack(tri, d, base = null) {
  const kinds = Object.keys(EXTRA).filter((k) => d[k]), n0 = base ? base.nv : 0, id = new Map(), rk = new Map(), src = [], E = [], C = [], B = [], res = [], out = new Uint32Array(tri.length); let hw = 0, lastB = 0, last = -1;
  const varint = (L, v) => { while (v > 127) { L.push((v & 127) | 128); v >>>= 7; } L.push(v); }, zz = (v) => ((v << 1) ^ (v >> 31)) >>> 0, edges = [];
  const corner = (v, a, b, opp) => { if (rk.has(v)) { varint(C, hw - rk.get(v)); return; } C.push(0); rk.set(v, hw++); if (base && base.of.has(v)) { const w = base.of.get(v); varint(B, zz(w - lastB) + 1); lastB = w; id.set(v, w); return; } if (base) B.push(0); id.set(v, n0 + src.length); const first = last < 0, L = last;
    const r = { p: [], n: 0, x: {} }; for (let e = 0; e < 3; e++) { const g = opp >= 0 ? d.q[a * 3 + e] + d.q[b * 3 + e] - d.q[opp * 3 + e] : a >= 0 ? d.q[a * 3 + e] : first ? 0 : d.q[L * 3 + e]; r.p.push(zz(d.q[v * 3 + e] - g)); }
    const g = b >= 0 ? guessN(d.n, a, b) : a >= 0 ? d.n[a] : first ? 0 : d.n[L]; r.n = [((d.n[v] >> 8) - (g >> 8)) & 255, ((d.n[v] & 255) - (g & 255)) & 255];
    for (const k of kinds) { const [w, by] = EXTRA[k], A = d[k]; r.x[k] = []; for (let e = 0; e < w; e++) { const p = b >= 0 ? (A[a * w + e] + A[b * w + e]) >> 1 : a >= 0 ? A[a * w + e] : first ? 0 : A[L * w + e]; if (by === 2) { const pp = opp >= 0 ? Math.max(0, Math.min(65535, A[a * w + e] + A[b * w + e] - A[opp * w + e])) : p; r.x[k].push(zz(((A[v * w + e] - pp) << 16) >> 16) & 65535); } else r.x[k].push((A[v * w + e] - p) & 255); } }
    res.push(r); src.push(v); last = v; };
  for (let t = 0; t < tri.length; t += 3) { let T = [tri[t], tri[t + 1], tri[t + 2]], s = -1, r = 0; for (let i = 0; i < Math.min(FIFO, edges.length) && s < 0; i++) { const [x, y] = edges[edges.length - 1 - i]; for (let e = 0; e < 3; e++) if (T[e] === y && T[(e + 1) % 3] === x) { s = i; r = e; } }
    if (s >= 0) { const o = edges[edges.length - 1 - s][2]; T = [T[r], T[(r + 1) % 3], T[(r + 2) % 3]]; E.push(s); corner(T[2], T[0], T[1], o); } else { E.push(255); corner(T[0], -1, -1, -1); corner(T[1], T[0], -1, -1); corner(T[2], T[0], T[1], -1); edges.push([T[0], T[1], T[2]]); }
    edges.push([T[1], T[2], T[0]], [T[2], T[0], T[1]]); for (let e = 0; e < 3; e++) out[t + e] = id.get(T[e]); }
  const m = src.length, W = [new Uint8Array(new Uint32Array([m, tri.length / 3, C.length, B.length, kinds.reduce((s, k) => s | (1 << Object.keys(EXTRA).indexOf(k)), 0), 0, 0, 0]).buffer), Uint8Array.from(E), Uint8Array.from(C), Uint8Array.from(B)];
  const two = (f) => { const a = new Uint8Array(m * 2); res.forEach((r, i) => { const v = f(r); a[i] = v & 255; a[m + i] = v >> 8; }); W.push(a); }, one = (f) => W.push(Uint8Array.from(res, f)); for (let e = 0; e < 3; e++) two((r) => r.p[e]); one((r) => r.n[0]); one((r) => r.n[1]);
  for (const k of kinds) for (let e = 0; e < EXTRA[k][0]; e++) (EXTRA[k][1] === 2 ? two : one)((r) => r.x[k][e]);
  const all = new Uint8Array(W.reduce((s, a) => s + a.length, 0)); let at = 0; for (const a of W) { all.set(a, at); at += a.length; } return { bytes: all, idx: out, src };
}
