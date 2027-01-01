// Stones → what the ray tracer reads: a tree of boxes and a table of 12 texels a stone. Without ray tracing: a mesh, and the dark ground at their feet.
import { dirOf } from '../core/scene.mjs';
const fr = (x) => x - Math.floor(x), ROUGH = { ring: 0.5, lintel: 0.35, trilithon: 0.45, altar: 0.4, post: 0.03 };
function shape(s, i) {
  // sunk: metres drawn below the ground, so that a rounded foot does not show. The top stays at its measured height.
  const seed = fr(i * 0.6180339 + 0.31) * 19 + 1;
  const P = s.poly, n = P.length; let L = 0, a = [1, 0]; P.forEach((p, k) => { const q = P[(k + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > L) { L = l; a = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; } });
  const x = [a[0], 0, a[1]], y = [0, 1, 0], z = [-a[1], 0, a[0]], loc = P.map(([X, Z]) => [X * x[0] + Z * x[2], X * z[0] + Z * z[2]]), lo = [0, 1].map((k) => Math.min(...loc.map((p) => p[k]))), hi = [0, 1].map((k) => Math.max(...loc.map((p) => p[k]))), m = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2];
  const sunk = s.id[0] === 'L' ? 0 : s.set === 'heel' ? 1.3 : 0.15, boulder = s.set === 'station' || s.set === 'heel', y0 = s.y0 - sunk, h = [(hi[0] - lo[0]) / 2, (s.y1 - y0) / 2, (hi[1] - lo[1]) / 2], c = [m[0] * x[0] + m[1] * z[0], (y0 + s.y1) / 2, m[0] * x[2] + m[1] * z[2]];
  let A = 0; loc.forEach((p, k) => { const q = loc[(k + 1) % n]; A += p[0] * q[1] - q[0] * p[1]; }); const sg = A > 0 ? 1 : -1, N = [], C = [];
  loc.forEach((p, k) => { const q = loc[(k + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 1e-4) return; const nx = (q[1] - p[1]) / l * sg, nz = -(q[0] - p[0]) / l * sg; N.push([nx, nz]); C.push(nx * (p[0] - m[0]) + nz * (p[1] - m[1])); });
  while (N.length < 8) { N.push([0, 0]); C.push(1000); }
  return { c, h, x, y, rough: boulder ? 10.8 : ROUGH[s.set] || 0.6, seed, planes: boulder ? null : { N, C }, loc: loc.map((p) => [p[0] - m[0], p[1] - m[1]]), corners: P.flatMap(([X, Z]) => [[X, y0, Z], [X, s.y1, Z]]) };
}
export const TINT = { measured: null, reconstructed: [0.95, 0.62, 0.12], guessed: [0.25, 0.48, 0.95], ideal: null };
export const WIDTH = 12;
export function pack(stones) {
  const Q = stones.map(shape), D = new Float32Array(Math.max(1, stones.length) * WIDTH * 4), mg = 0.16;
  Q.forEach((s, i) => { const o = i * WIDTH * 4; D.set([...s.c, s.rough, ...s.x, s.h[0], ...s.y, s.h[1], s.seed, s.h[2], 1, 0], o); if (s.planes) { const { N, C } = s.planes; D.set([...N.map((n) => n[0]), ...N.map((n) => n[1]), ...C, 0, 0, 0, 1], o + 16); } });
  const B = Q.map((q, i) => ({ i, lo: [0, 1, 2].map((k) => Math.min(...q.corners.map((v) => v[k])) - mg), hi: [0, 1, 2].map((k) => Math.max(...q.corners.map((v) => v[k])) + mg), c: q.c })), T = [];
  const build = (L) => { const me = { lo: [0, 1, 2].map((k) => Math.min(...L.map((b) => b.lo[k]))), hi: [0, 1, 2].map((k) => Math.max(...L.map((b) => b.hi[k]))), leaf: L.length === 1 ? L[0].i : -1, skip: 0 }; T.push(me); if (L.length > 1) { const cs = [0, 2].map((k) => { const v = L.map((b) => b.c[k]); return Math.max(...v) - Math.min(...v); }), k = cs[0] > cs[1] ? 0 : 2, s = [...L].sort((a, b) => a.c[k] - b.c[k] || a.c[1] - b.c[1]), h = s.length >> 1; build(s.slice(0, h)); build(s.slice(h)); } me.skip = T.length; };
  if (B.length) build(B); return { data: D, tree: new Float32Array(T.flatMap((n) => [...n.lo, n.skip, ...n.hi, n.leaf])), nodes: T.length, shapes: Q, stones };
}
// the stones as triangles, each stone a closed skin in its own frame: { pos, id, index }. Pieces of about `cell` metres, so that the shader can wear them and bend them for a star map
export function mesh(shapes, cell = 0.3) {
  const pos = [], id = [], index = [], add = (i, x, y, z) => { pos.push(x, y, z); id.push(i); return id.length - 1; }, grid = (rows) => { for (let r = 1; r < rows.length; r++) for (let c = 1; c < rows[r].length; c++) { const a = rows[r - 1][c - 1], b = rows[r - 1][c], d = rows[r][c - 1], e = rows[r][c]; index.push(a, b, e, a, e, d); } };
  shapes.forEach((s, i) => {
    const [hx, hy, hz] = s.h; if (!s.planes) { const n = 56, m = 32; grid(Array.from({ length: m + 1 }, (_, r) => Array.from({ length: n + 1 }, (_, c) => { const a = -2 * Math.PI * (c % n) / n, b = Math.PI * (r / m - 0.5), k = r % m ? Math.cos(b) : 0; return add(i, hx * k * Math.cos(a), hy * Math.sin(b), hz * k * Math.sin(a)); }))); return; }
    let P = s.loc, A = 0; P.forEach((p, k) => { const q = P[(k + 1) % P.length]; A += p[0] * q[1] - q[0] * p[1]; }); if (A > 0) P = [...P].reverse();   // this way round the sides face outwards
    const rim = P.flatMap((p, k) => { const q = P[(k + 1) % P.length], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / cell)); return Array.from({ length: n }, (_, j) => [p[0] + (q[0] - p[0]) * j / n, p[1] + (q[1] - p[1]) * j / n]); }), up = Math.max(2, Math.round(2 * hy / cell)), round = [...rim, rim[0]], ring = (y, k) => round.map(([x, z]) => add(i, x * k, y, z * k)), lid = Math.max(2, Math.round(Math.min(hx, hz) / cell));
    grid(Array.from({ length: up + 1 }, (_, r) => ring(-hy + 2 * hy * r / up, 1))); grid(Array.from({ length: lid + 1 }, (_, r) => ring(hy, 1 - r / lid))); grid(Array.from({ length: lid + 1 }, (_, r) => ring(-hy, r / lid)));
  });
  return { pos: new Float32Array(pos), id: new Float32Array(id), index: new Uint32Array(index) };
}
// how much of the sky the ground sees, near the stones: n × n values for 48 × 48 m round the centre (0 dark … 255 open)
export function footprint(stones, n = 384) {
  const A = new Float32Array(n * n).fill(0), m = 48 / n; for (const s of stones) { if (s.id[0] === 'L') continue; const X = s.poly.map((p) => (p[0] + 24) / m), Z = s.poly.map((p) => (p[1] + 24) / m), k = X.length; let a = 0; X.forEach((x, i) => { const j = (i + 1) % k; a += x * Z[j] - X[j] * Z[i]; });
    for (let z = Math.max(0, Math.floor(Math.min(...Z))); z <= Math.min(n - 1, Math.max(...Z)); z++) for (let x = Math.max(0, Math.floor(Math.min(...X))); x <= Math.min(n - 1, Math.max(...X)); x++) if (X.every((q, i) => { const j = (i + 1) % k; return ((X[j] - q) * (z - Z[i]) - (Z[j] - Z[i]) * (x - q)) * a >= 0; })) A[z * n + x] = 1; }
  const blur = (B, r) => { for (const [step, line] of [[1, n], [n, 1]]) { const O = new Float32Array(n * n); for (let l = 0; l < n; l++) { let sum = 0; for (let i = -r; i < n; i++) { if (i + r < n) sum += B[l * line + (i + r) * step]; if (i - r - 1 >= 0) sum -= B[l * line + (i - r - 1) * step]; if (i >= 0) O[l * line + i * step] = sum / (2 * r + 1); } } B = O; } return B; }, near = blur(blur(A, 4), 4), far = blur(blur(A, 14), 14);
  return Uint8Array.from(near, (v, i) => 255 * Math.max(0.2, 1 - 0.55 * Math.min(1, v * 1.3) - 1.1 * Math.min(0.45, far[i])));
}
export function paint(data, stones, { evidence, selected }) { stones.forEach((s, i) => { const o = i * WIDTH * 4, t = evidence && TINT[s.evidence]; data.set(t ? [...t, 0.72] : [0, 0, 0, 0], o + 44); data[o + 15] = s.id === selected ? 0.5 : 0; }); }
// the first stone a ray meets → { stone, t }
export function pick(stones, o, d) {
  let best = null, T = 1e9; for (const s of stones) { let a = 0, b = 1e9; const P = s.poly, n = P.length; let A = 0; P.forEach((p, k) => { const q = P[(k + 1) % n]; A += p[0] * q[1] - q[0] * p[1]; }); const sg = A > 0 ? 1 : -1, cut = (den, num) => { if (Math.abs(den) < 1e-12) { if (num < 0) b = -1; } else { const t = num / den; if (den > 0) b = Math.min(b, t); else a = Math.max(a, t); } };
    P.forEach((p, k) => { const q = P[(k + 1) % n], nx = (q[1] - p[1]) * sg, nz = -(q[0] - p[0]) * sg; cut(nx * d[0] + nz * d[2], nx * (p[0] - o[0]) + nz * (p[1] - o[2])); }); cut(d[1], s.y1 - o[1]); cut(-d[1], o[1] - s.y0); if (a < b && a < T) { T = a; best = s; } } return best && { stone: best, t: T };
}
export { dirOf };
