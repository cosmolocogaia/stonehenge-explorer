// The surveyed Stonehenge: real positions and sizes, each stone marked measured / reconstructed / guessed.
// survey-data.mjs is made by tools/build-survey.mjs. Metres; x east, y up, z south; 0 = the middle of the ring on the ground.
import { SURVEY, INFO } from './survey-data.mjs';
export { INFO };
export const groundY = (x, z) => INFO.slope.e * x - INFO.slope.n * z;
export const MAIN = { lintel11: false, trilithons: true, bluestones: false };
export const VARIANTS = [false, true].flatMap((lintel11) => [true, false].flatMap((trilithons) => [false, true].map((bluestones) => ({ lintel11, trilithons, bluestones }))));
// the stones of one variant. ring: the 30 uprights with their lintels; lintel11: Stone 11 at full height, with the two lintels it would carry
export function model({ ring = true, lintel11 = false, trilithons = true, bluestones = false, outer = false } = {}) {
  return SURVEY.filter((s) => (!ring && (s.set === 'ring' || s.set === 'lintel') ? false : s.set === 'trilithon' ? trilithons : s.set.startsWith('blue') ? bluestones : s.set === 'station' || s.set === 'heel' ? outer : s.id === 'L111' || s.id === 'L112' ? lintel11 : true))
    .map((s) => (s.id === 'S11' && lintel11 ? { ...s, y1: INFO.under, evidence: 'guessed', note: s.note + ' Shown here at full height: a guess.' } : s));
}
export const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const gauss = (R) => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R());
// the same stones, moved at random within the survey's uncertainty (a lintel goes with its two uprights)
export function shifted(stones, seed) {
  const R = rng(seed), g = (s) => gauss(R) * s, S = INFO.sigma, turn = g(S.turn) * Math.PI / 180, c = Math.cos(turn), k = Math.sin(turn), move = {}, level = g(S.height), tri = {};
  for (const s of stones) if (s.id[0] !== 'L') move[s.id] = [g(S.place), g(S.place)];
  const by = (id) => move[id] || [g(S.place), g(S.place)];
  return stones.map((s) => { let m = move[s.id], up = 0;
    if (s.id[0] === 'L') { const n = +s.id.slice(1), a = n < 140 ? by(`S${(n - 100 + 28) % 30 + 1}`) : by(`S${n === 152 ? 51 : n === 154 ? 53 : n === 156 ? 55 : n === 158 ? 57 : 59}`), b = n < 140 ? by(`S${n - 100}`) : by(`S${n - 100}`); m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
    if (s.set === 'trilithon') up = tri[s.n] ??= g(S.height); else if (s.set === 'lintel' || (s.set === 'ring' && s.y1 > 3.5)) up = level; else up = g(S.height);
    return { ...s, poly: s.poly.map(([x, z]) => { const X = x + m[0], Z = z + m[1]; return [X * c - Z * k, X * k + Z * c]; }), y0: s.id[0] === 'L' ? s.y0 + up : s.y0, y1: s.y1 + up }; });
}
