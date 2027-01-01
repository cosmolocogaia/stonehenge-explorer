// Reads a JPEG/PNG through macOS `sips` (no packages needed) → { w, h, g: grey, rgb }
import { readFileSync, mkdtempSync, rmSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
export function image(file) {
  const dir = mkdtempSync(join(tmpdir(), 'img-')), out = join(dir, 'x.bmp'); execFileSync('sips', ['-s', 'format', 'bmp', file, '--out', out], { stdio: 'ignore' }); const b = readFileSync(out); rmSync(dir, { recursive: true });
  const o = b.readUInt32LE(10), w = b.readInt32LE(18), h0 = b.readInt32LE(22), bpp = b.readUInt16LE(28) / 8, h = Math.abs(h0), st = Math.ceil(w * bpp / 4) * 4, g = new Uint8Array(w * h), rgb = new Uint8Array(w * h * 3);
  for (let y = 0; y < h; y++) { const r = h0 > 0 ? h - 1 - y : y; for (let x = 0; x < w; x++) { const p = o + r * st + x * bpp; g[y * w + x] = (b[p + 2] * 299 + b[p + 1] * 587 + b[p] * 114) / 1000; rgb[(y * w + x) * 3] = b[p + 2]; rgb[(y * w + x) * 3 + 1] = b[p + 1]; rgb[(y * w + x) * 3 + 2] = b[p]; } }
  return { w, h, g, rgb };
}
