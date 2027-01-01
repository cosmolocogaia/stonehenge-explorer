// Stonehenge film — where the Sun and the Moon really were, about 2500 BC. NOAA solar equations (as in SunClock-Film and the Viewer; the
// orbit, the tilt of the Earth and the direction of its axis are series in time, so they hold for the date), driven by *solar* time:
// 12 = the Sun due south.
//   sunAt(day, hour)  → { el, az, geo, decl, lam, H }   el = elevation with refraction, geo = without, az from north clockwise (degrees)
//   day = days after the northern solstice of 2500 BC (EPOCH = its solar midnight); hour = solar hour (may run past 24: the next night)
//   moonAt(hour, decl) → { el, az }   the full Moon at the major standstill, seen from the ground (parallax, refraction)
//   sunrise(day) / sunset(day) → solar hour the Sun's middle crosses the real horizon
//   precessed(v)      → a J2000 star direction, turned to the pole and equinox of 2500 BC
export const SITE = { name: 'Stonehenge', lat: 51.17886, lon: -1.82620 };   // the middle of the sarsen ring, fitted to the standing stones (OpenStreetMap)
export const HORIZON = { ne: 0.6, sw: 0.5, se: 0.2 };                       // height of the horizon along the axis and towards the moonrise (Ruggles & Chadburn)
const rad = Math.PI / 180, mod = (a, n) => ((a % n) + n) % n, utc = (y, m, d) => { const t = new Date(0); t.setUTCFullYear(y, m - 1, d); return t.getTime(); };
export const EPOCH = utc(-2499, 6, 25) - (SITE.lon / 15) * 3600e3;          // −2499 = 2500 BC; the solstice falls on 25 June, counted back in today's calendar
export const SOUTH = 179, NEXT = 365;                                        // the southern solstice (21 December) and the next northern one

export function solar(ms) {
  const T = (ms / 86400000 + 2440587.5 - 2451545) / 36525;
  const L0 = mod(280.46646 + T * (36000.76983 + T * 0.0003032), 360), M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
  const C = Math.sin(M * rad) * (1.914602 - T * (0.004817 + 0.000014 * T)) + Math.sin(2 * M * rad) * (0.019993 - 0.000101 * T) + Math.sin(3 * M * rad) * 0.000289;
  const om = 125.04 - 1934.136 * T, lam = L0 + C - 0.00569 - 0.00478 * Math.sin(om * rad);
  const eps = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60 + 0.00256 * Math.cos(om * rad);
  return { decl: Math.asin(Math.sin(eps * rad) * Math.sin(lam * rad)) / rad, lam: mod(lam, 360), eps, ra: mod(Math.atan2(Math.cos(eps * rad) * Math.sin(lam * rad), Math.cos(lam * rad)) / rad, 360) };
}
export const TILT = solar(EPOCH).eps;                                        // 23.98° then, 23.44° now
export function refraction(el) {
  if (el > 85) return 0;
  const t = Math.tan(el * rad);
  const r = el > 5 ? 58.1 / t - 0.07 / t ** 3 + 0.000086 / t ** 5 : el > -0.575 ? 1735 + el * (-518.2 + el * (103.4 + el * (-12.79 + el * 0.711))) : -20.774 / t;
  return r / 3600;
}
export function place(decl, H) {   // hour angle → height without air, and direction
  const h = H * rad, d = decl * rad, f = SITE.lat * rad;
  return { geo: Math.asin(Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(h)) / rad, az: mod(Math.atan2(Math.sin(h), Math.cos(h) * Math.sin(f) - Math.tan(d) * Math.cos(f)) / rad + 180, 360) };
}
export function sunAt(day, hour) {
  const { decl, ra, lam } = solar(EPOCH + (day + hour / 24) * 864e5), H = (hour - 12) * 15, q = place(decl, H);
  return { el: q.geo + refraction(q.geo), geo: q.geo, az: q.az, decl, ra, lam, H };
}
// the southernmost full Moon: the Moon's path is tilted 5.145° to the Sun's, and at the major standstill the two tilts add up.
// Full = opposite the Sun, so at midsummer it stands due south at midnight; it is the Moon's own hour that runs (24 h 50 min a day).
export const MOON_TILT = 5.145, MOON_LOW = -(TILT + MOON_TILT);
export function moonAt(hour, decl = MOON_LOW) {
  const q = place(decl, (hour - 24) * 15 * 0.966), g = q.geo - 0.95 * Math.cos(q.geo * rad);
  return { el: g + refraction(g), az: q.az };
}
export function crossing(f, a, b) { const up = f(b) > 0; for (let i = 0; i < 44; i++) { const m = (a + b) / 2; if ((f(m) > 0) === up) b = m; else a = m; } return (a + b) / 2; }
const hz = (s) => (s.az < 180 ? HORIZON.ne + (HORIZON.sw - HORIZON.ne) * Math.min(1, Math.max(0, (s.az - 50) / 80)) : HORIZON.sw);
const above = (day, limb) => (h) => { const s = sunAt(day, h); return s.el + limb * 0.267 - hz(s); };
export const sunrise = (day, limb = 0) => crossing(above(day, limb), 2, 11.9);
export const sunset = (day, limb = 0) => crossing(above(day, limb), 22, 12.1);
// how far the sky has turned: the Sun's own place among the stars, plus how far the Sun has gone past south. Exact at every hour, because 12 is always the Sun due south
export const siderealDeg = (day, hour) => mod(sunAt(day, hour).ra + (hour - 12) * 15, 360);

// J2000 → 2500 BC. The equinox slides along the ecliptic (PSI, Lieske 1977), and the ecliptic itself tips a little: by TIP = 0.6°, round the line
// at NODE (Capitaine et al. 2003, P and Q). Then up to the equator of the date with its own tilt.
const P0 = 23.4393 * rad, T0 = (EPOCH / 864e5 + 2440587.5 - 2451545) / 36525, PSI = ((5029.0966 + 1.11113 * T0 - 0.000006 * T0 * T0) * T0 / 3600) * rad;
const P_ = T0 * (4.199094 + T0 * (0.1939873 - T0 * 0.00022466)), Q_ = T0 * (-46.811015 + T0 * (0.0510283 + T0 * 0.00052413)), TIP = Math.hypot(P_, Q_) / 3600 * rad, NODE = Math.atan2(P_, Q_);
const spin = (a, [x, y, z]) => [x * Math.cos(a) + y * Math.sin(a), y * Math.cos(a) - x * Math.sin(a), z], tip = (a, [x, y, z]) => [x, y * Math.cos(a) + z * Math.sin(a), z * Math.cos(a) - y * Math.sin(a)];
export const YEARS = T0 * 100;                                               // from the year 2000 back to 2500 BC: −4500
export const precessed = (v) => tip(-TILT * rad, spin(-(NODE + PSI), tip(TIP, spin(NODE, tip(P0, v)))));
// the month of today's calendar with the same Sun (its place on the ecliptic), for the notes
const MONTHS = [['January', 280.3], ['February', 311.9], ['March', 340.3], ['April', 11.2], ['May', 40.6], ['June', 70.5], ['July', 99.2], ['August', 128.8], ['September', 158.6], ['October', 187.9], ['November', 218.7], ['December', 248.9]];
export function monthOf(lam) { let b = MONTHS[0], best = 361; for (const m of MONTHS) { const d = mod(lam - m[1], 360); if (d < best) { best = d; b = m; } } return b[0]; }
export const monthStarts = () => MONTHS;
