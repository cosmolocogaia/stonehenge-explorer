// Turns the published plan and the published heights into core/survey-data.mjs.   node tools/build-survey.mjs
// Every stone gets: its outline (convex, at most 8 corners), foot and top, and how we know it:
//   measured       it stands today; outline traced from the plan, height published
//   reconstructed  the stone or its socket survives, but its place, height or size is worked out from its neighbours
//   guessed        nothing of it is left to measure; put there because the ring's pattern asks for it
// Sources: data/SOURCES.md. Metres; x east, y up, z south; 0 = the middle of the ring; y = 0 is the ground there.
import { writeFileSync } from 'node:fs'; import { image } from './lib-image.mjs';
const here = (p) => new URL('../' + p, import.meta.url).pathname, R2D = 180 / Math.PI, D2R = Math.PI / 180;
const { w, h, g } = image(here('data/sources/johnson-stone-plan.jpg'));
const PX = 96, CX = 2120, CY = 2125, NORTH = 0.2;        // pixels per metre (its scale bar), its centre cross, plan north → true north (fit to the aerial outlines)
const DENSITY = 2.4;                                     // t/m³, as the laser-scan report assumes for its weights
export const SLOPE = { e: -0.0101, n: -0.0049 };         // ground, metres per metre to the east and north (terrain tiles, fitted within 17 m)
const ground = (e, n) => SLOPE.e * e + SLOPE.n * n;

// ── outlines ──
const rot = ([e, n]) => { const c = Math.cos(NORTH * D2R), s = Math.sin(NORTH * D2R); return [e * c + n * s, n * c - e * s]; };
const metres = (x, y) => rot([(x - CX) / PX, -(y - CY) / PX]);
const area = (P) => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
const middle = (P) => { let A = 0, x = 0, y = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length], c = p[0] * q[1] - q[0] * p[1]; A += c; x += (p[0] + q[0]) * c; y += (p[1] + q[1]) * c; }); return [x / (3 * A), y / (3 * A)]; };
function hull(P) { P = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = (L) => { const o = []; for (const p of L) { while (o.length > 1 && cr(o.at(-2), o.at(-1), p) <= 0) o.pop(); o.push(p); } return o.slice(0, -1); }; return half(P).concat(half(P.reverse())); }
function simplify(P, n = 8) { P = [...P]; while (P.length > n) { let b = 0, m = 1e9; P.forEach((p, i) => { const a = area([P.at(i - 1), p, P[(i + 1) % P.length]]); if (a < m) { m = a; b = i; } }); P.splice(b, 1); } return P; }   // drop the corner that matters least
const legend = (x, y) => (x < 1300 && y > 3300) || y > 3880;
function pieces(test, min, max) { const L = new Int32Array(w * h), out = []; let n = 0; const st = []; for (let i = 0; i < w * h; i++) { if (L[i] || !test(i) || legend(i % w, (i / w) | 0)) continue; n++; const px = []; st.push(i); L[i] = n; while (st.length) { const p = st.pop(); px.push(p); for (const q of [p - 1, p + 1, p - w, p + w]) if (q >= 0 && q < w * h && !L[q] && test(q)) { L[q] = n; st.push(q); } } if (px.length > min * PX * PX && px.length < max * PX * PX) out.push({ n, px }); } return { L, out }; }
function outline(px, grow = 3) { const ex = new Map(); for (const p of px) { const x = p % w, y = (p / w) | 0, e = ex.get(y) || [1e9, -1]; if (x < e[0]) e[0] = x; if (x > e[1]) e[1] = x; ex.set(y, e); } const pts = []; for (const [y, e] of ex) for (const d of [-grow, grow]) pts.push([e[0] - grow, y + d], [e[1] + grow, y + d]); return hull(pts.map(([x, y]) => metres(x, y))); }
const grey = pieces((i) => Math.abs(g[i] - 128) <= 14, 0.03, 6), white = pieces((i) => g[i] >= 245, 0.3, 6), pale = pieces((i) => g[i] > 196 && g[i] < 238 , 0.04, 1);
const at = (L, e, n, d = 0.75) => L.filter((c) => { const m = c.m || (c.m = middle(outline(c.px))); return Math.hypot(m[0] - e, m[1] - n) < d; });
const polar = (az, r) => [r * Math.sin(az * D2R), r * Math.cos(az * D2R)];
const nearest = (L, e, n) => L.map((c) => [Math.hypot((c.m || (c.m = middle(outline(c.px))))[0] - e, c.m[1] - n), c]).sort((a, b) => a[0] - b[0])[0];

