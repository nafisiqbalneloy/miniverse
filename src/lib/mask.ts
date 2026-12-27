/** The sums behind the cut-out. No browser parts in here, so it can be tested. */

/** The model looks at pictures of this many pixels on each side. */
export const SIDE = 320;

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Marks small loose pieces as gone and returns the box around the rest with
 * its number of pixels, or null when nothing is left.
 */
export function dropCrumbs(gone: Uint8Array, w: number, h: number): (Box & { kept: number }) | null {
  const size = w * h;
  const queue = new Int32Array(size);
  const piece = new Int32Array(size).fill(-1);
  const sizes: number[] = [];
  for (let s = 0; s < size; s++) {
    if (gone[s] || piece[s] >= 0) continue;
    const id = sizes.length;
    let head = 0,
      tail = 0;
    const add = (q: number) => {
      if (!gone[q] && piece[q] < 0) {
        piece[q] = id;
        queue[tail++] = q;
      }
    };
    add(s);
    while (head < tail) around(queue[head++], w, size, add);
    sizes.push(tail);
  }
  const least = sizes.reduce((m, n) => Math.max(m, n), 0) * 0.03;
  let left = w,
    right = -1,
    top = h,
    bottom = -1,
    kept = 0;
  for (let p = 0; p < size; p++) {
    if (gone[p] || sizes[piece[p]] < least) {
      gone[p] = 1;
      continue;
    }
    kept++;
    const x = p % w,
      y = (p / w) | 0;
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  return kept ? { left, top, width: right - left + 1, height: bottom - top + 1, kept } : null;
}
/** Visits the pixels above, below, left and right of `p`. */
export function around(p: number, w: number, size: number, visit: (q: number) => void) {
  const x = p % w;
  if (x) visit(p - 1);
  if (x < w - 1) visit(p + 1);
  if (p >= w) visit(p - w);
  if (p < size - w) visit(p + w);
}

/** What the model wants to see: colours around zero. `light` below 1 brightens dark photos. */
export function toInput(rgba: Uint8ClampedArray, light: number, flip: boolean): Float32Array {
  const n = SIDE * SIDE;
  const out = new Float32Array(n * 3);
  const value = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** light);
  let top = 1e-6;
  for (let p = 0; p < n; p++)
    top = Math.max(top, value[rgba[p * 4]], value[rgba[p * 4 + 1]], value[rgba[p * 4 + 2]]);
  const mean = [0.485, 0.456, 0.406],
    spread = [0.229, 0.224, 0.225];
  for (let y = 0; y < SIDE; y++)
    for (let x = 0; x < SIDE; x++) {
      const from = (y * SIDE + (flip ? SIDE - 1 - x : x)) * 4;
      for (let c = 0; c < 3; c++)
        out[c * n + y * SIDE + x] = (value[rgba[from + c]] / top - mean[c]) / spread[c];
    }
  return out;
}

/** The model's answer from 0 to 1, or null when it saw nothing that stands out. */
export function readMask(raw: Float32Array, flip: boolean): Float32Array | null {
  let low = Infinity,
    high = -Infinity;
  for (const v of raw) {
    low = Math.min(low, v);
    high = Math.max(high, v);
  }
  if (!(high > 0.4)) return null;
  const out = new Float32Array(raw.length);
  for (let p = 0; p < raw.length; p++) {
    const x = p % SIDE;
    out[p] = (raw[flip ? p - x + SIDE - 1 - x : p] - low) / (high - low);
  }
  return out;
}

/** The figure's box in a first look at the whole photo. Sides go from 0 to 1. */
export function findFigure(mask: Float32Array) {
  const b = dropCrumbs(
    Uint8Array.from(mask, (v) => (v > 0.5 ? 0 : 1)),
    SIDE,
    SIDE,
  );
  if (!b || b.kept < 60) return null;
  return { x: b.left / SIDE, y: b.top / SIDE, w: b.width / SIDE, h: b.height / SIDE };
}

/** Turns an averaged mask into see-through values: unsure pixels are pushed to one side. */
export function toAlpha(
  mask: Float32Array,
  w: number,
  h: number,
): { alpha: Uint8ClampedArray; box: Box } | null {
  const alpha = new Uint8ClampedArray(mask.length);
  for (let p = 0; p < mask.length; p++) alpha[p] = ((mask[p] - 0.38) / 0.3) * 255;
  const gone = Uint8Array.from(alpha, (v) => (v ? 0 : 1));
  const b = dropCrumbs(gone, w, h);
  if (!b) return null;
  for (let p = 0; p < mask.length; p++) if (gone[p]) alpha[p] = 0;
  return { alpha, box: { left: b.left, top: b.top, width: b.width, height: b.height } };
}
