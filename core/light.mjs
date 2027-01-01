// Which parts of the stones the Sun reaches. No observer. Rules: analysis/PREREGISTRATION-5.md
//   faces(stones) → points on every upright face (and the top of the Altar Stone) | lit(S, F, az, el) → share of the Sun's disc at each point, 0..5
import { prepare, bands, tan } from './sight.mjs'; import { groundY } from './survey.mjs'; import { DISC } from './moon.mjs';
const D = Math.PI / 180, RAYS = [[-2, -1], [-1, 2], [0, 0], [1, -2], [2, 1]].map((v) => v.map((q) => q * 0.36 * DISC));   // five parts of the disc; no two in one upright or level line, so an edge covers them one by one
 export const STEP = 0.25, GRAZE = Math.sin(5 * D);
export function faces(stones, step = STEP, rise = step) {   // step along the face, rise up the face

  const X = [], Y = [], Z = [], N = [], A = [], K = [];
  stones.forEach((s, k) => { const P = s.poly, n = P.length; let a = 0; for (let i = 0; i < n; i++) { const q = P[(i + 1) % n]; a += P[i][0] * q[1] - q[0] * P[i][1]; } const sg = a > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 0.02) continue; const nx = (q[1] - p[1]) / l * sg, nz = -(q[0] - p[0]) / l * sg, u = Math.max(1, Math.round(l / step)), y0 = Math.max(s.y0, Math.min(groundY(...p), groundY(...q))), h = s.y1 - y0, v = Math.max(1, Math.round(h / rise));
      for (let b = 0; b < u; b++) for (let c = 0; c < v; c++) { const t = (b + 0.5) / u; X.push(p[0] + (q[0] - p[0]) * t + nx * 0.01); Z.push(p[1] + (q[1] - p[1]) * t + nz * 0.01); Y.push(y0 + h * (c + 0.5) / v); N.push(nx, nz); A.push(l * h / u / v); K.push(k); } }
    if (s.set === 'altar') { const xs = P.map((p) => p[0]), zs = P.map((p) => p[1]), q = prepare([s])[0].N, inside = (x, z) => { for (let i = 0; i < q.length; i += 3) if (q[i] * x + q[i + 1] * z > q[i + 2]) return false; return true; }; for (let x = Math.min(...xs); x < Math.max(...xs); x += step) for (let z = Math.min(...zs); z < Math.max(...zs); z += step) if (inside(x, z)) { X.push(x); Y.push(s.y1 + 0.01); Z.push(z); N.push(0, 0); A.push(step * step); K.push(k); } } });
  return { n: X.length, X: Float64Array.from(X), Y: Float64Array.from(Y), Z: Float64Array.from(Z), N: Float64Array.from(N), A: Float64Array.from(A), K: Int16Array.from(K), stones };
}
// light that only grazes a face (under 5°) counts as half-shadow, never as lit: at most 3 of 5
// S = prepare(stones). A quick way through: for each part of the disc, stones are sorted by their place across the light
export function lit(S, F, az, el, out = new Uint8Array(F.n)) {
  out.fill(0); const ce = Math.cos(el * D), sx = Math.sin(az * D) * ce, sz = -Math.cos(az * D) * ce, up = Math.sin(el * D);
  for (const [da, de] of RAYS) { const a = az + da / ce, dx = Math.sin(a * D), dz = -Math.cos(a * D), t = tan(el + de), W = 0.1, O = 1000, L = new Array(2 * O); S.forEach((s, i) => { const m = s.cz * dx - s.cx * dz; for (let c = Math.floor((m - s.r) / W); c <= Math.floor((m + s.r) / W); c++) if (c > -O && c < O) (L[c + O] ??= []).push(s); });
    for (let i = 0; i < F.n; i++) { const nx = F.N[2 * i], nz = F.N[2 * i + 1], face = nx || nz ? nx * sx + nz * sz : up; if (face < 0.001) continue; const cap = !(nx || nz) || face >= GRAZE ? 5 : 3; const x = F.X[i], y = F.Y[i], z = F.Z[i], C = L[Math.floor((z * dx - x * dz) / W) + O]; let free = true;
      if (C) for (const s of C) { const N = s.N; let p = 1e-3, q = 1e9, ok = true; for (let j = 0; j < N.length; j += 3) { const den = N[j] * dx + N[j + 1] * dz, num = N[j + 2] - N[j] * x - N[j + 1] * z; if (Math.abs(den) < 1e-12) { if (num < 0) { ok = false; break; } } else { const u = num / den; if (den > 0) { if (u < q) q = u; } else if (u > p) p = u; if (p >= q) { ok = false; break; } } } if (!ok) continue; if (Math.max(y + p * t, y + q * t) > s.y0 && Math.min(y + p * t, y + q * t) < s.y1) { free = false; break; } }
      if (free && out[i] < cap) out[i]++; } }
  return out;
}
export const LIT = 4, DARK = 1;
// lit area per stone, m²
export function areas(F, L) { const a = new Float64Array(F.stones.length); for (let i = 0; i < F.n; i++) if (L[i] >= LIT) a[F.K[i]] += F.A[i]; return a; }
// the largest area on one stone that changed from lit to dark or back
export function change(F, P, Q, enough = 1e9) { const a = new Float64Array(F.stones.length); let m = 0, k = -1; for (let i = 0; i < F.n; i++) if ((P[i] >= LIT && Q[i] <= DARK) || (P[i] <= DARK && Q[i] >= LIT)) { const v = (a[F.K[i]] += F.A[i]); if (v > m) { m = v; k = F.K[i]; if (m >= enough) break; } } return { area: m, stone: k }; }
// how many metres across the light passes the whole monument without touching an upright
export function clearWidth(S, az, step = 0.05) { const dx = Math.sin(az * D), dz = -Math.cos(az * D), I = []; for (const s of S) { if (s.y0 > 1.5 || s.y1 < 1.6) continue; const M = corners(s).map(([x, z]) => z * dx - x * dz); I.push([Math.min(...M), Math.max(...M)]); } let n = 0; for (let v = -15.9; v < 15.9; v += step) if (!I.some(([a, b]) => v > a && v < b)) n++; return n * step; }
const corners = (s) => (s.poly ??= (() => { throw new Error('clearWidth needs outlines: use ready()'); })());
export const ready = (stones) => { const S = prepare(stones), by = new Map(stones.map((s) => [s.id, s.poly])); for (const s of S) s.poly = by.get(s.id); return S; };
export function turned(stones, deg) { const c = Math.cos(deg * D), k = Math.sin(deg * D); return stones.map((s) => ({ ...s, poly: s.poly.map(([x, z]) => [x * c - z * k, x * k + z * c]) })); }