// ── published heights above ground (m) and above-ground weights (t) ──
const HEIGHT = { 1: 3.96, 2: 4.27, 3: 4.16, 4: 4.27, 5: 4.27, 6: 4.19, 7: 3.96, 10: 3.96, 11: 2.74, 16: 4.27, 21: 3.96, 22: 3.81, 23: 3.81, 27: 3.96, 28: 3.96, 29: 3.96, 30: 3.96, 51: 4.98, 52: 5.08, 53: 5.18, 54: 5.18, 56: 6.55, 57: 5.18, 58: 5.18, 60: 5.03 };
const WEIGHT = { 1: 13.08, 2: 19.27, 3: 13.32, 4: 15.98, 5: 13.53, 6: 13.29, 7: 14.32, 10: 16.96, 11: 4.87, 16: 23.52, 21: 11.06, 22: 13.128, 23: 11.8, 27: 12.48, 28: 21.792, 29: 16.68, 30: 18.6, 51: 23.66, 52: 27.69, 53: 18.14, 54: 29.32, 56: 23.06, 57: 27.93, 58: 24.04, 60: 21.62, 152: 11.73, 154: 17.49, 158: 16.56 };
const BLUE = { 31: 1.88, 33: 1.68, 34: 0.97, 37: 1.27, 46: 0.96, 47: 1.45, 49: 1.9, 61: 1.75, 62: 2.03, 63: 2.11, 68: 2.49, 69: 2.59, 70: 2.34 };

const out = [], checks = {}, slotAz = (n) => (49.8 + (n - 0.5) * 12) % 360, round = (v) => Math.round(v * 1000) / 1000;
const add = (s) => { out.push({ ...s, poly: s.poly.map(([e, n]) => [round(e), round(-n)]), y0: round(s.y0), y1: round(s.y1) }); };
const boxAt = ([e, n], az, wid, thk) => { const a = [Math.sin(az * D2R), Math.cos(az * D2R)], b = [a[1], -a[0]]; return [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([i, k]) => [e + a[0] * wid / 2 * i + b[0] * thk / 2 * k, n + a[1] * wid / 2 * i + b[1] * thk / 2 * k]); };
const scaled = (P, k) => { const m = middle(P); return P.map((p) => [m[0] + (p[0] - m[0]) * k, m[1] + (p[1] - m[1]) * k]); };
const long = (P) => { const m = middle(P); let xx = 0, yy = 0, xy = 0; const N = 24; P.forEach((p, i) => { const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); for (let k = 0; k < N; k++) { const a = p[0] + (q[0] - p[0]) * k / N - m[0], b = p[1] + (q[1] - p[1]) * k / N - m[1]; xx += a * a * l; yy += b * b * l; xy += a * b * l; } }); return 90 - 0.5 * Math.atan2(2 * xy, xx - yy) * R2D; };   // azimuth of the long side
// a standing stone: all grey pieces near where it is known to be. Its outline on the plan is its widest; the scan weight gives its mean section, so shrink to that (never below 0.8)
function standing(n, e, m, d) { const P = at(grey.out, e, m, d).flatMap((c) => c.px), full = outline(P), sec = WEIGHT[n] / DENSITY / HEIGHT[n], k = Math.min(1, Math.max(0.8, Math.sqrt(sec / area(full)))); checks[n] = { outline: round(area(full)), fromWeight: round(sec), k: round(k) }; return simplify(scaled(full, k)); }

