// Makes the folder to put on a web server.   npm run site   → site/   (or: node tools/build-site.mjs <folder>)
// Upload what is inside it to https://cosmic-watch.com/tools/stonehenge/. Only what the pages need goes in.
// The code files end in .js there: many servers send .mjs as plain text, and browsers then refuse to run it.
import { readFile, writeFile, mkdir, rm, readdir, copyFile } from 'node:fs/promises'; import { existsSync } from 'node:fs'; import { join, dirname, resolve } from 'node:path'; import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), out = resolve(process.argv[2] || join(root, 'site')), MARK = 'made-by-build-site.txt';
if (existsSync(out) && (await readdir(out)).length && !existsSync(join(out, MARK))) throw new Error(`${out} holds other files. Choose an empty folder.`);   // never empty a folder that is not ours
await rm(out, { recursive: true, force: true });
const put = async (to, data) => { await mkdir(dirname(join(out, to)), { recursive: true }); await writeFile(join(out, to), data); }, copy = async (f) => { await mkdir(dirname(join(out, f)), { recursive: true }); await copyFile(join(root, f), join(out, f)); };
const js = (t) => t.replace(/(['"])(\.\.?\/[\w./-]+)\.mjs\1/g, '$1$2.js$1'), swap = (t, a, b) => { if (!t.includes(a)) throw new Error(`Not found: ${a}`); return t.replace(a, b); }, text = (f) => readFile(join(root, f), 'utf8');
for (const dir of ['viewer', 'core', 'core/glsl', 'analysis', 'analysis/figures']) for (const e of await readdir(join(root, dir), { withFileTypes: true })) {
  const f = `${dir}/${e.name}`; if (!e.isFile() || e.name.startsWith('.')) continue;
  if (dir === 'analysis') { if (f.endsWith('.md')) await copy(f); } else if (f.endsWith('.mjs')) await put(f.replace(/\.mjs$/, '.js'), js(await text(f))); else if (f !== 'viewer/index.html' && f !== 'viewer/reports.html') await copy(f);
}
for (const f of ['README.md', 'CREDITS.md', 'LICENSE', 'data/SOURCES.md']) await copy(f);
// visits are counted with Cosmic Watch's own Matomo, without cookies, as on its home page. Only on cosmic-watch.com: a copy elsewhere, or a test, counts nothing
const MATOMO = { url: 'https://analytics.cosmic-watch.com/matomo/', site: '1' };   // site: the number of the website in Matomo
const count = (t) => swap(t, '</head>', `<script>
if (/(^|\\.)cosmic-watch\\.com$/.test(location.hostname)) {
  var _paq = window._paq = window._paq || [], s = document.createElement('script');
  _paq.push(['disableCookies'], ['setTrackerUrl', '${MATOMO.url}matomo.php'], ['setSiteId', '${MATOMO.site}'], ['setCustomUrl', location.href.split('#')[0]], ['trackPageView'], ['enableLinkTracking']);
  s.async = true; s.src = '${MATOMO.url}matomo.js'; document.head.append(s);
}
</script>
</head>`);
// the viewer opens at the address itself; its files stay in viewer/. The old address leads back, with the view that a link holds
await put('index.html', count(js(swap(await text('viewer/index.html'), '<meta charset="utf-8">', '<meta charset="utf-8"><base href="viewer/">'))));
await put('viewer/index.html', '<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><title>Stonehenge Explorer</title><meta name="robots" content="noindex"><script>location.replace(\'../\' + location.hash);</script></head>\n<body><a href="../">Open the Stonehenge viewer</a></body></html>\n');
await put('viewer/reports.html', count(js(swap(await text('viewer/reports.html'), '<a href="./">', '<a href="../">'))));
await put(MARK, 'This folder is made by "npm run site" and is emptied each time. Keep nothing else in it.\n');
console.log(`Ready: ${out}`);
