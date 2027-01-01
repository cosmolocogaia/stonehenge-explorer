// The night sky of 2500 BC: every star a good eye can see, where it stood then. The catalogue gives the places of the year 2000; since then each
// star has moved a little by itself (Arcturus 2.8°), and the axis of the Earth has turned.   Data: star-data.mjs, made by tools/build-stars.mjs
//   starField()  → { pos, star, n } for the GPU: directions towards the equator and equinox of 2500 BC; colour and magnitude
//   figures()    → the constellations, the one with the brightest star first: [{ name, at, lines: [[direction, …], …] }], the figures of today's star maps
//   GALAXY       → { pole, centre } of the Milky Way
//   turned(sid)  → a function: such a direction → east, up, south at Stonehenge, when the sky has turned by sid degrees
//   circle.equator / ecliptic / galactic (degrees along it) → a direction
import { STARS, FIGURES } from './star-data.mjs'; import { precessed, YEARS, TILT, SITE } from './sun.mjs';
const D = Math.PI / 180, unit = (v) => { const l = Math.hypot(...v); return v.map((q) => q / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const eq = (ra, dec) => [Math.cos(dec * D) * Math.cos(ra * D), Math.cos(dec * D) * Math.sin(ra * D), Math.sin(dec * D)];
// a star of the catalogue, `years` after 2000: a straight line along its motion (thousandths of a second of arc a year, east and north)
export function moved([ra, dec, , , east, north], years = YEARS) { const v = eq(ra, dec), e = [-Math.sin(ra * D), Math.cos(ra * D), 0], n = cross(v, e), k = years / 3.6e6 * D; return unit(v.map((q, i) => q + (e[i] * east + n[i] * north) * k)); }
export const CATALOGUE = STARS.split('\n').map((s) => s.split(' ').map(Number));
const then = CATALOGUE.map((s) => precessed(moved(s))), tint = (bv) => (bv < 0 ? [0.72, 0.83, 1] : bv < 0.4 ? [0.92, 0.95, 1] : bv < 0.9 ? [1, 0.97, 0.9] : bv < 1.4 ? [1, 0.87, 0.7] : [1, 0.76, 0.55]);
export const starField = () => ({ pos: new Float32Array(then.flat()), star: new Float32Array(CATALOGUE.flatMap((s) => [...tint(s[3]), s[2]])), n: then.length });
export const figures = () => [...FIGURES].sort((a, b) => Math.min(...a[3].flat()) - Math.min(...b[3].flat())).map(([name, ra, dec, lines]) => ({ name, at: precessed(eq(ra, dec)), lines: lines.map((L) => L.map((i) => then[i])) }));
export const GALAXY = { pole: precessed(eq(192.86, 27.13)), centre: precessed(eq(266.4, -28.94)) };
const G1 = unit(cross(GALAXY.pole, cross(GALAXY.centre, GALAXY.pole))), G2 = cross(GALAXY.pole, G1);
export const circle = { equator: (a) => eq(a, 0), ecliptic: (a) => [Math.cos(a * D), Math.sin(a * D) * Math.cos(TILT * D), Math.sin(a * D) * Math.sin(TILT * D)], galactic: (a) => G1.map((v, i) => v * Math.cos(a * D) + G2[i] * Math.sin(a * D)) };
export const skyMatrix = (sid) => { const c = Math.cos(sid * D), s = Math.sin(sid * D), sf = Math.sin(SITE.lat * D), cf = Math.cos(SITE.lat * D); return [-s, cf * c, sf * c, c, cf * s, sf * s, 0, sf, -cf]; };   // columns: equatorial → east, up, south
export const turned = (sid) => { const M = skyMatrix(sid); return (v) => [0, 1, 2].map((i) => M[i] * v[0] + M[3 + i] * v[1] + M[6 + i] * v[2]); };
