import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync, existsSync } from 'node:fs'; import { join, dirname, normalize } from 'node:path'; import { fileURLToPath } from 'node:url';
import { html, inline } from '../viewer/markdown.mjs'; import { write, read } from '../viewer/link.mjs'; import { TOUR } from '../viewer/tour.mjs'; import { app } from '../viewer/cosmic.mjs'; import { ICONS } from '../viewer/icons.mjs'; import { mkdtempSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { spawnSync } from 'node:child_process'; import { runInNewContext } from 'node:vm';
const root = fileURLToPath(new URL('..', import.meta.url)), cam = { walk: false, target: [1, 1.6, -2.5], dist: 46, az: -160, el: 24, fov: 46, x: 3, z: -4, yaw: 400, pitch: 8, wfov: 70 }, S = { body: 'sun', day: 43, hour: 4.5, lock: 'sunrise', decl: 0, mh: 0, moonLock: null, holes: true, lintel11: true };
test('a link brings back the same view, light and marks', () => {
  const a = read('#' + write(cam, S)); assert.deepEqual(a.cam.target, [1, 1.6, -2.5]); assert.equal(a.cam.az, 200); assert.equal(a.S.day, 43); assert.equal(a.S.lock, 'sunrise'); assert.equal(a.S.holes, true); assert.equal(a.S.outer, false);
  const w = read(write({ ...cam, walk: true }, { ...S, body: 'moon', decl: -29.13, mh: 2.96, moonLock: 'due south' })); assert.equal(w.cam.walk, true); assert.equal(w.cam.yaw, 40); assert.equal(w.S.decl, -29.13); assert.equal(w.S.moonLock, 'due south');
});
test('a broken or hostile link does no harm', () => {
  for (const t of ['', '#', '#hello', '#orbit=1_2', '#orbit=a_b_c_d_e_f_g', '#walk=1__3_4_5']) assert.equal(read(t), null, t);
  const q = read('#orbit=1e9_0_0_1e9_0_999_46&sun=9999_-5&hold=<img>&show=__proto___holes_body'); assert.equal(q.cam.dist, 220); assert.equal(q.S.day, 365); assert.equal(q.S.hour, 0); assert.equal(q.S.lock, null); assert.equal(q.S.body, 'sun');
});
test('text in a report cannot become code on the page', () => {
  assert.ok(!html('<script>alert(1)</script>').includes('<script')); assert.ok(!inline('[x](javascript:alert(1))').includes('javascript:')); assert.ok(!inline('![x" onerror="y](a.jpg)').includes('" onerror="'));
  assert.equal(inline('**a *b* c** and `x*y*`'), '<strong>a <em>b</em> c</strong> and <code>x*y*</code>');
});
test('every picture and link inside the documents leads to a file, and nothing private is left', () => {
  const docs = ['README.md', 'CREDITS.md', 'data/SOURCES.md', ...readdirSync(join(root, 'analysis')).filter((f) => f.endsWith('.md')).map((f) => 'analysis/' + f)];
  for (const f of docs) { const t = readFileSync(join(root, f), 'utf8'), h = html(t, (a) => { if (!/^(https?:|#)/.test(a)) { const p = normalize(join(root, dirname(f), a)); assert.ok(p.startsWith(root) && existsSync(p), `${f}: ${a}`); } return a; }); assert.ok(!/\*\*|\u0001/.test(h.replace(/<(pre|code)>[^]*?<\/\1>/g, '')), f); assert.ok(!/\/Users\//.test(t), f); }
});
test('every step of the tour opens a view that exists, and its report exists', () => { const m = readFileSync(join(root, 'viewer/main.mjs'), 'utf8'); for (const t of TOUR) { assert.ok(m.includes(`  '${t.view}': () =>`) || m.includes(`  ${t.view}: () =>`), t.view); if (t.report) assert.ok(existsSync(join(root, new URLSearchParams(t.report.split('?')[1]).get('read')))); } });
test('the controls: every switch is on the page once, every scene exists, every icon is drawn, and a camera sets nothing but the camera', () => {
  const m = readFileSync(join(root, 'viewer/main.mjs'), 'utf8'), h = readFileSync(join(root, 'viewer/index.html'), 'utf8'), ids = [...h.matchAll(/ id="([^"]+)"/g)].map((q) => q[1]); assert.equal(new Set(ids).size, ids.length); for (const [, id] of m.matchAll(/\$\('([\w-]+)'\)/g)) if (!['next', 'back', 'skip', 'look'].includes(id)) assert.ok(ids.includes(id), id);
  const names = (s) => [...s.matchAll(/'([^']+)'/g)].map((q) => q[1]), scenes = m.match(/export const GROUPS = \{(.+?)\}, STANDING/)[1]; for (const [, list] of scenes.matchAll(/\[(.+?)\]/g)) for (const n of names(list)) assert.ok(m.includes(`  '${n}': () =>`), n);
  for (const [, i] of h.matchAll(/data-i="(\w+)"/g)) assert.ok(ICONS[i] && !/NaN|undefined/.test(ICONS[i]), i);
  const cams = m.match(/const CAMS = \{([^]+?)\n\};/)[1]; assert.ok(!/\bS\.\w+ =[^=]|Object\.assign\(S/.test(cams)); for (const [, v] of h.match(/class="bar"[^]+?<\/div>/)[0].matchAll(/data-v="(\w+)"/g)) assert.ok(cams.includes(`  ${v}: () =>`), v);
});
test('the licence is there, and borrowed code keeps its notices', () => {
  const t = (f) => readFileSync(join(root, f), 'utf8'); assert.match(t('LICENSE'), /^MIT License\n\nCopyright/); assert.equal(JSON.parse(t('package.json')).license, 'MIT');
  for (const who of ['three.js authors', 'David Hoskins']) for (const f of ['CREDITS.md', 'core/glsl/world.mjs']) assert.ok(t(f).includes(who), `${f}: ${who}`);
  assert.ok(t('CREDITS.md').includes('Permission is hereby granted')); for (const who of ['Johnson', 'OpenStreetMap']) assert.ok(t('viewer/index.html').includes(who));
});
test('the pages say how to show them when shared, and the picture and icons exist', () => {
  const size = (f) => { const b = readFileSync(join(root, f)); if (f.endsWith('.png')) return [b.readUInt32BE(16), b.readUInt32BE(20)]; for (let i = 2; ;) { if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xc2) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + b.readUInt16BE(i + 2); } };
  for (const f of ['viewer/index.html', 'viewer/reports.html']) { const t = readFileSync(join(root, f), 'utf8'), at = (n) => t.match(new RegExp(`(?:property|name)="${n}" content="([^"]+)"`))?.[1]; for (const n of ['description', 'og:title', 'og:description', 'og:url', 'og:image', 'og:image:alt', 'twitter:card', 'twitter:image']) assert.ok(at(n), `${f}: ${n}`); assert.equal(at('og:image'), 'https://cosmic-watch.com/tools/stonehenge/viewer/share.jpg'); for (const [, a] of t.matchAll(/<link[^>]+href="\.\/([^"]+)"/g)) assert.ok(existsSync(join(root, 'viewer', a)), a); }
  assert.deepEqual(size('viewer/share.jpg'), [1200, 630]); assert.deepEqual(size('viewer/apple-touch-icon.png'), [180, 180]); for (const i of JSON.parse(readFileSync(join(root, 'viewer/site.webmanifest'), 'utf8')).icons) if (i.sizes !== 'any') assert.equal(size('viewer/' + i.src).join('x'), i.sizes);
  JSON.parse(readFileSync(join(root, 'viewer/index.html'), 'utf8').match(/ld\+json">(.+?)<\/script>/)[1]);
});
test('the Cosmic Watch card knows the phone', () => { assert.match(app('iPhone')[0], /apple/); assert.match(app('Macintosh', 5)[0], /apple/); assert.match(app('Linux; Android 15')[0], /google/); assert.equal(app('Macintosh')[0], 'https://cosmic-watch.com'); });
test('the folder for the web server is complete and never empties a folder of someone else', () => {
  const dir = mkdtempSync(join(tmpdir(), 'site-')), run = () => spawnSync(process.execPath, [join(root, 'tools/build-site.mjs'), dir], { encoding: 'utf8' });
  try { assert.equal(run().status, 0); const all = readdirSync(dir, { recursive: true }).map(String); assert.ok(!all.some((f) => /\.mjs$|process|\.claude|shadow\.jpg|\.gz$/.test(f)));
    for (const f of all.filter((q) => q.endsWith('.js') || q === 'index.html' || q.endsWith('reports.html'))) for (const [, a] of readFileSync(join(dir, f), 'utf8').matchAll(/(?:from |import\(|src=)['"](\.[^'"]+)['"]/g)) { assert.ok(a.endsWith('.js'), `${f}: ${a}`); assert.ok(existsSync(join(dir, f === 'index.html' ? 'viewer' : dirname(f), a)), `${f}: ${a}`); }
    for (const f of ['index.html', 'viewer/reports.html']) { const code = readFileSync(join(dir, f), 'utf8').match(/<script>\n([^]+?)<\/script>/)[1], on = (hostname) => { const added = [], w = {}; runInNewContext(code, { window: w, location: { hostname, href: `https://${hostname}/tools/stonehenge/#sun=1_2` }, document: { createElement: () => ({}), head: { append: (s) => added.push(s.src) } } }); return { added, calls: w._paq }; };
      for (const h of ['localhost', 'someone.github.io', 'notcosmic-watch.com']) assert.deepEqual(on(h).added, []); const q = on('cosmic-watch.com'); assert.deepEqual(q.added, ['https://analytics.cosmic-watch.com/matomo/matomo.js']); assert.equal(q.calls[0][0], 'disableCookies'); assert.ok(!JSON.stringify(q.calls).includes('#')); }
    assert.ok(!readFileSync(join(root, 'viewer/index.html'), 'utf8').includes('matomo'));
    rmSync(join(dir, 'made-by-build-site.txt')); assert.notEqual(run().status, 0); assert.ok(existsSync(join(dir, 'index.html'))); } finally { rmSync(dir, { recursive: true, force: true }); }
});
