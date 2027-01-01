// Lines on the sky of 2500 BC: the constellations, the ecliptic, the celestial equator, the plane of the Milky Way, both through a year, and the Moon's extremes.
//   drawSky(g, C, k, { S, stones, sid, dates, free, text })   C: camera, k: size of a screen dot, sid: how far the sky has turned (degrees)
//   dates(a) → the day of the year on which the sky has turned by a degrees at the hour shown, or null (then no dates are written)
//   S.names, S.dates: whether the names and the dates are written; S.width: how wide the lines are, 1 = as they were drawn at first
// Everything is drawn on a canvas of its own, only above the horizon. Then the outline of every stone is cut out, as in compass.mjs.
import { projectDir, dirOf, D2R } from '../core/scene.mjs'; import { TILT, place as standing } from '../core/sun.mjs'; import { figures, circle, turned, eq, GALAXY } from '../core/stars.mjs'; import { KEYS, apparent, DISC } from '../core/moon.mjs'; import { riseAz } from '../core/angles.mjs'; import { hull, outline } from './compass.mjs';
export const COLOR = { ecliptic: '#ffcf7a', equator: '#6fd3ff', galaxy: '#e3a6ff', figure: '#a9bff0', year: '#ff9d3c', galaxyYear: '#c07bff', moon: '#dfe9ff', grid: '#8fd6b8', meridian: '#ff9a8f' }, LAND = 0.45;   // LAND: how high the far hills reach (degrees)
const FIG = figures(), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (v) => { const l = Math.hypot(...v); return v.map((q) => q / l); }, steps = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(360 * i / n));
const CIRCLES = { equator: steps(240, circle.equator), ecliptic: steps(240, circle.ecliptic), galaxy: steps(240, circle.galactic) };
// a great circle through a year: it is drawn every 15° of the sky's turn, about two weeks apart, from one of its extremes on. Between them the
// circles fill a band round the celestial equator, as wide as the circle is tilted to it: 24° each way for the ecliptic, 40° for the galactic plane (63° today)
const COLS = 90, band = (from, to, rows) => Array.from({ length: rows + 1 }, (_, r) => steps(COLS, (a) => turned(0)(eq(a, from + (to - from) * r / rows))));
const POLE = { ra: Math.atan2(GALAXY.pole[1], GALAXY.pole[0]) / D2R, dec: Math.asin(GALAXY.pole[2]) / D2R };
const YEARS = [   // high: how far the sky has turned when the circle stands highest in the south
  { flag: 'yearBand', name: 'ecliptic', color: COLOR.year, ink: '#ffcf9e', high: 90, fill: 0.17, tilt: TILT, rows: 8 }, { flag: 'galaxyYear', name: 'galaxy', color: COLOR.galaxyYear, ink: '#ecd8ff', high: POLE.ra + 180, fill: 0.1, tilt: 90 - POLE.dec, rows: 18 },
].map((y) => ({ ...y, band: band(-y.tilt, y.tilt, y.rows), lines: Array.from({ length: 24 }, (_, i) => ({ sid: y.high + i * 15, main: i % 6 === 0, pts: CIRCLES[y.name].map(turned(y.high + i * 15)) })) }));
export const EXTREME = YEARS.map((y) => ({ name: y.name, high: y.high, tilt: y.tilt, lines: y.lines }));
// the Moon's way across the sky at its four extremes, as seen from the ground; and the two bands in which its furthest points of each month wander in 18.6 years
const way = (decl) => steps(240, (a) => { const p = standing(decl, a - 180); return dirOf(p.az, apparent(p.geo)); });
export const MOONS = KEYS.map((q) => ({ ...q, major: q.name.startsWith('major'), pts: way(q.decl), rise: riseAz(q.decl, 1), set: riseAz(q.decl, -1) })), WANDER = [[KEYS[1].decl, KEYS[0].decl], [KEYS[3].decl, KEYS[2].decl]].map(([a, b]) => Array.from({ length: 4 }, (_, r) => way(a + (b - a) * r / 3)));

