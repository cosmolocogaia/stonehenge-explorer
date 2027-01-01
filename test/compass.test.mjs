import test from 'node:test'; import assert from 'node:assert/strict'; import { hull, outline, shape, drawCompass, drawHorizon } from '../viewer/compass.mjs'; import { projectDir } from '../core/scene.mjs'; import { write, read } from '../viewer/link.mjs';
// a camera 10 m south of the centre, 2 m up, looking level and due north
const C = { a: 1, e: 1, shift: 0, X: 0.5, W: 1000, H: 800, pos: [0, 2, 10], f: [0, 0, -1], r: [1, 0, 0], u: [0, 1, 0] }, near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ${b}`);
test('the compass lands where the picture puts the same place', () => { const P = [[1, 0, 0], [3, 0, -4], [-2, 0, -20]]; shape(C, P).forEach((q, i) => { const p = projectDir(C, P[i].map((v, k) => v - C.pos[k])); near(q[0], p[0]); near(q[1], p[1]); }); });
test('a shape that runs under the eye is cut, never turned inside out', () => { const q = shape(C, [[-1, 0, 0], [1, 0, 0], [1, 0, 30], [-1, 0, 30]]); assert.equal(q.length, 4); for (const p of q) { assert.ok(p.every(Number.isFinite)); assert.ok(p[1] > C.H / 2); } assert.equal(shape(C, [[-1, 0, 20], [1, 0, 20], [0, 0, 30]]).length, 0); });
test('the outline of a stone holds all its corners; a stone behind the eye has none', () => {
  assert.equal(hull([[0, 0], [2, 0], [2, 2], [0, 2], [1, 1], [1, 0]]).length, 4); const s = { y0: 0, y1: 4, poly: [[-1, -1], [1, -1], [1, 1], [-1, 1]] }, P = outline(C, s), xs = P.map((p) => p[0]), front = 1 / 9 / C.X * C.W / 2;
  near(Math.min(...xs), 500 - front); near(Math.max(...xs), 500 + front); assert.deepEqual(outline(C, { ...s, poly: s.poly.map(([x, z]) => [x, z + 20]) }), []);
});
test('a link keeps the compass and its strength, within limits', () => {
  const cam = { walk: false, target: [0, 1.6, 0], dist: 46, az: 200, el: 24, fov: 46 }, S = { body: 'sun', day: 0, hour: 9, compass: true, blend: 35 }, q = read(write(cam, S)); assert.equal(q.S.compass, true); assert.equal(q.S.blend, 35);
  assert.equal(read(write(cam, S).replace('blend=35', 'blend=900')).S.blend, 100); assert.ok(!('blend' in read(write(cam, { ...S, compass: false })).S));
});
test('the minimal compass says all that the classic one says, on the ground and round the horizon; a link keeps the design', () => {
  const ctx = () => new Proxy({}, { get: (o, k) => (k in o ? o[k] : () => {}), set: (o, k, v) => { o[k] = v; return true; } }); globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: ctx }) };
  const above = { ...C, X: 0.8, pos: [0, 40, 0], f: [0, -1, 0], r: [1, 0, 0], u: [0, 0, -1] }, up = { ...C, stereo: true, X: 2.6, pos: [0, 0.3, 0], f: [0, 1, 0], r: [-1, 0, 0], u: [0, 0, -1] }, words = (f, cam, minimal) => { const W = []; f(ctx(), cam, 1, { minimal, stones: [], gy: () => 0, strength: 0.7, free: () => true, text: (t, x, y) => { assert.ok(Number.isFinite(x + y)); W.push(t); } }); return W; };
  for (const [f, cam] of [[drawCompass, above], [drawHorizon, up]]) { const bare = (minimal) => words(f, cam, minimal).map((t) => t.replace('°', '')).sort(); assert.deepEqual(bare(true), bare(false)); assert.equal(bare(true).length, 40); } delete globalThis.document;
  const cam = { walk: false, target: [0, 1.6, 0], dist: 46, az: 200, el: 24, fov: 46 }, S = { body: 'sun', day: 0, hour: 9, compass: true, blend: 35 }; for (const rose of ['classic', 'minimal']) assert.equal(read(write(cam, { ...S, rose })).S.rose, rose); assert.equal(read(write(cam, S)).S.rose, 'classic');
});
