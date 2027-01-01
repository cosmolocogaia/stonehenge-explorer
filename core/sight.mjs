// What an eye (or a spot on the ground) sees between the stones. Every stone is an upright prism, so along one direction it hides
// one exact band of heights; no rays are sampled. Rules and errors: analysis/PREREGISTRATION.md.
import { groundY } from './survey.mjs'; import { DISC } from './moon.mjs';
const D2R = Math.PI / 180, R2D = 180 / Math.PI;
export const EYE = 1.6, REACH = 30, CLEAR = 0.25;
export const ERR = { eye: { judge: 0.03, height: 0.02, place: 0.02, rough: 0.01 }, ground: { judge: 0.08, height: 0.02, place: 0.02, rough: 0.01 } };
// stones → flat arrays ready for clipping
export function prepare(stones) {
  return stones.map((s) => { let A = 0; const P = s.poly, n = P.length; for (let i = 0; i < n; i++) { const q = P[(i + 1) % n]; A += P[i][0] * q[1] - q[0] * P[i][1]; } const sg = A > 0 ? 1 : -1, N = [];
    for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 1e-6) continue; const nx = (q[1] - p[1]) / l * sg, nz = -(q[0] - p[0]) / l * sg; N.push(nx, nz, nx * p[0] + nz * p[1]); }
    const cx = P.reduce((a, p) => a + p[0], 0) / n, cz = P.reduce((a, p) => a + p[1], 0) / n; return { id: s.id, evidence: s.evidence, y0: s.y0, y1: s.y1, N: Float64Array.from(N), cx, cz, r: Math.max(...P.map((p) => Math.hypot(p[0] - cx, p[1] - cz))) }; });
}
let T0 = 0, T1 = 0;
function clip(s, x, z, dx, dz) {   // where the line enters and leaves the outline: T0, T1
  const vx = s.cx - x, vz = s.cz - z; if (Math.abs(vx * dz - vz * dx) > s.r) return false; let a = -1e9, b = 1e9; const N = s.N;
  for (let i = 0; i < N.length; i += 3) { const den = N[i] * dx + N[i + 1] * dz, num = N[i + 2] - N[i] * x - N[i + 1] * z; if (Math.abs(den) < 1e-12) { if (num < 0) return false; } else { const t = num / den; if (den > 0) { if (t < b) b = t; } else if (t > a) a = t; } }
  T0 = a; T1 = b; return a < b;
}
// bands of heights (as tangents) hidden from eye height ye at x, z looking towards az → [lo, hi, stone index, …]
export function bands(S, x, z, ye, az) {
  const dx = Math.sin(az * D2R), dz = -Math.cos(az * D2R), out = [];
  for (let i = 0; i < S.length; i++) { const s = S[i]; if (!clip(s, x, z, dx, dz) || T1 <= 1e-4) continue; const a = Math.max(T0, 1e-4), b = T1; out.push((s.y0 - ye) / (s.y0 > ye ? b : a), (s.y1 - ye) / (s.y1 > ye ? a : b), i); }
  return out;
}
const hit = (B, a, b) => { for (let i = 0; i < B.length; i += 3) if (B[i] < b && B[i + 1] > a) return true; return false; };
export const tan = (h) => Math.tan(h * D2R);
export function standable(S, x, z, ye, gap = CLEAR) { if (Math.hypot(x, z) > REACH) return false; for (const s of S) { if (s.y0 > ye + 0.3 || Math.hypot(x - s.cx, z - s.cz) > s.r + gap) continue; let m = -1e9; for (let i = 0; i < s.N.length; i += 3) { const d = s.N[i] * x + s.N[i + 1] * z - s.N[i + 2]; if (d > m) m = d; } if (m < gap) return false; } return true; }
// the error of one reading, degrees: s = level distance to the edge, h = its height
export function errorAt(h, s, E) { const c = Math.cos(h * D2R), k = Math.sin(h * D2R); return Math.hypot(E.judge, c * c / s * E.height * R2D, k * c / s * E.place * R2D, c / s * E.rough * R2D); }
// is the disc, middle at height h, just touching an edge here? top: it sits on the edge; else it hangs below it
export function touches(S, x, z, ye, az, h, top) {
  const w = (DISC - 0.01) / Math.cos(h * D2R), e = top ? h - DISC : h + DISC, solid = tan(top ? e - 0.3 : e + 0.3), a = tan(top ? e + 0.03 : e - 2 * DISC), b = tan(top ? e + 2 * DISC : e - 0.03);
  for (const q of [az, az - w, az + w]) { const B = bands(S, x, z, ye, q); if (hit(B, a, b) || !hit(B, solid, solid + 1e-6)) return false; } return true;
}
// the best place to read height h towards az: the furthest edge that works. mode 'eye' or 'ground'
export function bestReading(S, az, h, mode = 'eye', step = 0.5) {
  const dx = Math.sin(az * D2R), dz = -Math.cos(az * D2R), nx = -dz, nz = dx, C = [], up = mode === 'eye' ? EYE : 0.01;
  for (let v = -REACH + step / 2; v < REACH; v += step) { const ox = nx * v, oz = nz * v;
    for (let i = 0; i < S.length; i++) { const s = S[i]; if (!clip(s, ox, oz, dx, dz)) continue;
      for (const top of [true, false]) { const y = top ? s.y1 : s.y0, u = top ? T0 : T1, e = top ? h - DISC : h + DISC, t = tan(e); let d = 0; for (let k = 0; k < 3; k++) { const p = u - d; d = (y - groundY(ox + dx * p, oz + dz * p) - up) / t; } if (d < 0.15) continue; const p = u - d, x = ox + dx * p, z = oz + dz * p; if (Math.hypot(x, z) <= REACH) C.push({ d, x, z, top, i, e }); } } }
  C.sort((a, b) => b.d - a.d);
  for (const c of C) { const ye = groundY(c.x, c.z) + up; if (standable(S, c.x, c.z, ye, mode === 'eye' ? CLEAR : 0.02) && touches(S, c.x, c.z, ye, az, h, c.top)) return { h, err: errorAt(c.e, c.d, ERR[mode]), x: c.x, z: c.z, dist: c.d, top: c.top, stone: S[c.i].id, evidence: S[c.i].evidence, mode }; }
  return { h, err: 9, mode };
}
// P: the error over the whole range
export function precision(S, az, range, dh = 2) { const L = []; for (let h = range[0]; h <= range[1] + 1e-6; h += (range[1] - range[0]) / Math.round((range[1] - range[0]) / dh)) { const a = bestReading(S, az, h, 'eye'), b = bestReading(S, az, h, 'ground'); L.push(a.err <= b.err ? a : b); } const e = L.map((q) => q.err).sort((a, b) => a - b); return { median: e[e.length >> 1], readable: e.filter((v) => v <= 0.5).length / e.length, worst: e.at(-1), list: L }; }
// K: how many of the key heights are marked by edges seen from one place, and how large the area of such places is
export function onePlace(S, az, keys, tol = 0.25, step = 0.4) {
  let best = 0, area = 0, where = null; const T = keys.map((k) => [tan(k - tol - DISC), tan(k + tol - DISC), tan(k - tol + DISC), tan(k + tol + DISC)]), gapU = 2 * DISC;
  for (let x = -REACH + step / 2; x < REACH; x += step) for (let z = -REACH + step / 2; z < REACH; z += step) {
    if (x * x + z * z > REACH * REACH) continue; const ye = groundY(x, z) + EYE, B = bands(S, x, z, ye, az); if (B.length < 3) continue; let n = 0;
    for (const t of T) { let ok = false; for (let i = 0; i < B.length && !ok; i += 3) { const hi = B[i + 1], lo = B[i]; if (hi > t[0] && hi < t[1]) { const e = Math.atan(hi) * R2D; if (!hit(B, hi + 1e-6, tan(e + gapU))) ok = true; } if (!ok && lo > t[2] && lo < t[3]) { const e = Math.atan(lo) * R2D; if (!hit(B, tan(e - gapU), lo - 1e-6)) ok = true; } } if (ok) n++; }
    if (n < 1 || n < best) continue; if (!standable(S, x, z, ye)) continue; if (n > best) { best = n; area = 0; where = [x, z]; } area += step * step; }
  return { best, area, where };
}
// V: the largest part of the range seen through a slot at most 2° wide, centred on az
export function slot(S, az, range, half = 1, step = 0.4) {
  let best = 0, where = null; const a = tan(range[0]), b = tan(range[1]), total = range[1] - range[0];
  for (let x = -REACH + step / 2; x < REACH; x += step) for (let z = -REACH + step / 2; z < REACH; z += step) {
    if (x * x + z * z > REACH * REACH) continue; const ye = groundY(x, z) + EYE, L = bands(S, x, z, ye, az - half); if (L.length < 3) continue; const R = bands(S, x, z, ye, az + half); if (R.length < 3) continue;
    const M = [...bands(S, x, z, ye, az), ...bands(S, x, z, ye, az - DISC), ...bands(S, x, z, ye, az + DISC)], cuts = [a, b]; for (const B of [L, R, M]) for (let i = 0; i < B.length; i += 3) { if (B[i] > a && B[i] < b) cuts.push(B[i]); if (B[i + 1] > a && B[i + 1] < b) cuts.push(B[i + 1]); } cuts.sort((p, q) => p - q); let f = 0;
    for (let i = 1; i < cuts.length; i++) { if (cuts[i] - cuts[i - 1] < 1e-9) continue; const m = (cuts[i] + cuts[i - 1]) / 2; if (hit(L, m, m + 1e-9) && hit(R, m, m + 1e-9) && !hit(M, m, m + 1e-9)) f += (Math.atan(cuts[i]) - Math.atan(cuts[i - 1])) * R2D; }
    if (f / total > best && standable(S, x, z, ye)) { best = f / total; where = [x, z]; } }
  return { best, where };
}