// the outline of an upright stone as directions from the eye, in order; none when the eye is inside it
export function silhouette(eye, s) {
  const P = s.poly, n = P.length; let A = 0; P.forEach((p, i) => { const q = P[(i + 1) % n]; A += p[0] * q[1] - q[0] * p[1]; }); let far = 1e-4, f = null;
  const side = (d, v) => { if (d > far) { far = d; f = v; } }; side(eye[1] - s.y1, [0, -1, 0]); side(s.y0 - eye[1], [0, 1, 0]);
  P.forEach((p, i) => { const q = P[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) * Math.sign(A), x = (q[1] - p[1]) / l, z = -(q[0] - p[0]) / l; side((eye[0] - p[0]) * x + (eye[2] - p[1]) * z, [-x, 0, -z]); });
  if (!f) return []; const r = Math.abs(f[1]) > 0.5 ? [1, 0, 0] : [f[2], 0, -f[0]], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];   // the eye is outside this face, so all corners lie before it
  return hull(P.flatMap(([x, z]) => [s.y0, s.y1].map((y) => { const d = [x - eye[0], y - eye[1], z - eye[2]], w = dot(d, f); return [dot(d, r) / w, dot(d, u) / w, unit(d)]; }))).map((h) => h[2]);
}
// that outline on the screen; in the stereographic picture its edges are arcs
export function stoneShape(C, s) {
  if (!C.stereo) return outline(C, s); const L = silhouette(C.pos, s), out = [];
  L.forEach((a, i) => { const b = L[(i + 1) % L.length], n = Math.max(1, Math.ceil(Math.acos(Math.min(1, dot(a, b))) / D2R / 3)); for (let j = 0; j < n; j++) { const p = projectDir(C, unit(a.map((v, m) => v + (b[m] - v) * j / n))); if (p) out.push(p); } }); return out;
}

