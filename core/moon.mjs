// The Moon of about 2500 BC. The main terms of Meeus, Astronomical Algorithms, ch. 47 (longitude to about 0.05°), put on an equator tilted 23.98°.
//   apparent(geo, dist)  → height seen from the ground: parallax and refraction
//   KEYS / RANGE         → the four standstill heights on the meridian, and the whole range between them
//   transits(years)      → every crossing of the meridian: { t (years), decl, h (apparent), elong (degrees from the Sun) }
import { refraction } from './sun.mjs';
export const LAT = 51.1789, OBLIQUITY = 23.98, INCLINATION = 5.15, DISC = 0.26;   // DISC: half the Moon's width
const r = Math.PI / 180, mod = (a, n) => ((a % n) + n) % n;
export const apparent = (geo, dist = 385000) => { const p = Math.asin(6378.14 / dist) / r; let g = geo; for (let i = 0; i < 4; i++) g = geo - p * Math.cos(g * r); return g + refraction(g); };
export const meridian = (decl, dist) => apparent(90 - LAT + decl, dist);
export const KEYS = [['major high', OBLIQUITY + INCLINATION], ['minor high', OBLIQUITY - INCLINATION], ['minor low', INCLINATION - OBLIQUITY], ['major low', -OBLIQUITY - INCLINATION]].map(([name, decl]) => ({ name, decl, h: meridian(decl) }));
export const RANGE = [KEYS[3].h, KEYS[0].h];
export const SUN_RANGE = [-OBLIQUITY, OBLIQUITY].map((d) => 90 - LAT + d + refraction(90 - LAT + d));
const LON = [[0, 0, 1, 0, 6288774], [2, 0, -1, 0, 1274027], [2, 0, 0, 0, 658314], [0, 0, 2, 0, 213618], [0, 1, 0, 0, -185116], [0, 0, 0, 2, -114332], [2, 0, -2, 0, 58793], [2, -1, -1, 0, 57066], [2, 0, 1, 0, 53322], [2, -1, 0, 0, 45758], [0, 1, -1, 0, -40923], [1, 0, 0, 0, -34720], [0, 1, 1, 0, -30383]];
const LATI = [[0, 0, 0, 1, 5128122], [0, 0, 1, 1, 280602], [0, 0, 1, -1, 277693], [2, 0, 0, -1, 173237], [2, 0, -1, 1, 55413], [2, 0, -1, -1, 46271], [2, 0, 0, 1, 32573], [0, 0, 2, 1, 17198], [2, 0, 1, -1, 9266], [0, 0, 2, -1, 8822], [2, -1, 0, -1, 8216]];
const DIST = [[0, 0, 1, 0, -20905.355], [2, 0, -1, 0, -3699.111], [2, 0, 0, 0, -2955.968], [0, 0, 2, 0, -569.925]];
export function moon(jd) {
  const T = (jd - 2451545) / 36525, L = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T, D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T, M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T * T, A = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T, F = 93.272095 + 483202.0175233 * T - 0.0036539 * T * T;
  const sum = (S, f) => S.reduce((s, [d, m, a, n, c]) => s + c * f((d * D + m * M + a * A + n * F) * r), 0), lam = (L + sum(LON, Math.sin) / 1e6) * r, bet = sum(LATI, Math.sin) / 1e6 * r, e = OBLIQUITY * r, sl = Math.sin(lam);
  const decl = Math.asin(Math.sin(bet) * Math.cos(e) + Math.cos(bet) * Math.sin(e) * sl) / r, ra = mod(Math.atan2(sl * Math.cos(e) - Math.tan(bet) * Math.sin(e), Math.cos(lam)) / r, 360);
  return { decl, ra, dist: 385000.56 + sum(DIST, Math.cos), elong: mod(D, 360), lon: mod(lam / r, 360), lat: bet / r, node: mod(125.04 - 1934.136 * T, 360) };
}
export const START = 1721057.5 - 2500 * 365.25;      // about 2500 BC
export function transits(years = 40, jd0 = START) {
  const out = []; let jd = jd0; const sid = (t) => 280.46061837 + 360.98564736629 * (t - 2451545);
  while (jd < jd0 + years * 365.25) { for (let i = 0; i < 4; i++) { const d = mod(moon(jd).ra - sid(jd) + 180, 360) - 180; jd += d / 347.8; } const m = moon(jd); out.push({ t: (jd - jd0) / 365.25, jd, decl: m.decl, h: meridian(m.decl, m.dist), elong: m.elong }); jd += 1.035; }
  return out;
}
