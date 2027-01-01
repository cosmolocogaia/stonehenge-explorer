// Turns the star catalogue and the constellation figures into core/star-data.mjs.   node tools/build-stars.mjs
//   stars      Yale Bright Star Catalogue, 5th edition: every star to magnitude 6.5, about what a good eye sees on a dark night
//   figures    d3-celestial: lines between places in the sky. Each corner is tied to its star here, so that the figure moves with its stars
// Sources: data/SOURCES.md. Places and motions are for the year 2000; core/stars.mjs takes them back to 2500 BC.
import { readFileSync, writeFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
const here = (p) => new URL('../' + p, import.meta.url), D = Math.PI / 180, FAINTEST = 6.5, REACH = 0.35;   // REACH: how far (degrees) a corner may lie from its star
const json = (f) => JSON.parse(readFileSync(here('data/sources/' + f), 'utf8')).features;
const vec = (ra, dec) => [Math.cos(dec * D) * Math.cos(ra * D), Math.cos(dec * D) * Math.sin(ra * D), Math.sin(dec * D)], apart = (a, b) => 2 * Math.asin(Math.min(1, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 2)) / D;

// ── stars ── one line each; columns as in the catalogue's own description (counted from 1)
const stars = [];
for (const line of gunzipSync(readFileSync(here('data/sources/bsc5.dat.gz'))).toString('latin1').split('\n')) {
  const f = (a, b) => line.slice(a - 1, b).trim(), n = (a, b) => Number(f(a, b)); if (!f(76, 77) || !f(103, 107)) continue;   // 14 entries are novae and clusters: no place
  const ra = (n(76, 77) + n(78, 79) / 60 + n(80, 83) / 3600) * 15, dec = (f(84, 84) === '-' ? -1 : 1) * (n(85, 86) + n(87, 88) / 60 + n(89, 90) / 3600), mag = n(103, 107); if (mag > FAINTEST) continue;
  const s = { ra, dec, mag, bv: f(110, 114) ? n(110, 114) : 0.6, pa: Math.round(n(149, 154) * 1000), pd: Math.round(n(155, 160) * 1000), v: vec(ra, dec) }; if (![ra, dec, s.mag, s.bv, s.pa, s.pd].every(Number.isFinite)) throw new Error('unreadable: ' + line); stars.push(s);
}
stars.sort((a, b) => a.mag - b.mag);

// ── figures ── the star of a corner: the nearest one, but a bright star a little further off wins over a faint one
const names = json('d3-celestial-names.json'), lost = [], far = [];
const starOf = (p, id) => { const v = vec(...p); let best = -1, m = 1e9; stars.forEach((s, i) => { const d = apart(v, s.v); if (d < REACH && d + s.mag * 0.02 < m) { m = d + s.mag * 0.02; best = i; } }); if (best < 0) lost.push(`${id} ${p}`); else { const d = apart(v, stars[best].v); if (d > 0.03) far.push(`${id} ${d.toFixed(3)}° magnitude ${stars[best].mag}`); } return best; };
const figures = json('d3-celestial-lines.json').map((f) => {   // the Serpent is in two pieces with one short name: each piece takes the name that lies nearest
  const at = vec(...f.geometry.coordinates[0][0]), n = names.filter((q) => q.id === f.id).sort((a, b) => apart(at, vec(...a.geometry.coordinates)) - apart(at, vec(...b.geometry.coordinates)))[0], [ra, dec] = n.geometry.coordinates;
  return [n.properties.name, (ra + 360) % 360, dec, f.geometry.coordinates.map((L) => L.map((p) => starOf(p, f.id)).filter((i) => i >= 0))];
});
if (lost.length) console.log('corners without a star, left out:', lost); if (far.length) console.log('corners more than 0.03° from their star:', far);

const row = (s) => [s.ra.toFixed(4), s.dec.toFixed(4), s.mag, s.bv, s.pa, s.pd].map(Number).join(' ');
writeFileSync(here('core/star-data.mjs'), `// Made by tools/build-stars.mjs. Do not edit by hand. Sources and licences: data/SOURCES.md, CREDITS.md
// STARS, brightest first: right ascension and declination (degrees, 2000), magnitude, colour index B−V, motion east and north (thousandths of a second of arc a year)
export const STARS = \`${stars.map(row).join('\n')}\`;
// FIGURES: name, where the name goes (right ascension, declination, 2000), lines from star to star (their place in STARS)
export const FIGURES = [
${figures.map((f) => '  ' + JSON.stringify(f)).join(',\n')},
];
`);
console.log(`${stars.length} stars, ${figures.length} figures, ${figures.reduce((a, f) => a + f[3].reduce((n, L) => n + L.length, 0), 0)} corners`);
