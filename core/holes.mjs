// The holes between the stones, seen from one place, and the days on which the Sun rises or sets in each of them.
//   holes(stones, x, z) → [{ side, a, b, mid, stones: [left, right], days, spans, hidden }]
//   a–b: from edge to edge, degrees from north; days: the day or two when the Sun stands in the middle; spans: all days it stands inside
//   hidden: the ring has a hole there, but from this place a trilithon stands in the way
import { prepare, bands, tan, EYE } from './sight.mjs'; import { groundY } from './survey.mjs'; import { horizon } from './angles.mjs'; import { DISC } from './moon.mjs'; import { sunAt } from './sun.mjs'; import { MOMENTS, dateOf } from './calendar.mjs';
const N = 365, AZ = Object.fromEntries(['sunrise', 'sunset'].map((m) => [m, Array.from({ length: N }, (_, d) => sunAt(d, MOMENTS[m](d)).az)])), WIDEST = 25, OUTER = ['station', 'heel', 'post'];
export const sunDir = (side, day) => AZ[side][day % N];
function runs(S, x, z, from, to, step) {   // open stretches of horizon with a stone on both sides
  const ye = groundY(x, z) + EYE, who = (az) => { const t = tan(horizon(az) + DISC), B = bands(S, x, z, ye, az); let d = 1e9, id = null; for (let i = 0; i < B.length; i += 3) if (B[i] < t && B[i + 1] > t) { const s = S[B[i + 2]], q = Math.hypot(s.cx - x, s.cz - z); if (q < d) { d = q; id = s.id; } } return id; }, out = [];
  const edge = (p, q) => { const o = !who(p); for (let i = 0; i < 12; i++) { const m = (p + q) / 2; if (!who(m) === o) p = m; else q = m; } return (p + q) / 2; }; let left = null, a = null, last = null;
  for (let az = from; az <= to; az += step) { const id = who(az); if (id && a !== null) { const b = edge(az - step, az); if (b - a <= WIDEST) out.push({ a, b, stones: [left, id] }); a = null; } else if (!id && last) { a = edge(az - step, az); left = last; } last = id; } return out;
}
function dates(side, a, b) {
  const az = AZ[side], mid = (a + b) / 2, inside = az.map((v) => v >= a && v <= b); if (!inside.includes(true)) return null; const days = [], spans = [];
  for (let d = 0; d < N; d++) { const p = az[d] - mid, q = az[(d + 1) % N] - mid; if (p === 0 || p * q < 0) days.push(Math.abs(p) <= Math.abs(q) ? d : (d + 1) % N); if (inside[d] && !inside[(d + N - 1) % N]) { let e = d; while (inside[(e + 1) % N] && e < d + N) e++; spans.push([d, e % N]); } }
  if (!days.length) days.push(az.reduce((m, v, d) => (Math.abs(v - mid) < Math.abs(az[m] - mid) ? d : m), 0));   // the middle lies beyond the solstice: the solstice is the nearest
  return { days: days.sort((p, q) => (p + 0) - q), spans };
}
export function holes(stones, x, z, step = 0.1) {
  const all = prepare(stones.filter((s) => !OUTER.includes(s.set))), ring = prepare(stones.filter((s) => s.set === 'ring' || s.set === 'lintel')), out = [];
  for (const [side, from, to] of [['sunrise', 25, 155], ['sunset', 205, 335]]) { const seen = runs(all, x, z, from, to, step), rest = runs(ring, x, z, from, to, step).filter((r) => !seen.some((s) => s.a < r.b && s.b > r.a)).map((r) => ({ ...r, hidden: true })); for (const r of [...seen, ...rest]) { const d = r.b - r.a > 0.2 && dates(side, r.a, r.b); if (d) out.push({ side, mid: (r.a + r.b) / 2, hidden: false, ...r, ...d }); } }
  return out.sort((p, q) => p.a - q.a);
}
export const span = ([a, b]) => { const p = dateOf(a), q = dateOf(b); return a === b ? p.text : p.month === q.month ? `${p.day} to ${q.text}` : `${p.text} to ${q.text}`; };
