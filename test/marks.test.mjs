import test from 'node:test'; import assert from 'node:assert/strict'; import { SKY, marks, off, sunAz, gapTo, nearest, hits } from '../core/marks.mjs'; import { model } from '../core/survey.mjs'; import { sunAt, sunrise } from '../core/sun.mjs';
test('the axis is the solstice line: midsummer sunrise is about opposite midwinter sunset', () => { const a = SKY.filter((s) => s.axis); assert.equal(a.length, 2); assert.ok(Math.abs(gapTo(a[0].az, a[1].az) - 180) < 2); });
test('sunrise agrees with the film’s sky', () => assert.ok(gapTo(sunAz(23.98, 1), sunAt(0, sunrise(0, -1)).az) < 0.25));
test('great trilithon faces along the axis, near midwinter sunset', () => { const t = marks(model({})).tri.find((t) => t.name === '55-56'); assert.ok(gapTo(t.out, 230) < 12 && gapTo(t.centre, 230) < 4); });
test('30 gaps, 30 stones; facing directions point outwards', () => { const m = marks(model({})); assert.equal(m.gaps.length, 30); for (const t of m.tri) assert.ok(gapTo(t.out, t.centre) < 40); });
test('off: exact is 0, half a step is 1', () => { assert.equal(off(24, 30), 0); assert.ok(Math.abs(off(18, 30) - 1) < 1e-9); assert.equal(hits([nearest(200).az]), 1); });
