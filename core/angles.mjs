// The ring as a scale of directions, read on the horizon from one fixed place. Rules: analysis/PREREGISTRATION-2.md.
//   events(years) → every moonrise and moonset; sunDays() → a year of sunrises and sunsets
//   skyline(S, x, z) → what a standing person sees along the horizon, and how well a direction can be read there
import { groundY } from './survey.mjs'; import { bands, tan, EYE } from './sight.mjs'; import { moon, apparent, START, LAT, DISC, OBLIQUITY, INCLINATION } from './moon.mjs'; import { solar, place, refraction, HORIZON } from './sun.mjs';
const r = Math.PI / 180, R2D = 180 / Math.PI, mod = (a, n) => ((a % n) + n) % n, sid = (t) => 280.46061837 + 360.98564736629 * (t - 2451545), wrap = (a) => mod(a + 180, 360) - 180;
// height of the horizon: film notes for NE, SE, SW; the north-west is assumed equal to the south-west
export const horizon = (az) => { const a = mod(az, 360); return a < 180 ? HORIZON.ne + (HORIZON.se - HORIZON.ne) * Math.min(1, Math.max(0, (a - 50) / 80)) : HORIZON.sw; };
const inv = (f, h) => { let g = h; for (let i = 0; i < 12; i++) g -= f(g) - h; return g; };          // seen height → height without air (and parallax)
const hourAt = (decl, g) => { const c = (Math.sin(g * r) - Math.sin(LAT * r) * Math.sin(decl * r)) / (Math.cos(LAT * r) * Math.cos(decl * r)); return Math.abs(c) >= 1 ? null : Math.acos(c) * R2D; };
// degrees the sky turns between moonrise (or moonset) and the Moon due south; the whole disc stands on the horizon
export function riseTurn(decl, side = 1) { let p = 0, q = 170; for (let i = 0; i < 40; i++) { const m = (p + q) / 2, s = place(decl, -side * m); if (apparent(s.geo) > horizon(s.az) + DISC) p = m; else q = m; } return (p + q) / 2; }
export function riseAz(decl, side = 1, dist = 385000) { let az = side > 0 ? 90 : 270; for (let i = 0; i < 6; i++) { const H = hourAt(decl, inv((g) => apparent(g, dist), horizon(az) + DISC)); az = place(decl, -side * H).az; } return az; }
export const LIMIT = OBLIQUITY + INCLINATION, ARCS = [[riseAz(LIMIT), riseAz(-LIMIT)], [riseAz(-LIMIT, -1), riseAz(LIMIT, -1)]];
const sunAt = (jd) => solar((jd - 2440587.5) * 864e5);
export function events(years = 56, jd0 = START) {
  const out = []; let jd = jd0;
  while (jd < jd0 + years * 365.25) { for (let i = 0; i < 4; i++) jd += wrap(moon(jd).ra - sid(jd)) / 347.8;
    for (const side of [1, -1]) { let t = jd - side * 0.25, m, az = side > 0 ? 90 : 270; for (let i = 0; i < 7; i++) { m = moon(t); const H = hourAt(m.decl, inv((g) => apparent(g, m.dist), horizon(az) + DISC)); az = place(m.decl, -side * H).az; t += wrap(-side * H - wrap(sid(t) - m.ra)) / 347.8; }
      const s = sunAt(t), dark = place(s.decl, wrap(sid(t) - s.ra)).geo < -0.5; out.push({ t: (t - jd0) / 365.25, side, az, decl: m.decl, dark }); }
    jd += 1.035; }
  return out;
}
export function sunDays(jd0 = START, days = 365) { const out = []; for (let d = 0; d < days; d++) for (const side of [1, -1]) { let az = side > 0 ? 90 : 270, decl; const noon = Math.round(jd0) + d - wrap(sid(Math.round(jd0) + d) - sunAt(jd0 + d).ra) / 360; for (let i = 0; i < 6; i++) { const H0 = hourAt(decl ?? sunAt(noon).decl, inv((g) => g + refraction(g), horizon(az) + DISC)); decl = sunAt(noon - side * H0 / 360).decl; const H = hourAt(decl, inv((g) => g + refraction(g), horizon(az) + DISC)); az = place(decl, -side * H).az; } out.push({ t: d / 365.25, side, az, decl, dark: true }); } return out; }
export const NEAR = 0.1, HEAD = 0.02, ROUGH = 0.01, JUDGE = 0.03, STEP = 0.05;
export function skyline(S, x, z, step = STEP) {
  const n = Math.round(360 / step), id = new Int16Array(n).fill(-1), ye = groundY(x, z) + EYE;
  for (let i = 0; i < n; i++) { const az = (i + 0.5) * step, t = tan(horizon(az) + DISC), B = bands(S, x, z, ye, az); let d = 1e9; for (let k = 0; k < B.length; k += 3) if (B[k] < t && B[k + 1] > t) { const s = S[B[k + 2]], q = Math.hypot(s.cx - x, s.cz - z); if (q < d) { d = q; id[i] = B[k + 2]; } } }
  const edges = []; for (let i = 0; i < n; i++) { const j = (i + 1) % n; if ((id[i] < 0) !== (id[j] < 0)) { const s = S[id[i] < 0 ? id[j] : id[i]]; edges.push({ az: mod((i + 1) * step, 360), d: Math.hypot(s.cx - x, s.cz - z) }); } }
  const sees = (az) => id[Math.floor(mod(az, 360) / step) % n] < 0, err = (az) => { let b = 1e9, d = 14; for (const e of edges) { const a = Math.abs(wrap(az - e.az)); if (a < b) { b = a; d = e.d; } } return Math.hypot(JUDGE, HEAD / d * R2D, ROUGH / d * R2D, NEAR * Math.min(b, 90)); };
  return { sees, err, edges, share: share(sees) };
}
export function share(sees, step = 0.1) { let a = 0, n = 0; for (const [p, q] of ARCS) for (let z = p; z <= q; z += step) { n++; if (sees(z)) a++; } return a / n; }
// counting stones: true direction ↔ place on the scale, where every upright counts as exactly 12° (360/n)
export function scale(centres) { const n = centres.length, c = [...centres].sort((a, b) => a - b), k = 360 / n, X = [], U = []; for (let i = -n; i < 2 * n; i++) { X.push(c[mod(i, n)] + 360 * Math.floor(i / n)); U.push(i * k); }
  const lin = (A, B, v) => { let i = 1; while (i < A.length - 1 && A[i] < v) i++; return B[i - 1] + (B[i] - B[i - 1]) * (v - A[i - 1]) / (A[i] - A[i - 1]); }; return { to: (az) => lin(X, U, az), from: (u) => lin(U, X, u) }; }
