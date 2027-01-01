// The test of analysis/PREREGISTRATION.md.   node analysis/run.mjs   → analysis/results.json
import { Worker, isMainThread, parentPort } from 'node:worker_threads'; import { writeFileSync } from 'node:fs'; import { cpus } from 'node:os';
import { model, shifted, MAIN, VARIANTS, INFO, rng } from '../core/survey.mjs'; import { KEYS, RANGE, SUN_RANGE, transits } from '../core/moon.mjs'; import { prepare, precision, onePlace, slot } from '../core/sight.mjs';
const AZ = Array.from({ length: 61 }, (_, i) => 150 + i), keyH = KEYS.map((k) => k.h);
// an ideal ring of n uprights, same gap-to-stone ratio, its entrance on the axis
function idealRing(n) { const D = Math.PI / 180, S = [], st = 360 / n, w = 1.9 * 30 / n, box = (az, r, L, T) => { const a = [Math.sin((az + 90) * D), -Math.cos((az + 90) * D)], b = [Math.sin(az * D), -Math.cos(az * D)], c = [b[0] * r, b[1] * r]; return [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([i, k]) => [c[0] + a[0] * L / 2 * i + b[0] * T / 2 * k, c[1] + a[1] * L / 2 * i + b[1] * T / 2 * k]); };
  for (let i = 0; i < n; i++) { S.push({ id: `S${i}`, evidence: 'ideal', y0: -0.2, y1: INFO.under, poly: box(49.3 + (i + 0.5) * st, INFO.radius, w, 1) }, { id: `L${i}`, evidence: 'ideal', y0: INFO.under, y1: INFO.top, poly: box(49.3 + i * st, INFO.radius, 2 * INFO.radius * Math.sin(st / 2 * D), 1.04) }); } return S; }
