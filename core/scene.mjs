// Stonehenge film — the monument's geometry, one source for the picture (layers/world.mjs), the notes on it (layers/notes.mjs) and the
// tests. Units: metres. x = east, y = up, z = south, 0 = the middle of the sarsen ring, on the ground. README: measured / computed / chosen.
export const D2R = Math.PI / 180;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, v) => { const u = clamp((v - a) / (b - a || 1e-9)); return u * u * (3 - 2 * u); };
export const dirOf = (az, el = 0) => { const a = az * D2R, e = el * D2R; return [Math.cos(e) * Math.sin(a), Math.sin(e), -Math.cos(e) * Math.cos(a)]; };

export const AXIS = 49.8;                                  // degrees from north, ±0.2 (Ruggles & Chadburn, Sighting the Sun: technical data)
export const RING = { r: 15.4, n: 30, width: 1.95, thick: 1.1, height: 4.1, lintel: 0.8, gap: 1.38 };   // gap: the entrance, between stones 30 and 1 (Darvill 2022)
export const TOP = RING.height + RING.lintel;              // the ring's top edge, 4.9 m
export const HEEL = { r: 77.4, az: 51.0, h: 4.7 };         // distance, direction, height
export const STATION = { u: 16.5, v: 40 };                 // half the rectangle: 33 m along the axis, 80 m across it
export const SLOT = 0.5;                                   // between the two uprights of the great trilithon
// u along the axis (+ north-east), v across it (+ south-east) → x, z
export const at = (u, v, y = 0) => { const a = dirOf(AXIS), b = dirOf(AXIS + 90); return [a[0] * u + b[0] * v, y, a[2] * u + b[2] * v]; };

// ── the stones ── { id, set, n, c: middle, w: direction of the width (azimuth), h: half width / height / thickness, tilt, seed, rough, boulder }
const width = (i) => (i === 11 ? 1.1 : i === 21 ? 1.5 : RING.width);
// ring uprights: the entrance gap is 1.38 m, the others share what is left (about 1.29 m)
export const UPRIGHTS = (() => {
  const all = 2 * Math.PI * RING.r, stones = Array.from({ length: 30 }, (_, i) => width(i + 1)), rest = (all - RING.gap - stones.reduce((a, b) => a + b, 0)) / 29, out = [];
  let s = RING.gap / 2;
  for (let i = 0; i < 30; i++) { s += stones[i] / 2; out.push({ n: i + 1, az: AXIS + (s / RING.r) / D2R, w: stones[i], gap: rest }); s += stones[i] / 2 + rest; }
  return out;
})();
// the middle of the gap after stone n (n = 30: the entrance)
export const gapAz = (n) => { const a = UPRIGHTS[(n + 29) % 30], b = UPRIGHTS[n % 30]; if (n % 30 === 0) return AXIS; return (a.az + b.az) / 2; };
// the five trilithons, from the north-east round to the south-west and back: middle (u, v), direction, height of the top, width of an upright
export const TRILITHONS = [
  { id: 'T51', nums: [51, 52], u: 4.1, v: 6.9, turn: 4, top: 6.1, w: 2.15 }, { id: 'T53', nums: [53, 54], u: -3.7, v: 6.6, turn: 14, top: 6.6, w: 2.3 }, { id: 'T55', nums: [55, 56], u: -8.0, v: 0, turn: 90, top: 7.3, w: 2.35 },
  { id: 'T57', nums: [57, 58], u: -3.7, v: -6.6, turn: -14, top: 6.6, w: 2.3 }, { id: 'T59', nums: [59, 60], u: 4.1, v: -6.9, turn: -4, top: 6.1, w: 2.15 },
];
const fr = (x) => x - Math.floor(x);
export const STONES = (() => {
  const S = [], add = (o) => S.push({ tilt: 0, rough: 1, boulder: 0, seed: fr(S.length * 0.6180339 + 0.31) * 19 + 1, order: 0, ...o, i: S.length });
  for (const u of UPRIGHTS) { const d = dirOf(u.az), ax = [1, 30, 15, 16].includes(u.n); add({ id: `S${u.n}`, set: 'ring', n: u.n, order: (u.n - 1) / 30, c: [d[0] * RING.r, (RING.height - 0.1) / 2, d[2] * RING.r], w: u.az + 90, h: [u.w / 2, (RING.height + 0.1) / 2, (u.n === 11 ? 0.8 : RING.thick) / 2], rough: ax ? 0.45 : 1 }); }
  for (let i = 0; i < 30; i++) { const a = UPRIGHTS[(i + 29) % 30].az - (i === 0 ? 360 : 0), b = UPRIGHTS[i].az, m = (a + b) / 2, d = dirOf(m), len = 2 * RING.r * Math.sin(((b - a) / 2) * D2R) + 0.10;
    add({ id: `L${i || 30}`, set: 'lintel', n: i || 30, order: i / 30, c: [d[0] * (RING.r - 0.02), RING.height + RING.lintel / 2 - 0.02, d[2] * (RING.r - 0.02)], w: m + 90, h: [len / 2, RING.lintel / 2 + 0.02, 0.50], rough: 0.55 }); }
  TRILITHONS.forEach((t, k) => {
    const dir = AXIS + t.turn, d = dirOf(dir), m = at(t.u, t.v), lin = 0.95, up = t.top - lin, off = (t.w + (k === 2 ? SLOT : 0.55)) / 2;
    [-1, 1].forEach((s, j) => add({ id: `S${t.nums[j]}`, set: 'trilithon', n: k + 1, order: k / 5, c: [m[0] + d[0] * off * s, (up - 0.1) / 2, m[2] + d[2] * off * s], w: dir, h: [t.w / 2, (up + 0.1) / 2, 0.62], rough: k === 2 ? 0.4 : 0.9 }));
    add({ id: `L${t.nums[0]}`, set: 'trilithon', n: k + 1, order: k / 5 + 0.1, c: [m[0], up + lin / 2 - 0.03, m[2]], w: dir, h: [t.w + 0.30, lin / 2 + 0.03, 0.62], rough: 0.7 });
  });
  { const m = at(-2.7, 0); add({ id: 'S80', set: 'altar', n: 1, order: 0.9, c: [m[0], 0.2, m[2]], w: AXIS + 90, h: [2.45, 0.27, 0.5], rough: 0.5 }); }
  [[1, 1, 91], [-1, 1, 92], [-1, -1, 93], [1, -1, 94]].forEach(([a, b, n], k) => { const m = at(STATION.u * a, STATION.v * b); add({ id: `S${n}`, set: 'station', n: k + 1, order: k / 4, c: [m[0], 0.62, m[2]], w: 30 + 71 * k, h: [0.85, 0.80, 0.62], boulder: 1 }); });
  { const m = dirOf(HEEL.az); add({ id: 'S96', set: 'heel', n: 1, order: 0, c: [m[0] * HEEL.r, 2.2, m[2] * HEEL.r], w: 121, h: [1.22, 2.55, 1.05], tilt: 10, boulder: 1 }); }
  return S;
})();
export const byId = Object.fromEntries(STONES.map((s) => [s.id, s]));
// a stone's own axes: width, up, thickness (unit vectors; the Heel Stone leans towards the ring)
export function frame(s) {
  const x = dirOf(s.w), z0 = [-x[2], 0, x[0]], t = (s.tilt || 0) * D2R, c = Math.cos(t), k = Math.sin(t), y = [z0[0] * k, c, z0[2] * k];
  return { x, y, z: [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]] };
}
// the eight corners of a stone's box: 4 at the foot, 4 on top
export function box(s) { const f = frame(s), [a, b, c] = s.h; return [-1, 1].flatMap((j) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, k]) => [0, 1, 2].map((q) => s.c[q] + f.x[q] * a * i + f.y[q] * b * j + f.z[q] * c * k))); }