// ── the ring ── uprights
const ring = {}, STANDS = [1, 2, 3, 4, 5, 6, 7, 10, 11, 16, 21, 22, 23, 27, 28, 29, 30], FALLEN = [8, 9, 12, 14, 15, 19, 25, 26];
for (const n of STANDS) { const [e, m] = polar(slotAz(n) - 0.6, 15.35); ring[n] = { poly: standing(n, e, m, n === 16 ? 1.2 : 1.05), stands: true }; }
for (const n in ring) { const m = middle(ring[n].poly); ring[n].m = m; ring[n].az = (Math.atan2(m[0], m[1]) * R2D + 360) % 360; ring[n].r = Math.hypot(...m); }
const mean = (L) => L.reduce((a, b) => a + b, 0) / L.length, off = mean(STANDS.map((n) => ((ring[n].az - slotAz(n) + 540) % 360) - 180)), R = mean(STANDS.map((n) => ring[n].r));
const jitter = Math.sqrt(mean(STANDS.map((n) => (((ring[n].az - slotAz(n) - off + 540) % 360) - 180) ** 2)));
const undersides = STANDS.filter((n) => n !== 11).map((n) => ground(...ring[n].m) + HEIGHT[n]), UNDER = mean(undersides), LINTEL = 0.8, TOP = UNDER + LINTEL;
for (let n = 1; n <= 30; n++) {
  if (ring[n]) continue; const az = slotAz(n) + off, m = polar(az, R); ring[n] = { m, az, r: R, poly: boxAt(m, az + 90, 1.9, 1.0), stands: false };
}
for (let n = 1; n <= 30; n++) { const s = ring[n], y0 = ground(...s.m);
  const how = s.stands ? (n === 22 || n === 23 ? 'Stands (put up again in the 20th century).' : 'Stands in its original place.') + ' Outline: Johnson plan; height ' + HEIGHT[n] + ' m: Cleal et al. 1995, App. 5.' : FALLEN.includes(n) ? 'Fallen or a fragment. Put back at the even spacing of its neighbours, standard width 1.9 m.' : 'Gone; its socket is known from excavation or parch marks. Placed at the even spacing, standard width 1.9 m.';
  add({ id: `S${n}`, set: 'ring', n, poly: s.poly, y0, y1: n === 11 ? y0 + HEIGHT[11] : UNDER, evidence: s.stands ? 'measured' : 'reconstructed', note: how + (n === 11 ? ' Half-size; its top is probably broken off (Abbott & Anderson-Whymark 2012, cited by Darvill 2022).' : '') }); }
// ── lintels: number n + 100 lies on uprights n−1 and n
const INPLACE = [130, 101, 102, 105, 107, 122];
for (let n = 1; n <= 30; n++) { const a = ring[(n + 28) % 30 + 1], b = ring[n], id = 100 + n; let poly;
  if (INPLACE.includes(id)) { const mid = [(a.m[0] + b.m[0]) / 2, (a.m[1] + b.m[1]) / 2], c = nearest(white.out, ...mid)[1], near = new Map(); for (const p of c.px) for (const q of [7, -7, 7 * w, -7 * w]) { const l = grey.L[p + q]; if (l) near.set(l, (near.get(l) || 0) + 1); } poly = simplify(outline(grey.out.filter((q) => (near.get(q.n) || 0) > 40).reduce((s, q) => s.concat(q.px), [...c.px]))); }
  else { const p = polar(a.az, R - 0.52), q = polar(b.az + (b.az < a.az ? 360 : 0), R - 0.52), r = polar(b.az, R + 0.52), s = polar(a.az, R + 0.52); poly = [p, q, r, s]; }
  const here_ = INPLACE.includes(id); add({ id: `L${id}`, set: 'lintel', n, poly, y0: UNDER, y1: TOP, evidence: here_ ? 'measured' : id === 120 || id === 127 ? 'reconstructed' : 'guessed',
    note: here_ ? 'In place. Outline: Johnson plan. Thickness 0.8 m (published nominal; worn to about 0.6–0.75 m today).' : (id === 111 || id === 112) ? 'Not found. Rests on the short Stone 11, so whether it ever existed is disputed.' : id === 120 || id === 127 ? 'A piece of it lies on the ground; put back on its uprights.' : 'Not found; assumed from the pattern of the ring.' }); }
// ── trilithons ── [uprights, how thick the lintel is and why]
const T = { 51: [8.54, -2.16], 52: [6.66, -4.15], 53: [1.89, -7.06], 54: [-0.43, -8.28], 56: [-7.32, -4.17], 57: [-8.15, 1.12], 58: [-6.82, 3.47], 60: [-1.07, 8.76] }, tri = {};
for (const n in T) { const r = rot(T[n]); tri[n] = { poly: standing(+n, ...r, 1.3), stands: true }; tri[n].m = middle(tri[n].poly); }
{ const a = polar(49.6, 1), b = polar(139.6, 1), m = tri[56].m, u = m[0] * a[0] + m[1] * a[1], v = m[0] * b[0] + m[1] * b[1]; tri[55] = { poly: tri[56].poly.map((p) => { const U = p[0] * a[0] + p[1] * a[1], V = p[0] * b[0] + p[1] * b[1]; return [U * a[0] - V * b[0], U * a[1] - V * b[1]]; }).reverse() }; tri[55].m = middle(tri[55].poly);
  const d = long(tri[60].poly), k = polar(d, 1), s = k[0] > 0 ? -1 : 1; tri[59] = { poly: tri[60].poly.map((p) => [p[0] + k[0] * 2.69 * s, p[1] + k[1] * 2.69 * s]) }; tri[59].m = middle(tri[59].poly); }