function job({ kind, v, seed, az, n, list }) {
  const stones = kind === 'count' ? idealRing(n) : seed == null ? model(v) : shifted(model(v), seed), S = prepare(stones);
  return az.map((a) => { const p = precision(S, a, RANGE, kind === 'shift' ? 4 : 2), k = kind === 'count' ? null : onePlace(S, a, keyH, 0.25, kind === 'shift' ? 0.6 : 0.4), s = slot(S, a, RANGE, 1, kind === 'full' ? 0.4 : 0.6); return { az: a, P: p.median, readable: p.readable, worst: p.worst, K: k?.best, Karea: k?.area, Kwhere: k?.where, V: s.best, Vwhere: s.where, ...(list ? { list: p.list } : {}) }; });
}
if (!isMainThread) parentPort.on('message', (m) => parentPort.postMessage({ i: m.i, r: job(m.t) }));
export function pool(tasks, size = Math.max(2, Math.min(9, cpus().length - 3))) { return new Promise((ok, no) => { const out = Array(tasks.length); let next = 0, done = 0; if (!tasks.length) ok(out); const W = Array.from({ length: Math.min(size, tasks.length) }, () => new Worker(new URL(import.meta.url))); for (const w of W) { const go = () => { if (next < tasks.length) { const i = next++; w.postMessage({ i, t: tasks[i] }); } }; w.on('message', ({ i, r }) => { out[i] = r; if (++done === tasks.length) { W.forEach((x) => x.terminate()); ok(out); } else go(); }); w.on('error', no); go(); } }); }
// how south compares: share of the other directions that do at least as well (177–183 left out)
export function compare(R) {
  const s = R.find((r) => r.az === 180), o = R.filter((r) => Math.abs(r.az - 180) > 3), med = (L) => [...L].sort((a, b) => a - b)[L.length >> 1], p = (f) => (1 + o.filter(f).length) / (o.length + 1);
  const P = { south: s.P, median: med(o.map((r) => r.P)), best: Math.min(...o.map((r) => r.P)), p: p((r) => r.P <= s.P) }, K = { south: s.K, area: s.Karea, median: med(o.map((r) => r.K)), best: Math.max(...o.map((r) => r.K)), p: p((r) => r.K > s.K || (r.K === s.K && r.Karea >= s.Karea)) }, V = { south: s.V, median: med(o.map((r) => r.V)), best: Math.max(...o.map((r) => r.V)), p: p((r) => r.V >= s.V) };
  P.pass = P.p <= 0.05 && P.south <= 0.8 * P.median; K.pass = K.p <= 1 / (o.length + 1) + 1e-9; V.pass = V.p <= 1 / (o.length + 1) + 1e-9; return { P, K, V, S3: P.pass || K.pass || V.pass, readable: s.readable, worst: s.worst };
}
// S2: the yearly highest and lowest Moon as someone would really have caught them
export function yearly(curve, years = 40, trials = 400) {
  const errOf = (h) => { let b = curve[0]; for (const c of curve) if (Math.abs(c.h - h) < Math.abs(b.h - h)) b = c; return b.err; }, T = transits(years), R = rng(11), Y = Array.from({ length: years }, () => []); for (const q of T) if (q.t < years) Y[Math.floor(q.t)].push(q);
  const seen = (q) => q.elong > 45 && q.elong < 315, rows = Y.map((L, y) => { const out = { year: y }; for (const [k, sg] of [['high', 1], ['low', -1]]) { const S = [...L].sort((a, b) => sg * (b.h - a.h)), got = []; for (let i = 0; i < trials; i++) { const q = S.find((q) => seen(q) && R() < 0.45); got.push(q.h); } const m = got.reduce((a, b) => a + b, 0) / trials, sd = Math.sqrt(got.reduce((a, b) => a + (b - m) ** 2, 0) / trials); out[k] = { h: m, true: S[0].h, luck: sd, read: errOf(m) }; } return out; });
  const steps = []; for (let y = 1; y < years; y++) for (const k of ['high', 'low']) { const a = rows[y - 1][k], b = rows[y][k], e = Math.hypot(a.luck, b.luck, a.read, b.read); steps.push({ year: y, k, change: b.h - a.h, err: e, readOnly: Math.hypot(a.read, b.read), seen: Math.abs(b.h - a.h) > 3 * e }); }
  const part = (k) => { const L = steps.filter((s) => !k || s.k === k); return L.filter((s) => s.seen).length / L.length; };
  return { rows, steps, all: part(), high: part('high'), low: part('low') };
}
if (isMainThread && process.argv[1] === new URL(import.meta.url).pathname) {
  const t0 = Date.now(), quick = process.argv.includes('--quick'), runs = quick ? 6 : +(process.argv.find((a) => a.startsWith('--runs='))?.slice(7) || 200), parts = (az, k) => Array.from({ length: k }, (_, i) => az.filter((_, j) => j % k === i));
  const tasks = [], tag = []; const add = (t, g) => { tasks.push(t); tag.push(g); };
  VARIANTS.forEach((v, i) => parts(AZ, 4).forEach((az) => add({ kind: 'full', v, az, list: true }, ['var', i])));
  for (let s = 1; s <= runs; s++) add({ kind: 'shift', v: MAIN, seed: s, az: AZ }, ['shift', s]);
  for (let n = 24; n <= 36; n++) add({ kind: 'count', n, az: AZ }, ['count', n]);
  const R = await pool(tasks), group = (g, i) => tasks.flatMap((_, k) => (tag[k][0] === g && tag[k][1] === i ? R[k] : [])).sort((a, b) => a.az - b.az);
  const variants = VARIANTS.map((v, i) => { const r = group('var', i), s = r.find((q) => q.az === 180); return { v, main: JSON.stringify(v) === JSON.stringify(MAIN), ...compare(r), curve: s.list, best: { K: s.Kwhere, V: s.Vwhere }, all: r.map(({ list, ...q }) => q) }; }), main = variants.find((q) => q.main);
  const shifts = Array.from({ length: runs }, (_, i) => compare(group('shift', i + 1))), count = Array.from({ length: 13 }, (_, i) => { const r = group('count', 24 + i), m = (k) => r.reduce((a, q) => a + q[k], 0) / r.length; return { n: 24 + i, P: m('P'), V: m('V'), P180: r[30].P, V180: r[30].V }; });
  for (const q of variants) q.year = yearly(q.curve, 40, 300);
  const rank = (k, sg) => [...count].sort((a, b) => sg * (a[k] - b[k])).findIndex((c) => c.n === 30) + 1, S1 = main.readable >= 0.9, S2 = main.year.all >= 0.75, S3 = main.S3, S4 = shifts.filter((s) => s.S3).length / runs, fails = variants.filter((q) => !q.S3).length;
  const verdict = S1 && S2 && S3 && S4 >= 0.8 ? 'supported' : !S3 && fails >= 6 ? 'not supported' : 'cannot tell';
  writeFileSync(new URL('./results.json', import.meta.url), JSON.stringify({ made: new Date().toISOString(), range: RANGE, sun: SUN_RANGE, keys: KEYS, runs, verdict, S1, S2, S3, S4, fails, variants, shifts, count, rank30: { P: rank('P', 1), V: rank('V', -1) } }));
  const f = (x, d = 3) => (x == null ? '-' : x.toFixed(d)); console.log(`range ${RANGE.map((v) => f(v, 2))}  keys ${KEYS.map((k) => f(k.h, 2))}  (${((Date.now() - t0) / 1000).toFixed(0)} s, ${runs} shifted models)`);
  for (const q of variants) console.log(`${q.main ? '*' : ' '} S11 lintel ${q.v.lintel11 ? 'yes' : 'no '} tril ${q.v.trilithons ? 'yes' : 'no '} blue ${q.v.bluestones ? 'yes' : 'no '} | read ${f(q.readable, 2)} | P ${f(q.P.south)} med ${f(q.P.median)} best ${f(q.P.best)} p ${f(q.P.p, 2)} | K ${q.K.south} (${f(q.K.area, 1)} m²) med ${q.K.median} best ${q.K.best} p ${f(q.K.p, 2)} | V ${f(q.V.south, 2)} med ${f(q.V.median, 2)} best ${f(q.V.best, 2)} p ${f(q.V.p, 2)} | S3 ${q.S3} | years ${f(q.year.all, 2)} high ${f(q.year.high, 2)} low ${f(q.year.low, 2)}`);
  console.log('shifted models with S3:', S4, ' P pass', shifts.filter((s) => s.P.pass).length / runs, 'K', shifts.filter((s) => s.K.pass).length / runs, 'V', shifts.filter((s) => s.V.pass).length / runs);
  console.log('stones in the ring:', count.map((c) => `${c.n}: P ${f(c.P)} V ${f(c.V, 2)}`).join(' | ')); console.log('rank of 30:', { P: rank('P', 1), V: rank('V', -1) }, 'of 13'); console.log({ S1, S2, S3, S4, fails, verdict });
}
