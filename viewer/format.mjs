// The formats of the saved picture. free: as large as the window and with its shape. The others have a fixed shape and size; the viewer shows them as a frame.
//   FORMATS[name] → [width, height] in dots, or undefined for free     rect(name, w, h) → [left, top, width, height] of the frame in a window of w × h
export const FORMATS = { square: [2160, 2160], portrait: [2160, 2700], landscape: [3840, 2160] };
export function rect(name, w, h) { const f = FORMATS[name]; if (!f) return [0, 0, w, h]; const gap = Math.min(w, h) < 420 ? 8 : 18, s = Math.max(1e-3, Math.min((w - 2 * gap) / f[0], (h - 2 * gap) / f[1])); return [(w - f[0] * s) / 2, (h - f[1] * s) / 2, f[0] * s, f[1] * s]; }
