import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { memory, SETTINGS } from '../viewer/memory.mjs';
const box = (o = {}) => ({ o, getItem: (k) => o[k] ?? null, setItem: (k, v) => { o[k] = String(v); }, removeItem: (k) => { delete o[k]; } });
test('the memory keeps the settings from visit to visit, and the view only in this tab', () => {
  const local = box(), m = memory(local, box()); assert.deepEqual(m.settings(), {}); assert.equal(m.view(), null); assert.equal(m.seen(), false);
  m.keep('ray', false); m.keep('blend', 40); m.see(); m.leave('orbit=1', 3); assert.deepEqual(m.settings(), { ray: false, blend: 40 }); assert.deepEqual(m.view(), { view: 'orbit=1', tour: 3 });
  const next = memory(local, box()); assert.deepEqual(next.settings(), { ray: false, blend: 40 }); assert.equal(next.seen(), true); assert.equal(next.view(), null);
  m.forget(); assert.deepEqual(m.settings(), {}); assert.equal(m.view(), null); assert.equal(m.seen(), true);   // the welcome does not come back
});
test('a broken, hostile or blocked memory does no harm', () => {
  for (const t of ['', 'null', '7', '"x"', '[1]', '{', '{"width":99,"ray":"off","dateStyle":"<img>","rose":null,"blend":"70","body":"moon","__proto__":{"ray":false}}']) assert.deepEqual(memory(box({ 'stonehenge.settings': t }), null).settings(), {}, t);
  for (const t of ['7', '{"view":5}', '{']) assert.equal(memory(null, box({ 'stonehenge.view': t })).view(), null, t);
  const no = () => { throw new Error('blocked'); }, m = memory({ getItem: no, setItem: no, removeItem: no }, null); m.keep('ray', false); m.see(); m.leave('x', 0); m.forget(); assert.deepEqual(m.settings(), {}); assert.equal(m.view(), null);
  const l = box(); memory(l, null).keep('width', 99); memory(l, null).keep('body', 'moon'); assert.deepEqual(l.o, {});
});
test('the first values of the settings are themselves allowed, and all names carry the name of the project', () => {
  const m = readFileSync(new URL('../viewer/main.mjs', import.meta.url), 'utf8'), start = new Function('KEYS', `return ${m.match(/^const S = (\{.+?\});/m)[1]}`)([{ decl: 0 }]); for (const [k, ok] of Object.entries(SETTINGS)) assert.ok(ok(start[k]), k);
  assert.ok(!/localStorage|sessionStorage/.test(m)); const local = box(), tab = box(), q = memory(local, tab); q.keep('ray', true); q.see(); q.leave('', -1); for (const k of [...Object.keys(local.o), ...Object.keys(tab.o)]) assert.match(k, /^stonehenge\./);
});