[[51, 52, 152], [53, 54, 154], [55, 56, 156], [57, 58, 158], [59, 60, 160]].forEach(([p, q, l], k) => {
  const A = tri[p], B = tri[q], tops = [p, q].filter((n) => HEIGHT[n] && T[n]).map((n) => ground(...tri[n].m) + HEIGHT[n]), under = mean(tops), d = long(hull([...A.poly, ...B.poly])), mid = [(A.m[0] + B.m[0]) / 2, (A.m[1] + B.m[1]) / 2];
  let poly, thick, note; const c = WEIGHT[l] && nearest(white.out, ...mid);
  if (c) { const near = new Map(); for (const z of c[1].px) for (const s of [7, -7, 7 * w, -7 * w]) { const i = grey.L[z + s]; if (i) near.set(i, (near.get(i) || 0) + 1); } poly = simplify(outline(grey.out.filter((z) => (near.get(z.n) || 0) > 40).reduce((s, z) => s.concat(z.px), [...c[1].px]))); thick = WEIGHT[l] / DENSITY / area(poly); note = `In place. Outline: Johnson plan; thickness ${thick.toFixed(2)} m from the scan weight (${WEIGHT[l]} t).`; }
  else { poly = boxAt(mid, d, l === 156 ? 4.6 : 4.5, 1.15); thick = l === 156 ? 0.8 : 0.75; note = 'Fallen; put back. Size from its fragments and its scan weight.'; }
  for (const n of [p, q]) add({ id: `S${n}`, set: 'trilithon', n: k + 1, poly: tri[n].poly, y0: ground(...tri[n].m), y1: under, evidence: tri[n].stands ? 'measured' : 'reconstructed', note: tri[n].stands ? `Stands${n === 57 || n === 58 ? ' (fell 1797, put up again 1958)' : ''}. Outline: Johnson plan; height ${HEIGHT[n]} m: Cleal et al. 1995, App. 5.` : n === 55 ? 'Fallen, broken in two. Mirror image of Stone 56 across the axis.' : 'Fallen in three pieces. Same size as Stone 60, at the usual spacing; its stump is close to there.' });
  add({ id: `L${l}`, set: 'trilithon', n: k + 1, poly, y0: under, y1: under + thick, evidence: c ? 'measured' : 'reconstructed', note });
});
// ── the later arrangement of the bluestones ── (circle and horseshoe; about 2280–2020 BC, not 2500 BC)
const bl = (n, e, m, d) => { const c = nearest(pale.out, ...rot([e, m])); if (c[0] > (d || 0.5)) throw new Error('bluestone ' + n + ' not found, nearest ' + c[0]); return simplify(outline(c[1].px, 2)); };
const Bpos = { 31: polar(56.1, 11.74), 33: polar(115, 12.24), 34: polar(153.1, 11.83), 37: polar(195.7, 11.07), 46: polar(19.4, 12), 47: polar(27.2, 12.13), 49: polar(42.8, 11.77), 61: [7.55, -0.7], 62: polar(132.1, 5.97), 63: polar(148.4, 5.81), 68: polar(249.9, 6.17), 69: polar(279, 6.3), 70: polar(294, 5.91) }, B = [];
for (const n in Bpos) { try { const P = bl(n, ...Bpos[n], 0.7), m = middle(P); B.push({ n: +n, m, P, az: (Math.atan2(m[0], m[1]) * R2D + 360) % 360 }); } catch (e) { console.log(e.message); } }
for (const b of B) add({ id: `B${b.n}`, set: b.n < 50 ? 'blueCircle' : 'blueHorseshoe', n: b.n, poly: b.P, y0: ground(...b.m), y1: ground(...b.m) + BLUE[b.n], evidence: 'measured', note: `Stands. Outline: Johnson plan; height ${BLUE[b.n]} m: Cleal et al. 1995, App. 5.` });
{ let k = 0; for (let i = 0; i < 60; i++) { const az = i * 6 + 1; if (B.some((b) => b.n < 50 && Math.abs(((b.az - az + 540) % 360) - 180) < 3)) continue; const m = polar(az, 11.95); add({ id: `BC${++k}`, set: 'blueCircle', n: k, poly: boxAt(m, az + 90, 0.6, 0.4), y0: ground(...m), y1: ground(...m) + 1.5, evidence: 'guessed', note: 'Place-holder: about 60 stones are estimated for this circle, most are gone or stumps.' }); } }
{ let k = 0; for (let i = 0; i < 19; i++) { const az = 112 + i * (235 / 18), r = 5.95, m = polar(az, r); if (B.some((b) => b.n > 50 && Math.hypot(b.m[0] - m[0], b.m[1] - m[1]) < 0.75)) continue; const y = 2.0 + 0.6 * Math.max(0, Math.cos((az - 229.6) * D2R)); add({ id: `BH${++k}`, set: 'blueHorseshoe', n: k, poly: boxAt(m, az + 90, 0.6, 0.45), y0: ground(...m), y1: ground(...m) + y, evidence: 'guessed', note: 'Place-holder: 19 stones are estimated for this horseshoe.' }); } }
// ── stones further out, for orientation only ──
for (const [n, az, r, dir, L, W, H, ev, note] of [[91, 116.7, 44.97, 124, 2.8, 1.6, 0.6, 'measured', 'Fallen Station Stone; place from the aerial outline.'], [93, 296.5, 42.94, 18, 1.6, 1.2, 1.22, 'measured', 'Standing Station Stone; place from the aerial outline, height Cleal et al. 1995.'], [92, 162.4, 44.8, 60, 1.6, 1.1, 1.2, 'reconstructed', 'Gone; its hole is known. Place: where the directions published by Ruggles 1997 cross, sure to about 1 m. Size assumed.'], [94, 342.95, 41.9, 60, 1.6, 1.1, 1.2, 'reconstructed', 'Gone; its hole was dug in 1978. Place: GPS of its marker (T. Daw), sure to about 1 m. Size assumed.'], [96, 50.8, 77.4, 121, 2.5, 2.2, 4.57, 'measured', 'The Heel Stone. Direction from the aerial outline, distance 77.4 m, height 4.57 m.']]) { const m = polar(az, r); add({ id: `S${n}`, set: n === 96 ? 'heel' : 'station', n, poly: boxAt(m, dir, L, W), y0: ground(...m) * (r > 30 ? 0.6 : 1), y1: ground(...m) * 0.6 + H, evidence: ev, note }); }
{ const m = rot([-1.85, -2.09]); add({ id: 'S80', set: 'altar', n: 80, poly: boxAt(m, 147, 4.9, 1.0), y0: ground(...m), y1: ground(...m) + 0.25, evidence: 'reconstructed', note: 'The Altar Stone, lying as it does today, half buried. Whether it once stood is not known.' }); }

