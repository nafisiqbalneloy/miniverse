/** Turns a photo from a phone into a cut-out figure. Everything here runs in the visitor's own browser. */

/** Where the slider starts. Low, because a bit of table left over is better than a missing leg. */
export const CAREFUL = 25;

export interface Pixels {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}
export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Makes a plain background see-through. It fills in from the edges of the
 * photo and stops where the colour changes. `strength` goes from 0 (careful)
 * to 100 (removes more). Changes `data` and returns the box around what is
 * left, or null when nothing useful is left or almost nothing was removed.
 */
export function cutBackground({ data: a, width: w, height: h }: Pixels, strength = CAREFUL): Box | null {
  const size = w * h;
  const step = 10 + strength * 0.4; // colour change allowed between neighbours
  const drift = 25 + strength; // and from the edge where the fill began
  const gone = new Uint8Array(size);
  const from = new Int32Array(size);
  const queue = new Int32Array(size);
  let end = 0;
  const start = (p: number) => {
    if (!gone[p]) {
      gone[p] = 1;
      from[p] = p;
      queue[end++] = p;
    }
  };
  for (let x = 0; x < w; x++) {
    start(x);
    start(size - w + x);
  }
  for (let y = 0; y < h; y++) {
    start(y * w);
    start(y * w + w - 1);
  }
  const gap = (p: number, q: number) =>
    Math.abs(a[p * 4] - a[q * 4]) +
    Math.abs(a[p * 4 + 1] - a[q * 4 + 1]) +
    Math.abs(a[p * 4 + 2] - a[q * 4 + 2]);
  const around = (p: number, visit: (q: number) => void) => {
    const x = p % w;
    if (x) visit(p - 1);
    if (x < w - 1) visit(p + 1);
    if (p >= w) visit(p - w);
    if (p < size - w) visit(p + w);
  };
  for (let i = 0; i < end; i++) {
    const p = queue[i];
    around(p, (q) => {
      if (!gone[q] && gap(p, q) < step && gap(from[p], q) < drift) {
        gone[q] = 1;
        from[q] = from[p];
        queue[end++] = q;
      }
    });
  }

  // what is left can be several pieces: keep the figure, drop the crumbs
  const piece = new Int32Array(size).fill(-1);
  const sizes: number[] = [];
  for (let s = 0; s < size; s++) {
    if (gone[s] || piece[s] >= 0) continue;
    const id = sizes.length;
    let head = 0,
      tail = 0;
    queue[tail++] = s;
    piece[s] = id;
    while (head < tail)
      around(queue[head++], (q) => {
        if (!gone[q] && piece[q] < 0) {
          piece[q] = id;
          queue[tail++] = q;
        }
      });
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
      a[p * 4 + 3] = 0;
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
  if (kept < size * 0.03 || kept > size * 0.88) return null;
  // soften the outline so no hard edge of the table shows
  for (let p = 0; p < size; p++) {
    if (gone[p]) continue;
    let edge = false;
    around(p, (q) => (edge ||= !!gone[q]));
    if (edge) a[p * 4 + 3] = 140;
  }
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
}

const canvas = (width: number, height: number) => {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(width));
  c.height = Math.max(1, Math.round(height));
  return c;
};
const FULL = 720,
  SMALL = 200;

function resize(from: CanvasImageSource, w: number, h: number, most: number, at = { x: 0, y: 0 }) {
  const k = Math.min(1, most / Math.max(w, h));
  const c = canvas(w * k, h * k);
  const x = c.getContext("2d")!;
  x.imageSmoothingQuality = "high";
  x.drawImage(from, at.x, at.y, w, h, 0, 0, c.width, c.height);
  return c;
}
/** Opens a photo the right way up, large enough to crop from. */
export async function openPhoto(file: Blob): Promise<HTMLCanvasElement> {
  const img = await createImageBitmap(file, { imageOrientation: "from-image" });
  const c = resize(img, img.width, img.height, 2000);
  img.close();
  return c;
}
/** The part of the photo inside the box, at the size that is saved. Box sides go from 0 to 1. */
export function crop(photo: HTMLCanvasElement, box: { x: number; y: number; w: number; h: number }) {
  const { width: w, height: h } = photo;
  return resize(photo, box.w * w, box.h * h, FULL, { x: box.x * w, y: box.y * h });
}
/** A cut-out copy, or null when the background is too busy to remove. */
export function cutOut(photo: HTMLCanvasElement, strength: number): HTMLCanvasElement | null {
  const px = photo.getContext("2d")!.getImageData(0, 0, photo.width, photo.height);
  const box = cutBackground(px, strength);
  if (!box) return null;
  const c = canvas(box.width, box.height);
  c.getContext("2d")!.putImageData(px, -box.left, -box.top);
  return c;
}
function encode(c: HTMLCanvasElement, cut: boolean, most: number): string {
  for (let k = 1; ; k *= 0.8) {
    const d = resize(c, c.width, c.height, Math.max(c.width, c.height) * k);
    // Safari can't write WebP and gives a PNG back; both keep the see-through part
    const url = d.toDataURL(cut ? "image/webp" : "image/jpeg", 0.86);
    if (url.length < most || k < 0.2) return url;
  }
}
export function forSaving(c: HTMLCanvasElement, cut: boolean) {
  const small = resize(c, c.width, c.height, SMALL);
  return { photo: encode(c, cut, 1_150_000), thumb: encode(small, cut, 190_000), cut };
}
