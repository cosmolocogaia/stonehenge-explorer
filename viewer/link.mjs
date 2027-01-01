// A link that opens the viewer with the same view, light and marks.   write(cam, S) → "cam=…&…"   read(text) → { cam, S } or null
// What comes from a link is never trusted: numbers are checked and kept in range, words must be on the list.
export const SKINS = ['spine', 'front', 'wire'];   // ways to draw the stones other than solid: one at a time
const FLAGS = ['evidence', 'today', 'lintel11', 'bluestones', 'trilithons', 'outer', 'numbers', 'ground', 'compass', 'constellations', 'ecliptic', 'yearBand', 'equator', 'galaxy', 'galaxyYear', 'moonPaths', 'poles', 'grid', 'meridian', 'aims', ...SKINS, 'skyMarks', 'scale', 'twelve', 'stationLines', 'week', 'months', 'post', 'holes'];
const NUM = { tx: [-200, 200], ty: [-5, 50], tz: [-200, 200], dist: [2.5, 220], az: [0, 360], el: [0.5, 89.9], fov: [10, 100], x: [-80, 80], z: [-80, 80], yaw: [0, 360], pitch: [-85, 85], wfov: [4, 100], edge: [15, 140], up: [0.1, 20], day: [0, 365], hour: [0, 24], decl: [-29.13, 29.13], mh: [-9.4, 9.4], blend: [5, 100], width: [0.25, 4] };
const ORBIT = ['tx', 'ty', 'tz', 'dist', 'az', 'el', 'fov'], WALK = ['x', 'z', 'yaw', 'pitch', 'wfov'], ZENITH = ['x', 'z', 'yaw', 'edge'], LOCK = { sun: ['sunrise', 'midday', 'sunset'], moon: ['moonrise', 'due south', 'moonset'] };
const turn = (a) => ((a % 360) + 360) % 360, short = (v) => String(+v.toFixed(3));
export function write(cam, S) {
  const c = cam.walk ? { ...cam, yaw: turn(cam.yaw) } : { ...cam, tx: cam.target[0], ty: cam.target[1], tz: cam.target[2], az: turn(cam.az) }, p = new URLSearchParams();
  p.set(cam.zenith ? 'zenith' : cam.walk ? 'walk' : 'orbit', (cam.zenith ? ZENITH : cam.walk ? WALK : ORBIT).map((k) => short(c[k])).join('_'));
  const up = cam.zenith ? cam.low : cam.walk ? cam.eye : null; if (up && Math.abs(up - (cam.zenith ? 0.3 : 1.6)) > 1e-6) p.set('up', short(up));   // how high the eye is, when that was changed
  if (S.body === 'sun') { p.set('sun', [S.day, S.hour].map(short).join('_')); if (S.lock) p.set('hold', S.lock); } else { p.set('moon', [S.decl, S.mh].map(short).join('_')); if (S.moonLock) p.set('hold', S.moonLock); }
  p.set('show', [...FLAGS.filter((f) => S[f]), ...(S.ring === false ? ['noring'] : []), ...(S.names === false ? ['nonames'] : []), ...(S.dates === false ? ['nodates'] : S.names === false ? ['dates'] : []), ...(S.compass && S.rose === 'minimal' ? ['minimal'] : [])].join('_')); if (S.compass) p.set('blend', short(S.blend)); if ((S.width ?? 1) !== 1) p.set('width', short(S.width)); return p.toString();
}
export function read(text) {
  const p = new URLSearchParams(String(text).replace(/^#/, '')), nums = (key, names) => { const v = (p.get(key) || '').split('_').map((t) => (t.trim() === '' ? NaN : Number(t))); if (v.length !== names.length || !v.every(Number.isFinite)) return null; return Object.fromEntries(names.map((n, i) => [n, Math.min(NUM[n][1], Math.max(NUM[n][0], v[i]))])); };
  const up = nums('zenith', ZENITH), w = !up && nums('walk', WALK), o = !up && !w && nums('orbit', ORBIT); if (!up && !w && !o) return null; const cam = up ? { walk: true, zenith: true, ...up, low: nums('up', ['up'])?.up ?? 0.3 } : w ? { walk: true, zenith: false, ...w, eye: nums('up', ['up'])?.up ?? 1.6 } : { walk: false, zenith: false, target: [o.tx, o.ty, o.tz], dist: o.dist, az: o.az, el: o.el, fov: o.fov };
  const s = nums('sun', ['day', 'hour']), m = !s && nums('moon', ['decl', 'mh']), S = {}, hold = p.get('hold');
  if (s) Object.assign(S, { body: 'sun', day: Math.round(s.day), hour: s.hour, lock: LOCK.sun.includes(hold) ? hold : null }); if (m) Object.assign(S, { body: 'moon', ...m, moonLock: LOCK.moon.includes(hold) ? hold : null });
  if (p.has('show')) { const on = p.get('show').split('_'); for (const f of FLAGS) S[f] = on.includes(f); S.ring = !on.includes('noring'); S.names = !on.includes('nonames'); S.dates = !on.includes('nodates') && (S.names || on.includes('dates')); S.width = nums('width', ['width'])?.width ?? 1; if (on.includes('compass')) S.rose = on.includes('minimal') ? 'minimal' : 'classic'; const skin = SKINS.find((f) => S[f]); for (const f of SKINS) S[f] = f === skin; }   // links made before the ring could be switched off do not name it: it is there. In links made before names and dates had a switch each, nonames meant both
  const b = nums('blend', ['blend']); if (b) S.blend = Math.round(b.blend); return { cam, S };
}