let sheet = null;
// horizontal coordinates: circles of equal height and lines of equal direction, every 10°; the meridian runs from north through the zenith to south
const GRID = [...[10, 20, 30, 40, 50, 60, 70, 80].map((el) => ({ main: el % 30 === 0, pts: steps(120, (a) => dirOf(a, el)) })), ...Array.from({ length: 36 }, (_, i) => ({ main: i % 9 === 0, pts: Array.from({ length: 41 }, (_, j) => dirOf(i * 10, j / 40 * (i % 9 ? i % 3 ? 70 : 80 : 90))) }))], MERIDIAN = Array.from({ length: 181 }, (_, i) => (i <= 90 ? dirOf(0, i) : dirOf(180, 180 - i)));
// the northern poles, towards the equator and equinox of 2500 BC. The southern ones never rise at Stonehenge
export const POLES = [{ name: 'Celestial pole', dir: [0, 0, 1], color: COLOR.equator }, { name: 'Ecliptic pole', dir: eq(270, 90 - TILT), color: COLOR.ecliptic }, { name: 'Galactic pole', dir: GALAXY.pole, color: COLOR.galaxy }];
export function drawSky(g, C, k, { S, stones, sid, dates, free, text }) {
  if (!['constellations', 'ecliptic', 'equator', 'galaxy', 'yearBand', 'galaxyYear', 'moonPaths', 'poles', 'grid', 'meridian'].some((f) => S[f])) return;
  sheet ??= document.createElement('canvas'); if (sheet.width !== C.W || sheet.height !== C.H) { sheet.width = C.W; sheet.height = C.H; }
  const fat = S.width ?? 1, c = sheet.getContext('2d'), turn = turned(sid), at = (d) => projectDir(C, d); c.clearRect(0, 0, C.W, C.H); c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
  // only above the horizon: a circle in the stereographic picture, a level line in the other
  if (C.stereo) c.arc(C.W / 2, C.H / 2, 2 * Math.tan((90 - LAND) / 2 * D2R) / C.X * C.W / 2, 0, 7); else { const pitch = Math.asin(Math.min(1, Math.max(-1, C.f[1]))) / D2R, y = C.H / 2 + Math.tan(Math.min(89.9, Math.max(-89.9, pitch - LAND)) * D2R) / C.X * C.W / 2; c.rect(0, 0, C.W, Math.max(0, y)); } c.clip();
  const line = (pts, color, w, alpha = 1) => {   // a thick line has a dark edge, so that it shows on a bright sky too
    let pen = false; c.beginPath(); for (const d of pts) { const p = at(d); if (!p) { pen = false; continue; } pen ? c.lineTo(...p) : c.moveTo(...p); pen = true; }
    if (w > 1) { c.globalAlpha = 0.4; c.strokeStyle = '#0c100a'; c.lineWidth = (w * fat + 2) * k; c.stroke(); } c.globalAlpha = alpha; c.strokeStyle = color; c.lineWidth = w * fat * k; c.stroke(); c.globalAlpha = 1;
  };
  const fill = (rows, color, alpha) => {
    const Q = rows.map((R) => R.map(at)); c.fillStyle = color; c.globalAlpha = alpha; c.beginPath();
    for (let r = 1; r < Q.length; r++) for (let i = 1; i < Q[r].length; i++) { const q = [Q[r - 1][i - 1], Q[r - 1][i], Q[r][i], Q[r][i - 1]]; if (q.every(Boolean)) { q.forEach((p, j) => (j ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); } } c.fill(); c.globalAlpha = 1;
  };
  if (S.grid) for (const q of GRID) line(q.pts, COLOR.grid, q.main ? 1 : 0.7, q.main ? 0.75 : 0.42); if (S.meridian) line(MERIDIAN, COLOR.meridian, 2);
  for (const y of YEARS) if (S[y.flag]) { fill(y.band, y.color, y.fill); for (const main of [false, true]) for (const q of y.lines) if (q.main === main) line(q.pts, y.color, main ? 2 : 0.9, main ? 0.95 : 0.5); }
  if (S.moonPaths) { for (const w of WANDER) fill(w, COLOR.moon, 0.16); for (const m of MOONS) line(m.pts, COLOR.moon, m.major ? 2.4 : 1.4); }
  if (S.constellations) {   // lines stop a little before their stars, so that the stars stay clear
    c.strokeStyle = COLOR.figure; c.lineWidth = 1.1 * fat * k; c.globalAlpha = 0.62; c.beginPath();
    for (const f of FIG) for (const L of f.lines) { const Q = L.map((v) => at(turn(v))); for (let i = 1; i < Q.length; i++) { const a = Q[i - 1], b = Q[i]; if (!a || !b) continue; const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.min(0.25, 5 * k / Math.max(l, 1)); c.moveTo(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); c.lineTo(b[0] + (a[0] - b[0]) * t, b[1] + (a[1] - b[1]) * t); } }
    c.stroke(); c.globalAlpha = 1;
  }
  const now = (n) => (n === 'ecliptic' && S.yearBand ? '#fff6d6' : n === 'galaxy' && S.galaxyYear ? '#fbeaff' : COLOR[n]);   // over its band of the year, the circle of this moment is nearly white
  for (const n of ['galaxy', 'equator', 'ecliptic']) if (S[n]) line(CIRCLES[n].map(turn), now(n), n === 'ecliptic' ? 2.8 : 1.8);
  const pole = 6 + 1.5 * Math.max(0, fat - 1);   // the ring of a pole grows a little with wide lines, so that it stays open
  if (S.poles) for (const q of POLES) { const p = at(turn(q.dir)); if (!p) continue; for (const [color, w] of [['#0c100a', 2 * fat + 2.6], [q.color, 2 * fat]]) { c.strokeStyle = color; c.lineWidth = w * k; c.beginPath(); c.arc(...p, pole * k, 0, 7); for (const [x, y] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { c.moveTo(p[0] + x * pole * k, p[1] + y * pole * k); c.lineTo(p[0] + x * 2 * pole * k, p[1] + y * 2 * pole * k); } c.stroke(); } c.fillStyle = q.color; c.beginPath(); c.arc(...p, (1.2 + 0.5 * fat) * k, 0, 7); c.fill(); }
  c.restore(); c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; for (const s of stones) { const P = stoneShape(C, s); if (P.length < 3) continue; c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.fill(); } c.restore();
  g.drawImage(sheet, 0, 0);

  // names: first those of the lines, written along them, then the constellations, the brightest first; none over another
  const named = S.names !== false, E = C.box || [0, 0, C.W, C.H], boxes = [], clear = (x, y, w, h) => { const b = [x - w / 2, y - h / 2, x + w / 2, y + h / 2]; if (b[0] < E[0] + 4 * k || b[1] < E[1] + 4 * k || b[2] > E[2] - 4 * k || b[3] > E[3] - 4 * k || boxes.some((q) => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1])) return false; boxes.push(b); return true; };
  const wide = (t, size) => { g.font = `${size}px Optima, Candara, "Gill Sans", sans-serif`; return g.measureText(t).width; }, open = (d, low) => d[1] > Math.sin(low * D2R) && free(C, [0, 1, 2].map((i) => C.pos[i] + d[i] * 500));
  const plate = (x, y, w, h) => { g.fillStyle = 'rgb(12 15 26 / .78)'; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h / 3); g.fill(); };   // a dark ground for words on a band full of lines
  const along = (t, pts, from, color, off = 10, dark = false) => {   // write t on the line, as near as possible to its point number `from`; further off when the line is wide
    off += 1.4 * Math.max(0, fat - 1);
    const size = 13 * k, w = wide(t, size), n = pts.length - 1; for (let i = 0; i <= n / 2; i += 2) for (const j of [from + i, from - i]) { const d = pts[((j % n) + n) % n]; if (!open(d, 5)) continue; const a = at(pts[(((j - 1) % n) + n) % n]), b = at(pts[(((j + 1) % n) + n) % n]), p = at(d); if (!a || !b || !p) continue;
      let q = Math.atan2(b[1] - a[1], b[0] - a[0]); if (Math.cos(q) < 0) q += Math.PI; const x = p[0] + Math.sin(q) * off * k, y = p[1] - Math.cos(q) * off * k; if (!clear(x, y, Math.abs(Math.cos(q)) * w + size, Math.abs(Math.sin(q)) * w + size)) continue; g.save(); g.translate(x, y); g.rotate(q); if (dark) plate(0, 0, w + size * 0.9, size * 1.45); text(t, 0, 0, { size, color }); g.restore(); return; }
  }, place = (lon) => Math.round(lon / 1.5);
  if (S.poles && named) for (const q of POLES) { const d = turn(q.dir), p = at(d), size = 13 * k, w = wide(q.name, size); if (!p || !open(d, 1)) continue; for (const [x, y] of [[0, -8 - 2 * pole - fat], [0, 8 + 2 * pole + fat], [w / 2 / k + 6 + 2 * pole, 0], [-w / 2 / k - 6 - 2 * pole, 0]]) if (clear(p[0] + x * k, p[1] + y * k, w + size, size * 1.4)) { text(q.name, p[0] + x * k, p[1] + y * k, { size, color: q.color }); break; } }
  if (S.meridian && named) along('Meridian', MERIDIAN, 118, COLOR.meridian);
  if (S.moonPaths) for (const m of MOONS) {   // the Moon at its highest, where it rises and where it sets
    if (named) along(`${m.name}, ${m.h.toFixed(1)}°`, m.pts, 120, COLOR.moon, 16, true); g.strokeStyle = '#10140c'; g.fillStyle = COLOR.moon; g.lineWidth = 1.2 * k; const r = Math.max(4.5 * k, DISC * D2R * C.W / 2 / C.X);
    for (const [az, el] of [[180, m.h], [m.rise, 1], [m.set, 1]]) { const d = dirOf(az, el), p = at(d); if (!p || !open(d, 0)) continue; g.beginPath(); g.arc(...p, r, 0, 7); g.fill(); g.stroke(); if (el > 1 || !named) continue; const q = at(dirOf(az, 5)); if (q && clear(...q, wide('000°', 12 * k), 14 * k)) text(`${Math.round(az)}°`, ...q, { size: 12 * k, color: COLOR.moon }); }
  }
  for (const y of YEARS) if (S[y.flag]) for (const [i, word, turn_] of [[0, 'highest', 0], [12, 'lowest', 0], [18, '', -11], [6, '', 11]]) { const q = y.lines[i], says = [named && word, S.dates !== false && dates?.(q.sid)].filter(Boolean).join(', '), top = q.pts.reduce((m, d, n) => (d[1] > q.pts[m][1] ? n : m), 0); if (!says) continue; if (q.pts[top][1] > Math.sin(6 * D2R)) { along(says, q.pts, top + turn_, y.ink, 15, true); continue; }
    const t = named ? `${says}: round the horizon` : says, size = 13 * k; for (let a = 0; a < 360; a += 5) { const d = dirOf(a, 7), p = at(d); if (p && open(d, 5) && clear(...p, wide(t, size), size * 1.4)) { plate(...p, wide(t, size) + size * 0.9, size * 1.45); text(t, ...p, { size, color: y.ink }); break; } } }
  if (S.ecliptic && named) along('Ecliptic', CIRCLES.ecliptic.map(turn), place(sid + 25), now('ecliptic')); if (S.equator && named) along('Celestial equator', CIRCLES.equator.map(turn), place(sid - 35), COLOR.equator);
  if (S.galaxy && named) { const pts = CIRCLES.galaxy.map(turn), top = pts.reduce((m, d, i) => (d[1] > pts[m][1] ? i : m), 0); along('Galactic plane', pts, top + 12, now('galaxy')); }
  if (S.grid && named) { const size = 11 * k, put = (t, d) => { const p = at(d); if (p && open(d, 1) && clear(...p, wide(t, size), size * 1.2)) text(t, ...p, { size, color: '#b9ecd5' }); }; for (const az of [45, 135, 225, 315]) for (let el = 10; el < 90; el += 10) put(`${el}°`, dirOf(az, el)); if (!S.compass || !C.stereo) for (let az = 0; az < 360; az += 30) put(`${az}°`, dirOf(az, 5)); }
  if (S.constellations && named) for (const f of FIG) { const d = turn(f.at); if (!open(d, 4)) continue; const p = at(d), size = 12 * k; if (p && p[0] > 0 && p[1] > 0 && p[0] < C.W && p[1] < C.H && clear(p[0], p[1], wide(f.name, size) + 6 * k, size * 1.3)) text(f.name, p[0], p[1], { size, color: '#c9d6f7' }); }
}