// a tree of boxes for the ray tracer, laid out for a walk without a stack: a hit goes to the next node, a miss jumps to `skip`
export function tree(margin = 0.16) {
  const B = STONES.map((s) => { const q = box(s); return { i: s.i, lo: [0, 1, 2].map((k) => Math.min(...q.map((v) => v[k])) - margin), hi: [0, 1, 2].map((k) => Math.max(...q.map((v) => v[k])) + margin), c: s.c }; });
  const N = [], build = (L) => {
    const me = { lo: [0, 1, 2].map((k) => Math.min(...L.map((b) => b.lo[k]))), hi: [0, 1, 2].map((k) => Math.max(...L.map((b) => b.hi[k]))), leaf: L.length === 1 ? L[0].i : -1, skip: 0 }; N.push(me);
    if (L.length > 1) { const cs = [0, 2].map((k) => { const v = L.map((b) => b.c[k]); return Math.max(...v) - Math.min(...v); }), k = cs[0] > cs[1] ? 0 : 2, s = [...L].sort((a, b) => a.c[k] - b.c[k] || a.c[1] - b.c[1]), h = s.length >> 1; build(s.slice(0, h)); build(s.slice(h)); }
    me.skip = N.length;
  };
  build(B); return N;
}

// ── camera ── stands `dist` metres from the middle towards `from` (azimuth), `height` up, and looks towards `look`.
// lens: 0 = panorama (a cylinder: straight horizon), 1 = normal lens. x = tan(aλ)/a, y = tanφ · cos(aλ)^−e: the shader has the inverse.
export function camera(P, W, H) {
  const a = Math.max(0.001, P.lens), e = a <= 0.5 ? 2 : 3 - 2 * a, X = Math.tan(a * P.width * 0.5 * D2R) / a, y = P.look * D2R, t = P.tilt * D2R;
  const f = [Math.sin(y) * Math.cos(t), Math.sin(t), -Math.cos(y) * Math.cos(t)], r = [Math.cos(y), 0, Math.sin(y)];
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], d = dirOf(P.from);
  return { a, e, X, f, r, u, pos: [d[0] * P.dist, P.height, d[2] * P.dist], shift: P.rise, W, H };
}
const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
// C.stereo: a stereographic lens instead. Circles on the sky stay circles; 1 = one radian in the middle, 2 = a quarter turn from the middle.
export function projectDir(C, d) {   // a direction from the camera → pixel, or null when it cannot be in the picture
  const x = dot(d, C.r), y = dot(d, C.u), z = dot(d, C.f);
  if (C.stereo) { const n = Math.hypot(x, y, z), q = 2 / (n + z); return z < -0.9999 * n ? null : [C.W / 2 + (x * q / C.X) * C.W / 2, C.H / 2 - (y * q / C.X) * C.W / 2]; }
  const l = Math.atan2(x, z), al = C.a * l;
  if (Math.abs(al) > 1.5) return null;
  const X = Math.tan(al) / C.a, Y = (y / Math.hypot(x, z)) * Math.cos(al) ** -C.e;
  return [C.W / 2 + (X / C.X) * C.W / 2, C.H / 2 - (Y - C.shift) / C.X * C.W / 2];
}
export const project = (C, p) => projectDir(C, [p[0] - C.pos[0], p[1] - C.pos[1], p[2] - C.pos[2]]);

// the world as last drawn (layers/world.mjs writes it, layers/notes.mjs reads it in the same frame)
export const shown = { P: null, sun: null };
