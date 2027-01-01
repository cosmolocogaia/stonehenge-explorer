// The three natural moments of a day, and the date. Hours are solar: 12 = the Sun due south (true midday).
//   MOMENTS.sunrise(day) / midday / sunset → hour; sunrise and sunset: the whole disc stands on the horizon, as in tests 2 to 5
//   dateOf(day)  → the date in TODAY'S calendar on which the Sun stands at the same place in its yearly path
//   whenOf(day)  → how far that is from the nearest solstice or equinox;  dayLength(day) → hours between sunrise and sunset
import { solar, sunAt, crossing, EPOCH, SOUTH } from './sun.mjs'; import { horizon } from './angles.mjs'; import { DISC } from './moon.mjs';
const mod = (a, n) => ((a % n) + n) % n, DAY = 864e5, NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const over = (day) => (h) => { const s = sunAt(day, h); return s.el - DISC - horizon(s.az); };
export const MOMENTS = { sunrise: (day) => crossing(over(day), 2, 11.9), midday: () => 12, sunset: (day) => crossing(over(day), 22, 12.1) };
export const dayLength = (day) => MOMENTS.sunset(day) - MOMENTS.sunrise(day);
const lamAt = (day) => solar(EPOCH + (day + 0.5) * DAY).lam, Y0 = Date.UTC(2026, 0, 1, 12);
export function dateOf(day) { const lam = lamAt(day); let t = Y0 + mod(lam - solar(Y0).lam, 360) / 360 * 365.2422 * DAY; for (let i = 0; i < 6; i++) t -= (mod(solar(t).lam - lam + 180, 360) - 180) / 360 * 365.2422 * DAY; const d = new Date(Math.round((t - Y0) / DAY) * DAY + Y0); return { day: d.getUTCDate(), month: NAMES[d.getUTCMonth()], text: `${d.getUTCDate()} ${NAMES[d.getUTCMonth()]}` }; }
const near = (lam) => { let best = 0, m = 999; for (let d = 0; d < 365; d++) { const q = Math.abs(mod(lamAt(d) - lam + 180, 360) - 180); if (q < m) { m = q; best = d; } } return best; };
// the southern solstice fell at midnight between days 178 and 179; the project has always called day 179 the shortest
export const TURNS = [[0, 'longest day'], [near(180), 'autumn equinox'], [SOUTH, 'shortest day'], [near(0), 'spring equinox'], [365, 'longest day']];
export function whenOf(day) { const [d, name] = TURNS.reduce((a, b) => (Math.abs(b[0] - day) < Math.abs(a[0] - day) ? b : a)), n = day - d; return n === 0 ? name[0].toUpperCase() + name.slice(1) : `${Math.abs(n)} day${Math.abs(n) === 1 ? '' : 's'} ${n > 0 ? 'after' : 'before'} the ${name}`; }
export const clock = (h) => { const m = Math.round(mod(h, 24) * 60) % 1440; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
