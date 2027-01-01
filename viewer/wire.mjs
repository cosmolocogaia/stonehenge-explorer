// The stones as wires: only their edges, or only a path through their centres, so that the sky and the ground can be seen through them.
//   drawWires(g, C, k, { stones, evidence, selected, spine, front })   C: camera, k: size of a screen dot, spine: the path instead of the edges, front: without the edges that a stone hides
// The edges are those of the surveyed outlines, without the worn surface. Near stones are bright, far ones pale.
import { projectDir, clamp } from '../core/scene.mjs'; import { groundY } from '../core/survey.mjs'; import { edge } from './compass.mjs'; import { TINT } from './stones.mjs';
const css = (c) => `rgb(${c.map((v) => Math.round(255 * Math.sqrt(v))).join(' ')})`, PLAIN = '#f1ead6', GOLD = '#ffcf7a';
// the edges of a stone: round the foot, round the top, and one up each corner
export const edges = (s) => s.poly.flatMap(([x, z], i) => { const [X, Z] = s.poly[(i + 1) % s.poly.length]; return [[[x, s.y0, z], [X, s.y0, Z]], [[x, s.y1, z], [X, s.y1, Z]], [[x, s.y0, z], [x, s.y1, z]]]; });
const middle = (P) => { let A = 0, x = 0, z = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length], c = p[0] * q[1] - q[0] * p[1]; A += c; x += (p[0] + q[0]) * c; z += (p[1] + q[1]) * c; }); return [x / (3 * A), z / (3 * A)]; };
const along = (P) => { let best = [0, P[0], P[0]]; for (const a of P) for (const b of P) { const l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (l > best[0]) best = [l, a, b]; } return best; };   // the longest way across an outline
// the stones reduced to one path: up the middle of an upright, along the middle of its lintel to the next upright, and down again. A stone that lies flat is a line along its length → Map id → [from, to]
export function spine(stones) {
  const out = new Map(), top = new Map(), up = stones.filter((s) => s.id[0] !== 'L'), mid = new Map(stones.map((s) => [s, middle(s.poly)]));
  const lying = (s, y) => { const [l, a, b] = along(s.poly), m = mid.get(s), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return [[m[0] - d[0] * l / 2, y, m[1] - d[1] * l / 2], [m[0] + d[0] * l / 2, y, m[1] + d[1] * l / 2]]; };
  for (const s of stones) if (s.id[0] === 'L') {
    const m = mid.get(s), y = (s.y0 + s.y1) / 2, reach = along(s.poly)[0] / 2 + 0.3, on = up.filter((u) => Math.abs(u.y1 - s.y0) < 0.1).map((u) => [Math.hypot(mid.get(u)[0] - m[0], mid.get(u)[1] - m[1]), u]).filter((q) => q[0] < reach).sort((a, b) => a[0] - b[0]).slice(0, 2).map((q) => q[1]);
    for (const u of on) top.set(u, y); out.set(s.id, on.length === 2 ? on.map((u) => [mid.get(u)[0], y, mid.get(u)[1]]) : lying(s, y));
  }
  for (const s of up) { const m = mid.get(s); out.set(s.id, s.y1 - s.y0 < 0.35 * along(s.poly)[0] ? lying(s, (s.y0 + s.y1) / 2) : [[m[0], s.y0, m[1]], [m[0], top.get(s) ?? s.y1, m[1]]]); }
  return out;
}
// hidden lines. A stone is the space inside its planes [nx, ny, nz, c]: n·p ≤ c. They lie 1 cm inside its faces, so that its own edges and a stone that touches it are not hidden by rounding
const GAP = 0.01, block = (s) => { const P = s.poly, m = middle(P), planes = [[0, 1, 0, s.y1 - GAP], [0, -1, 0, -s.y0 - GAP]]; P.forEach((p, i) => { const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 1e-6) return; let x = (q[1] - p[1]) / l, z = (p[0] - q[0]) / l; if (x * (m[0] - p[0]) + z * (m[1] - p[1]) > 0) { x = -x; z = -z; } planes.push([x, 0, z, x * p[0] + z * p[1] - GAP]); }); const o = [m[0], (s.y0 + s.y1) / 2, m[1]]; return { planes, o, r: Math.hypot((s.y1 - s.y0) / 2, ...[Math.max(...P.map((p) => Math.hypot(p[0] - m[0], p[1] - m[1])))]) }; };
// the parts of the edge a → b that the eye sees past the blocks: [[from, to], …], 0 at a and 1 at b. Every point between the eye and the edge is
// eye + u (a − eye) + v (b − a) with 0 ≤ v ≤ u ≤ 1. That triangle is cut by the planes of a block; what is left hides the edge from the smallest to the largest v / u
export function seen(eye, a, b, blocks) {
  const hid = [], A = a.map((v, i) => v - eye[i]), B = b.map((v, i) => v - a[i]);
  for (const { planes } of blocks) {
    let T = [[0, 0], [1, 0], [1, 1]], inside = true;
    for (const [x, y, z, c] of planes) { const e = x * eye[0] + y * eye[1] + z * eye[2] - c, p = x * A[0] + y * A[1] + z * A[2], q = x * B[0] + y * B[1] + z * B[2], f = (t) => e + t[0] * p + t[1] * q, O = []; if (e > 0) inside = false;
      T.forEach((s, i) => { const t = T[(i + 1) % T.length], g = f(s), h = f(t); if (g <= 0) O.push(s); if ((g < 0 && h > 0) || (g > 0 && h < 0)) { const w = g / (g - h); O.push([s[0] + (t[0] - s[0]) * w, s[1] + (t[1] - s[1]) * w]); } }); T = O; if (T.length < 2) break; }
    if (inside || T.length < 2) continue; const R = T.filter((t) => t[0] > 1e-9).map((t) => t[1] / t[0]); if (R.length > 1) hid.push([Math.min(...R), Math.max(...R)]);
  }
  hid.sort((p, q) => p[0] - q[0]); const out = []; let at = 0; for (const [p, q] of hid) { if (p > at + 1e-3) out.push([at, p]); at = Math.max(at, q); } if (at < 1 - 1e-3) out.push([at, 1]); return out;
}
// each stone's edges that can be seen from the eye. What stands in the ground starts at the grass
export function fronts(stones, eye) {
  const Q = stones.map((s) => { const b = block(s), d = b.o.map((v, i) => v - eye[i]), l = Math.hypot(...d) || 1e-6; return { ...b, s, l, d: d.map((v) => v / l), a: b.r >= l ? Math.PI : Math.asin(b.r / l) }; });
  return new Map(Q.map((q) => { const near = Q.filter((o) => o.l - o.r < q.l + q.r && Math.acos(clamp(o.d[0] * q.d[0] + o.d[1] * q.d[1] + o.d[2] * q.d[2], -1, 1)) <= o.a + q.a), up = (p) => [p[0], Math.max(p[1], Math.min(q.s.y1, groundY(p[0], p[2]))), p[2]];
    return [q.s.id, edges(q.s).flatMap(([a, b]) => { a = up(a); b = up(b); return seen(eye, a, b, near).map(([f, t]) => [f, t].map((w) => a.map((v, i) => v + (b[i] - v) * w))); })]; }));
}
export function drawWires(g, C, k, { stones, evidence, selected, spine: path, front }) {
  const bones = path && spine(stones), some = front && fronts(stones, C.pos);
  const L = stones.map((s) => { const n = s.poly.length, m = s.poly.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]); return { s, far: Math.hypot(m[0] - C.pos[0], (s.y0 + s.y1) / 2 - C.pos[1], m[1] - C.pos[2]) }; }).sort((a, b) => b.far - a.far), near = L.length ? L.at(-1).far : 0;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  for (const { s, far } of L) {
    const on = s.id === selected, tint = evidence && TINT[s.evidence]; g.beginPath();
    for (const [a, b] of bones ? [bones.get(s.id)] : some ? some.get(s.id) : edges(s)) {
      if (!C.stereo) { const q = edge(C, a, b); if (q) { g.moveTo(...q[0]); g.lineTo(...q[1]); } continue; }
      const n = Math.max(1, Math.min(24, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / Math.max(0.4, far * 0.08)))); let pen = false;   // straight edges are arcs in the stereographic picture
      for (let i = 0; i <= n; i++) { const p = projectDir(C, a.map((v, j) => v + (b[j] - v) * i / n - C.pos[j])); if (!p) { pen = false; continue; } pen ? g.lineTo(...p) : g.moveTo(...p); pen = true; }
    }
    const w = (on ? 2.4 : 1.3) * (bones ? 1.5 : 1) * k; g.globalAlpha = 0.35; g.strokeStyle = '#0c100a'; g.lineWidth = w + 1.6 * k; g.stroke(); g.globalAlpha = on ? 1 : clamp(1.05 - (far - near) / 45, 0.35, 0.95); g.strokeStyle = on ? GOLD : tint ? css(tint) : PLAIN; g.lineWidth = w; g.stroke();
  }
  g.restore();
}
