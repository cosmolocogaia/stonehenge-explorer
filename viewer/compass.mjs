// A compass lying on the ground round the stone ring: a ring of degrees, and in the middle a small rose with 32 winds and a star of 16 points.
//   drawCompass(g, C, k, { stones, gy, strength, free, text, plain })   plain: only N E S W, when other marks write round the ring
//   C: camera, k: size of a screen dot, strength 0…1, minimal: the same degrees and winds in one narrow band beside the stones, without the star
//   drawHorizon(g, C, k, { strength, text, plain, minimal })   the same compass for someone who looks straight up: a ring just outside the horizon
// It is drawn on a canvas of its own. Then the outline of every stone is cut out: a stone always stands between the eye and the ground
// it covers, so this hides exactly what a stone hides. Last, it is laid over the picture as strongly as asked.
import { dirOf, projectDir, D2R } from '../core/scene.mjs';
const NEAR = 0.05, GOLD = '#ffcf7a', PALE = '#fff0cc', DARK = '#2b1c07', PAPER = '#f3eedd', sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const BAND = [17.4, 18.9], NUMBERS = 20.1, TIP = 21.6, LETTER = 23.4, ROSE = 5;   // metres from the centre; the stone ring ends at about 16. ROSE: the rose in the middle
const SLIM = [17.7, 18.4], ROW = 19.2, MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';   // the narrow band, and its row of letters and numbers
export const REACH = LETTER + 1.8, SLIM_REACH = ROW + 1.8;   // how far out the letters go
const WINDS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
// a point in the camera's own axes: right, up, forward
const own = (C, p) => { const d = sub(p, C.pos); return [dot(d, C.r), dot(d, C.u), dot(d, C.f)]; }, flat = (C, q) => [(q[0] / q[2] / C.X + 1) * C.W / 2, C.H / 2 - q[1] / q[2] / C.X * C.W / 2];
const cut = (a, b) => { const t = (NEAR - a[2]) / (b[2] - a[2]); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]; };
// a flat shape → its corners on the screen, without the part behind the eye
export function shape(C, pts) { const q = pts.map((p) => own(C, p)), out = []; q.forEach((a, i) => { const b = q[(i + 1) % q.length]; if (a[2] >= NEAR) out.push(a); if ((a[2] >= NEAR) !== (b[2] >= NEAR)) out.push(cut(a, b)); }); return out.map((v) => flat(C, v)); }
// a straight edge → its two ends on the screen, cut at the eye; null when it lies behind
export function edge(C, a, b) { let p = own(C, a), q = own(C, b); if (p[2] < NEAR && q[2] < NEAR) return null; if (p[2] < NEAR) p = cut(p, q); else if (q[2] < NEAR) q = cut(q, p); return [flat(C, p), flat(C, q)]; }
export function hull(P) { if (P.length < 3) return P; P = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = (L) => { const h = []; for (const p of L) { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (p[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (p[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return [...half(P), ...half(P.reverse())]; }
// the outline of an upright stone on the screen
export function outline(C, s) { const q = s.poly.flatMap(([x, z]) => [own(C, [x, s.y0, z]), own(C, [x, s.y1, z])]), front = q.filter((v) => v[2] >= NEAR), back = q.filter((v) => v[2] < NEAR); if (!front.length) return []; return hull([...front, ...back.flatMap((b) => front.map((a) => cut(b, a)))].map((v) => flat(C, v))); }

let sheet = null;
export function drawCompass(g, C, k, { stones, gy, strength, free, text, plain, minimal }) {
  sheet ??= document.createElement('canvas'); if (sheet.width !== C.W || sheet.height !== C.H) { sheet.width = C.W; sheet.height = C.H; }
  const c = sheet.getContext('2d'); c.clearRect(0, 0, C.W, C.H); c.lineCap = 'round'; c.lineJoin = 'round';
  const at = (a, r) => { const d = dirOf(a, 0), x = d[0] * r, z = d[2] * r; return [x, gy(x, z), z]; }, path = (P) => { P.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); };
  const fill = (pts, color) => { const P = shape(C, pts); if (P.length < 3) return; c.fillStyle = color; c.beginPath(); path(P); c.closePath(); c.fill(); };
  const seg = (a, b) => { const e = edge(C, a, b); if (e) { c.moveTo(...e[0]); c.lineTo(...e[1]); } };
  const lines = (list, color, w) => { c.strokeStyle = color; c.lineWidth = w * k; c.beginPath(); for (const [a, b] of list) seg(a, b); c.stroke(); };
  const circle = (r, color, w) => lines(Array.from({ length: 120 }, (_, i) => [at(i * 3, r), at(i * 3 + 3, r)]), color, w), ray = (a, p, q) => [at(a, p), at(a, q)];
  const room = (a) => { const p = own(C, at(a, BAND[1])), q = own(C, at(a + 1, BAND[1])); if (p[2] < NEAR || q[2] < NEAR) return 0; const s = flat(C, p), t = flat(C, q); return Math.hypot(s[0] - t[0], s[1] - t[1]) / k; };
  if (minimal) quiet(); else rose();
  function quiet() {   // everything hangs from one thin circle: a short line for each degree, longer ones for the fives and the tens
    const [a, b] = SLIM, list = (n, no, l) => Array.from({ length: 360 / n }, (_, i) => i * n).filter((d) => (!no || d % no) && room(d) >= (n === 1 ? 2.2 : 0.7)).map((d) => ray(d, b - (b - a) * l, b));
    for (let d = 0; d < 360; d += 5) fill([at(d, a), at(d + 5, a), at(d + 5, b), at(d, b)], '#14190f80');
    lines(list(1, 5, 0.4), '#f3eeddb3', 0.7); lines(list(5, 10, 0.65), PAPER, 0.9); lines(list(10, 0, 1), PAPER, 1.2); circle(b, PAPER, 1.1); fill([at(-1.5, a - 0.25), at(0, b), at(1.5, a - 0.25)], GOLD);
  }
  function rose() {
  // the ring of degrees: a soft dark band, so that the marks can be read on grass and in shadow
  for (let a = 0; a < 360; a += 5) fill([at(a, BAND[0]), at(a + 5, BAND[0]), at(a + 5, BAND[1]), at(a, BAND[1])], '#14190f70');
  // 32 winds, as long as the rose
  const Z = ROSE / BAND[0], winds = (from, step, p) => Array.from({ length: 360 / step }, (_, i) => ray(from + i * step, p * Z, ROSE));
  lines(winds(5.625, 11.25, 7), '#ffcf7a59', 0.6); lines(winds(11.25, 22.5, 5), '#ffcf7a8c', 0.7); lines(winds(0, 22.5, 0), '#ffcf7abf', 0.8);
  // the star: long points over short ones, each half light and half dark
  for (const [first, step, long, wide] of [[22.5, 45, 7.2, 1.5], [45, 90, 10, 1.9], [0, 90, 14.2, 2.3]]) for (let a = first; a < 360; a += step) { const w = step === 90 ? 45 : 22.5, o = at(0, 0), tip = at(a, long * Z), l = at(a - w, wide * Z), m = at(a + w, wide * Z); fill([o, l, tip], '#ffcf7acc'); fill([o, m, tip], '#2b1c07b8'); lines([[l, tip], [tip, m], [o, tip]], GOLD, 0.7); }
  circle(5.2 * Z, '#ffcf7a99', 0.7); circle(BAND[0], GOLD, 1.5); circle(BAND[1], GOLD, 1.5); circle(BAND[1] + 0.35, '#ffcf7a99', 0.8);
  // degrees: every one where there is room, then fives and tens
  const one = [], five = [], ten = [];
  for (let a = 0; a < 360; a++) { const t = a % 10 === 0 ? ten : a % 5 === 0 ? five : one; if (t === one && room(a) < 3) continue; if (t === five && room(a) < 0.7) continue; t.push(ray(a, t === ten ? BAND[0] : t === five ? 17.95 : 18.4, BAND[1])); }
  lines(one, '#ffe3aacc', 0.8); lines(five, PALE, 1.1); lines(ten, PALE, 1.6);
  // four arrow heads outside the ring; north is larger
  for (const a of [0, 90, 180, 270]) { const r = a ? 20.4 : TIP, h = a ? 1.4 : 3, b = BAND[1] + 0.35; fill([at(a - h, b), at(a, r), at(a, b)], a ? '#ffcf7acc' : GOLD); fill([at(a + h, b), at(a, r), at(a, b)], a ? '#2b1c07b8' : DARK); lines([[at(a - h, b), at(a, r)], [at(a, r), at(a + h, b)]], GOLD, 1); }
  }
  c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; for (const s of stones) { const P = outline(C, s); if (P.length < 3) continue; c.beginPath(); path(P); c.closePath(); c.fill(); } c.restore();
  g.save(); g.globalAlpha = strength; g.drawImage(sheet, 0, 0); g.globalAlpha = Math.min(1, strength * 1.35);   // small letters need a little more
  const say = (t, a, r, size, color, font) => { const p = at(a, r), q = own(C, p); if (q[2] < NEAR || !free(C, p)) return; const s = flat(C, q); text(t, s[0], s[1], { size: size * k, color, font }); };
  if (minimal) {   // letters and numbers in one row, further out where the picture is small, so that they do not touch the band
    const row = (a) => Math.min(ROW + 1.6, Math.max(ROW, SLIM[1] + 13 * SLIM[1] * D2R / Math.max(0.1, room(a))));
    WINDS.forEach((n, i) => { const main = i % 2 === 0; if (main || (!plain && room(i * 45) > 1.8)) say(n, i * 45, row(i * 45), i ? (main ? 13 : 11) : 14, i ? PAPER : GOLD, MONO); });
    if (!plain) for (let a = 10; a < 360; a += 10) if (a % 90 && room(a) >= (a % 30 ? 2.8 : 1.1)) say(`${a}`, a, row(a), 10.5, PAPER, MONO); g.restore(); return;
  }
  WINDS.forEach((n, i) => { if (i % 2 === 0) say(n, i * 45, LETTER, i ? 21 : 26, GOLD); else if (!plain) say(n, i * 45, 21.6, 14, PALE); });
  if (!plain) for (let a = 10; a < 360; a += 10) { const n = room(a); if (a % 45 === 0 || n < (a % 30 ? 3.4 : 1.1)) continue; say(`${a}°`, a, NUMBERS, 13, PALE); }
  g.restore();
}
// looking straight up, the ground is edge-on: the ring of degrees stands round the horizon instead. East is on the left when north is at the top, as on a star map
const RIM = [-1.2, -4.6], EDGE = -6.8, SIGN = -11;   // degrees below the horizon: the band, the numbers, the letters
export function drawHorizon(g, C, k, { strength, text, plain, minimal }) {
  const at = (a, el) => projectDir(C, dirOf(a, el)), r = (el) => 2 * Math.tan((90 - el) / 2 * D2R) / C.X * C.W / 2, X = C.W / 2, Y = C.H / 2, tri = (P, color) => { g.fillStyle = color; g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); };
  const room = Math.PI * r(0) / 180 / k, ring = (el, w) => { g.lineWidth = w * k; g.beginPath(); g.arc(X, Y, r(el), 0, 7); g.stroke(); }, tick = (list, el, color, w) => { g.strokeStyle = color; g.lineWidth = w * k; g.beginPath(); for (const a of list) { g.moveTo(...at(a, el)); g.lineTo(...at(a, RIM[1])); } g.stroke(); }, every = (n, no) => Array.from({ length: 360 / n }, (_, i) => i * n).filter((a) => !no || a % no);
  if (minimal) {   // the same in one narrow band
    const [a, b] = [-0.8, -2.7], mark = (list, l, color, w) => { g.strokeStyle = color; g.lineWidth = w * k; g.beginPath(); for (const d of list) { g.moveTo(...at(d, a)); g.lineTo(...at(d, a + (b - a) * l)); } g.stroke(); };
    g.save(); g.globalAlpha = strength; g.lineCap = 'butt'; g.fillStyle = '#14190f99'; g.beginPath(); g.arc(X, Y, r(b), 0, 7); g.arc(X, Y, r(a), 7, 0, true); g.fill('evenodd');
    if (room > 2.2) mark(every(1, 5), 0.4, '#f3eeddb3', 0.7); mark(every(5, 10), 0.65, PAPER, 0.9); mark(every(10), 1, PAPER, 1.2); g.strokeStyle = PAPER; ring(a, 1.1); tri([at(-1.4, a), at(0, b - 0.5), at(1.4, a)], GOLD);
    g.strokeStyle = PAPER; g.lineWidth = k; g.beginPath(); g.moveTo(X - 5 * k, Y); g.lineTo(X + 5 * k, Y); g.moveTo(X, Y - 5 * k); g.lineTo(X, Y + 5 * k); g.stroke();   // the zenith
    const out = (d) => { const p = at(d, b), l = Math.hypot(p[0] - X, p[1] - Y), m = 1 + 12 * k / l; return [X + (p[0] - X) * m, Y + (p[1] - Y) * m]; };   // the row of words: always as far from the band, however large the circle is
    g.globalAlpha = Math.min(1, strength * 1.35); WINDS.forEach((n, i) => { const main = i % 2 === 0; if (main || !plain) text(n, ...out(i * 45), { size: (i ? (main ? 13 : 11) : 14) * k, color: i ? PAPER : GOLD, font: MONO }); });
    if (!plain) for (let d = 10; d < 360; d += 10) if (d % 90 && (room > 2.9 || d % 30 === 0)) text(`${d}`, ...out(d), { size: 10.5 * k, color: PAPER, font: MONO }); g.restore(); return;
  }
  g.save(); g.globalAlpha = strength; g.lineCap = 'butt'; g.fillStyle = '#14190fb0'; g.beginPath(); g.arc(X, Y, r(RIM[1]), 0, 7); g.arc(X, Y, r(RIM[0]), 7, 0, true); g.fill('evenodd'); g.strokeStyle = GOLD; ring(RIM[0], 1.5); ring(RIM[1], 1.5);
  if (room > 3) tick(every(1, 5), -3.6, '#ffe3aacc', 0.8); tick(every(5, 10), -2.8, PALE, 1.1); tick(every(10), RIM[0], PALE, 1.6);
  for (const a of [0, 90, 180, 270]) { const h = a ? 1.6 : 2.6, tip = a ? -6.6 : -8; tri([at(a - h, RIM[1]), at(a, tip), at(a, RIM[1])], GOLD); tri([at(a + h, RIM[1]), at(a, tip), at(a, RIM[1])], a ? '#7d5c22' : DARK); g.strokeStyle = GOLD; g.lineWidth = k; g.beginPath(); g.moveTo(...at(a - h, RIM[1])); g.lineTo(...at(a, tip)); g.lineTo(...at(a + h, RIM[1])); g.stroke(); }
  g.strokeStyle = GOLD; g.lineWidth = 1.2 * k; g.beginPath(); g.moveTo(X - 7 * k, Y); g.lineTo(X + 7 * k, Y); g.moveTo(X, Y - 7 * k); g.lineTo(X, Y + 7 * k); g.stroke();   // the zenith
  g.globalAlpha = Math.min(1, strength * 1.35); WINDS.forEach((n, i) => { const main = i % 2 === 0; if (main || !plain) text(n, ...at(i * 45, main ? SIGN : EDGE - 1), { size: (main ? (i ? 20 : 25) : 14) * k, color: main ? GOLD : PALE }); });
  if (!plain) for (let a = 10; a < 360; a += 10) if (a % 45 && (room > 3 || a % 30 === 0)) text(`${a}°`, ...at(a, EDGE), { size: 12 * k, color: PALE }); g.restore();
}