const info = { slope: SLOPE, radius: round(R), under: round(UNDER), top: round(TOP), azOffset: round(off), azScatter: round(jitter), levelScatter: round(Math.sqrt(mean(undersides.map((v) => (v - UNDER) ** 2)))), sigma: { place: 0.12, height: 0.08, turn: 0.3 }, checks };
writeFileSync(here('core/survey-data.mjs'), `// Made by tools/build-survey.mjs — do not edit by hand. Sources: data/SOURCES.md\n// Outlines derived from "Stone Plan" by Anthony Johnson, CC BY 3.0.\nexport const INFO = ${JSON.stringify(info)};\nexport const SURVEY = [\n${out.map((s) => '  ' + JSON.stringify(s)).join(',\n')}\n];\n`);
const by = {}; for (const s of out) (by[s.set] ||= {})[s.evidence] = (by[s.set][s.evidence] || 0) + 1; console.table(by); console.log({ ...info, checks: undefined });
console.log(Object.entries(checks).map(([n, c]) => `${n}: plan ${c.outline} scan ${c.fromWeight} k ${c.k}`).join(' | '));
for (const s of out) if (['L101', 'L152', 'L154', 'L158', 'S11', 'S54', 'L156'].includes(s.id)) console.log(s.id, s.y0, s.y1, area(s.poly).toFixed(2));
console.log('entrance middle', ((ring[30].az + ring[1].az) / 2).toFixed(2));