// how far from true south one may look before the Moon's height is 0.1° off its highest
export function southTolerance(off = 0.1) { return Math.min(...[LIMIT, OBLIQUITY - INCLINATION, INCLINATION - OBLIQUITY, -LIMIT].map((d) => { const top = place(d, 0).geo; let H = 0; while (top - place(d, H).geo < off) H += 0.005; return Math.abs(place(d, H).az - 180); })); }
// the length of the cycle that fits a log of yearly widths best
const FIT = Array.from({ length: 401 }, (_, i) => 10 + i * 0.05);
export function period(log) { let best = 1e99, at = 0; for (const p of FIT) { const w = 2 * Math.PI / p; let n = 0, c = 0, s = 0, cc = 0, ss = 0, cs = 0, y = 0, yc = 0, ys = 0, yy = 0; for (const [t, v] of log) { const C = Math.cos(w * t), Q = Math.sin(w * t); n++; c += C; s += Q; cc += C * C; ss += Q * Q; cs += C * Q; y += v; yc += v * C; ys += v * Q; yy += v * v; }
    const A = cc - c * c / n, B = cs - c * s / n, D = ss - s * s / n, e = yc - y * c / n, f = ys - y * s / n, det = A * D - B * B, res = yy - y * y / n - (e * (D * e - B * f) + f * (A * f - B * e)) / det; if (res < best) { best = res; at = p; } } return at; }
