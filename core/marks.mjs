// What the stones point at: directions of ring gaps, ring stones and trilithons, and the important directions of the sky.
import { riseAz } from './angles.mjs'; import { OBLIQUITY, INCLINATION, meridian } from './moon.mjs'; import { place, refraction } from './sun.mjs'; import { horizon } from './angles.mjs'; import { DISC, LAT } from './moon.mjs';
const D = Math.PI / 180, mod = (a, n) => ((a % n) + n) % n; export const gapTo = (a, b) => Math.abs(mod(a - b + 180, 360) - 180);
export const mid = (s) => { let A = 0, x = 0, z = 0; const P = s.poly, n = P.length; for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n], c = p[0] * q[1] - q[0] * p[1]; A += c; x += (p[0] + q[0]) * c; z += (p[1] + q[1]) * c; } return [x / 3 / A, z / 3 / A]; };
export const azOf = ([x, z]) => mod(Math.atan2(x, -z) / D, 360);
// the Sun has no parallax: its own rise and set, disc standing on the horizon
export function sunAz(decl, side) { let az = side > 0 ? 90 : 270; for (let i = 0; i < 8; i++) { const h = horizon(az) + DISC; let g = h; for (let k = 0; k < 12; k++) g -= g + refraction(g) - h; const c = (Math.sin(g * D) - Math.sin(LAT * D) * Math.sin(decl * D)) / (Math.cos(LAT * D) * Math.cos(decl * D)); az = place(decl, -side * Math.acos(c) / D).az; } return az; }
const O = OBLIQUITY, I = INCLINATION;
export const SKY = [['Sun', 'midsummer', O], ['Sun', 'midwinter', -O], ['Moon', 'furthest north', O + I], ['Moon', 'furthest south', -O - I], ['Moon', 'minor north', O - I], ['Moon', 'minor south', I - O]].flatMap(([body, name, d]) => [1, -1].map((s) => ({ body, name, event: s > 0 ? 'rise' : 'set', az: body === 'Sun' ? sunAz(d, s) : riseAz(d, s), axis: body === 'Sun' && (d > 0) === (s > 0) })));
export const nearest = (az, list = SKY) => list.reduce((a, b) => (gapTo(b.az, az) < gapTo(a.az, az) ? b : a));
const TRI = [[51, 52], [53, 54], [55, 56], [57, 58], [59, 60]];
export function marks(stones) {
  const by = Object.fromEntries(stones.map((s) => [s.id, s])), st = Array.from({ length: 30 }, (_, i) => mid(by[`S${i + 1}`])), gaps = st.map((p, i) => { const q = st[(i + 1) % 30]; return { name: `${i + 1}-${(i + 1) % 30 + 1}`, p: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] }; }).map((g) => ({ ...g, az: azOf(g.p) }));
  const tri = by.S51 ? TRI.map(([a, b]) => { const p = mid(by[`S${a}`]), q = mid(by[`S${b}`]), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], l = azOf([q[0] - p[0], q[1] - p[1]]); let out = mod(l + 90, 360); if (gapTo(out, azOf(m)) > 90) out = mod(out + 180, 360); const c = gaps.map((g) => ({ ...g, line: azOf([g.p[0] - m[0], g.p[1] - m[1]]) })).reduce((x, y) => (gapTo(y.line, out) < gapTo(x.line, out) ? y : x)); return { name: `${a}-${b}`, slot: m, out, back: mod(out + 180, 360), centre: azOf(m), gap: c.name, line: c.line }; }) : [];
  return { stones: st.map((p, i) => ({ name: `${i + 1}`, az: azOf(p) })), gaps, tri };
}
// where the trilithons aim: a line through the middle of each gate, square to it, towards the inside. The five do not meet in one point; `point` is the
// place nearest to all of them (least squares), `miss` how far each line passes from it. `middle`: the mean of the five gates. Metres, east and south of the ring's centre
export function aim(tri) {
  const L = tri.map((t) => { const d = [Math.sin(t.back * D), -Math.cos(t.back * D)], n = [-d[1], d[0]]; return { name: t.name, slot: t.slot, d, n, c: n[0] * t.slot[0] + n[1] * t.slot[1] }; }), s = (f) => L.reduce((a, l) => a + f(l), 0);
  const a = s((l) => l.n[0] ** 2), b = s((l) => l.n[0] * l.n[1]), c = s((l) => l.n[1] ** 2), e = s((l) => l.n[0] * l.c), f = s((l) => l.n[1] * l.c), q = a * c - b * b, point = [(c * e - b * f) / q, (a * f - b * e) / q];
  return { point, middle: [0, 1].map((i) => s((l) => l.slot[i]) / L.length), lines: L.map((l) => ({ name: l.name, slot: l.slot, d: l.d, miss: Math.abs(l.n[0] * point[0] + l.n[1] * point[1] - l.c) })) };
}
const mean = (L) => L.reduce((a, b) => a + b, 0) / L.length;
export const ringScore = (list, turn = 0, sky = SKY.filter((s) => !s.axis)) => mean(sky.map((s) => Math.min(...list.map((g) => gapTo(g.az + turn, s.az)))));
export const hits = (dirs, turn = 0, tol = 2) => dirs.filter((a) => SKY.some((s) => gapTo(s.az, a + turn) <= tol)).length;
export const pointers = (tri) => { const side = tri.filter((t) => t.name !== '55-56'); return { facing: side.flatMap((t) => [t.out, t.back]), centre: side.map((t) => t.centre), line: side.map((t) => t.line) }; };
const f = (b, n, e) => SKY.find((s) => s.body === b && s.name === n && s.event === e).az;
export const ANGLES = [['obliquity', O], ['Moon’s noon swing, major', 2 * (O + I)], ['Moon’s noon swing, minor', 2 * (O - I)], ['sunrise swing', f('Sun', 'midwinter', 'rise') - f('Sun', 'midsummer', 'rise')], ['moonrise swing, major', f('Moon', 'furthest south', 'rise') - f('Moon', 'furthest north', 'rise')], ['moonrise swing, minor', f('Moon', 'minor south', 'rise') - f('Moon', 'minor north', 'rise')], ['axis to south', 180 - f('Sun', 'midsummer', 'rise')]];
export const off = (angle, n) => { const u = angle / (360 / n); return Math.abs(u - Math.round(u)) * 2; };
export const countScore = (n, list = ANGLES) => mean(list.map(([, a]) => off(a, n)));
