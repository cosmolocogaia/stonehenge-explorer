// Draws the icon: Stonehenge as you see it lying in its centre and looking straight up, from the surveyed stones.   npm run icon   (needs a Mac for the PNG files)
// North is at the top and east on the left, as in “Look up”. The gold disc is the Sun at midday on the longest day of 2500 BC, at its true height.
import { writeFileSync, mkdtempSync, rmSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { fileURLToPath } from 'node:url';
import { model } from '../core/survey.mjs'; import { sunAt } from '../core/sun.mjs';
const out = fileURLToPath(new URL('../viewer/', import.meta.url)), EYE = 0.3, D = Math.PI / 180, SIZE = 512, R = 236;                  // R: the horizon, in a square of 512
const flat = (d) => { const l = Math.hypot(...d), z = 1 + d[1] / l; return [SIZE / 2 - d[0] / l / z * R, SIZE / 2 + d[2] / l / z * R]; };      // stereographic, the zenith in the middle
const hull = (P) => { const Q = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (L) => { const H = []; for (const p of L) { while (H.length > 1 && (H.at(-1)[0] - H.at(-2)[0]) * (p[1] - H.at(-2)[1]) - (H.at(-1)[1] - H.at(-2)[1]) * (p[0] - H.at(-2)[0]) <= 0) H.pop(); H.push(p); } return H.slice(0, -1); }; return [...half(Q), ...half(Q.reverse())]; };
const path = (P) => `M${P.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}z`;
const face = (a, b) => { const E = [[...a[0]], [...a[1]], [...b[1]], [...b[0]]]; return E.flatMap((p, i) => { const q = E[(i + 1) % 4]; return Array.from({ length: 6 }, (_, k) => flat(p.map((v, j) => v + (q[j] - v) * k / 6))); }); };
// each stone: the sides and the underside that the eye sees
function stone(s) {
  const at = ([x, z], y) => [x, y - EYE, z], n = s.poly.length, sides = []; let area = 0; s.poly.forEach((p, i) => { const q = s.poly[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; });
  const y0 = Math.max(s.y0, EYE + 0.02); s.poly.forEach((p, i) => { const q = s.poly[(i + 1) % n], nx = (q[1] - p[1]) * Math.sign(area), nz = (p[0] - q[0]) * Math.sign(area); if (nx * -p[0] + nz * -p[1] > 0) sides.push(face([at(p, y0), at(p, s.y1)], [at(q, y0), at(q, s.y1)])); });
  const under = s.y0 > 1 ? [s.poly.flatMap((p, i) => { const q = s.poly[(i + 1) % n]; return Array.from({ length: 6 }, (_, k) => flat(at([p[0] + (q[0] - p[0]) * k / 6, p[1] + (q[1] - p[1]) * k / 6], s.y0))); })] : [];
  return { sides, under, all: hull([...sides, ...under].flat()), far: Math.hypot(...s.poly.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0])) };
}
const stones = model({ lintel11: true }).filter((s) => s.set !== 'altar').map((s) => ({ ...s, ...stone(s) })).sort((a, b) => b.far - a.far), up = sunAt(0, 12), sun = flat([0, Math.sin(up.el * D), Math.cos(up.el * D)]);
const tri = (s) => s.set === 'trilithon', put = (list, f, fill) => `<path fill="${fill}" d="${list.flatMap(f).map(path).join('')}"/>`;
const DEFS = '<defs><radialGradient id="s"><stop offset="0" stop-color="#3a69c4"/><stop offset=".75" stop-color="#24478f"/><stop offset="1" stop-color="#e9a65a"/></radialGradient><radialGradient id="g"><stop offset=".3" stop-color="#ffcf7a" stop-opacity=".75"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient></defs>', c = SIZE / 2;
const disc = (r, fill, y = c) => `<circle cx="${c}" cy="${y.toFixed(1)}" r="${r}" fill="${fill}"/>`, gates = (edge) => `<g stroke="#14190f" stroke-width="${edge}" stroke-linejoin="round">${stones.filter(tri).map((s) => `<path fill="${s.id[0] === 'L' ? '#efe7d0' : '#d8cfb8'}" d="${path(s.all)}"/>`).join('')}</g>`;
const svg = (view, inside) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}">${DEFS}${inside}</svg>\n`;
// the whole view on a dark square, for a phone or a tablet
export const app = () => { const ring = stones.filter((s) => !tri(s)); return svg(`0 0 ${SIZE} ${SIZE}`, `<rect width="${SIZE}" height="${SIZE}" fill="#14190f"/>${disc(R, 'url(#s)')}${disc(62, 'url(#g)', sun[1])}${disc(27, '#ffe2a3', sun[1])}${put(ring, (s) => s.sides, '#a59c86')}${put(ring, (s) => s.under, '#7d7563')}${gates(4)}`); };
// for a browser tab: round, and the ring is one band, because at this size only the great shapes can be seen
export const tab = () => svg(`${c - R - 6} ${c - R - 6} ${2 * R + 12} ${2 * R + 12}`, `${disc(R + 6, '#14190f')}${disc(R - 6, '#8d8470')}${disc(168, '#2f5bb5')}${disc(92, 'url(#g)', sun[1])}${disc(46, '#ffd98c', sun[1])}${gates(10)}`);
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(join(out, 'icon.svg'), tab()); const dir = mkdtempSync(join(tmpdir(), 'icon-')), big = join(dir, 'icon.svg'); writeFileSync(big, app());
  try { for (const [name, n] of [['icon-512', 512], ['icon-192', 192], ['apple-touch-icon', 180]]) execFileSync('sips', ['-s', 'format', 'png', '-z', String(n), String(n), big, '--out', join(out, `${name}.png`)], { stdio: 'ignore' }); } finally { rmSync(dir, { recursive: true, force: true }); }
  console.log('Ready: viewer/icon.svg and three PNG files');
}
