// One post, one line on the ground, one shadow. Rules: analysis/PREREGISTRATION-6.md
//   sunOn(day, line) → { el, hour } when the shadow falls on a line that points `line` degrees east of true north (0 = midday)
//   shadow(el, h) → length; tipError(el, h, eye) → error of one mark, metres;  waits(…) → days until the change is certain, for each day
import { sunAt, crossing } from './sun.mjs';
const D = Math.PI / 180, mod = (a, n) => ((a % n) + n) % n; export const POST = 4, EYE_ERR = 0.08, MARK = 0.01;
export const shadow = (el, h = POST) => h / Math.tan(el * D);
export function sunOn(day, line = 0) { const want = 180 + line, h = line ? crossing((t) => mod(sunAt(day, t).az - want + 180, 360) - 180, 6, 18) : 12, s = sunAt(day, h); return { el: s.el, hour: h, az: s.az }; }
export const tipError = (el, h = POST, eye = EYE_ERR) => Math.hypot(h / Math.sin(el * D) ** 2 * eye * D, MARK);
export function waits({ line = 0, h = POST, eye = EYE_ERR, year = 365 } = {}) { const L = Array.from({ length: year * 2 + 1 }, (_, d) => { const el = sunOn(d % year, line).el; return el > 3 ? { x: shadow(el, h), e: tipError(el, h, eye) } : null; }); return Array.from({ length: year }, (_, d) => { if (!L[d]) return 999; for (let n = 1; n <= year; n++) { const q = L[d + n]; if (q && Math.abs(q.x - L[d].x) > 2 * Math.hypot(q.e, L[d].e)) return n; } return 999; }); }
