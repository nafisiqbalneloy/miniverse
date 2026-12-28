/** Finds the figure in a photo and removes everything else. The photo never leaves the browser for this. */
import { findFigure, readMask, SIDE, toAlpha, toInput } from "./mask";

const MOST = 720;
/** Looks at the figure from close and from further away, brighter and mirrored. The average is much cleaner than one look. */
const LOOKS = [
  { room: 0.15, light: 1, flip: false },
  { room: 0.15, light: 0.6, flip: true },
  { room: 0.3, light: 1, flip: true },
  { room: 0.3, light: 0.6, flip: false },
  { room: 0.5, light: 1, flip: false },
  { room: 0.5, light: 0.6, flip: true },
];

let worker: Worker | null = null;
let last = 0;
const waiting = new Map<number, { yes: (m: Float32Array) => void; no: (e: Error) => void }>();
function stop(e: Error) {
  worker?.terminate();
  worker = null;
  for (const w of waiting.values()) w.no(e);
  waiting.clear();
}
/** Fetches the model (8 MB, once) so that it is ready when the first photo is chosen. */
export function warmUp(): Worker {
  if (worker) return worker;
  worker = new Worker(new URL("./cutout.worker.ts", import.meta.url), { type: "module" });
  worker.onmessage = ({ data }: MessageEvent<{ id: number; mask?: Float32Array; error?: string }>) => {
    const w = waiting.get(data.id);
    waiting.delete(data.id);
    if (data.mask) w?.yes(data.mask);
    else {
      w?.no(new Error(data.error));
      stop(new Error(data.error)); // the next photo starts afresh
    }
  };
  worker.onerror = () => stop(new Error("The cut-out could not start"));
  return worker;
}
function ask(input: Float32Array): Promise<Float32Array> {
  return new Promise((yes, no) => {
    const id = ++last;
    waiting.set(id, { yes, no });
    warmUp().postMessage({ id, input }, [input.buffer]);
  });
}

function sheet(width: number, height: number) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(width));
  c.height = Math.max(1, Math.round(height));
  const x = c.getContext("2d", { willReadFrequently: true })!;
  x.imageSmoothingQuality = "high";
  return { c, x };
}
interface Area {
  x: number;
  y: number;
  w: number;
  h: number;
}
async function look(photo: HTMLCanvasElement, at: Area, light: number, flip: boolean) {
  const { x } = sheet(SIDE, SIDE);
  x.drawImage(photo, at.x, at.y, at.w, at.h, 0, 0, SIDE, SIDE);
  return readMask(await ask(toInput(x.getImageData(0, 0, SIDE, SIDE).data, light, flip)), flip);
}

/** The figure alone, cropped to its outline. Null when no figure stands out. Throws when the model can't run. */
export async function removeBackground(
  photo: HTMLCanvasElement,
  signal: AbortSignal,
): Promise<HTMLCanvasElement | null> {
  const { width: W, height: H } = photo;
  const first = await look(photo, { x: 0, y: 0, w: W, h: H }, 1, false);
  const found = first && findFigure(first);
  if (!found) return null;
  const fig = { x: found.x * W, y: found.y * H, w: found.w * W, h: found.h * H };
  const long = Math.max(fig.w, fig.h);
  const area = (room: number): Area => {
    const x = Math.max(0, fig.x - room * long),
      y = Math.max(0, fig.y - room * long);
    return {
      x,
      y,
      w: Math.min(W, fig.x + fig.w + room * long) - x,
      h: Math.min(H, fig.y + fig.h + room * long) - y,
    };
  };

  const all = area(0.5);
  const k = Math.min(1, MOST / long);
  const out = sheet(all.w * k, all.h * k);
  const { width: w, height: h } = out.c;
  const sum = new Float32Array(w * h);
  const small = sheet(SIDE, SIDE);
  const large = sheet(w, h);
  for (const { room, light, flip } of LOOKS) {
    if (signal.aborted) return null; // the window was closed or another part was picked
    const at = area(room);
    const mask = await look(photo, at, light, flip);
    if (!mask) continue;
    const grey = small.x.createImageData(SIDE, SIDE);
    for (let p = 0; p < mask.length; p++) {
      grey.data[p * 4] = mask[p] * 255;
      grey.data[p * 4 + 3] = 255;
    }
    small.x.putImageData(grey, 0, 0);
    large.x.clearRect(0, 0, w, h);
    large.x.drawImage(small.c, (at.x - all.x) * k, (at.y - all.y) * k, at.w * k, at.h * k);
    const { data } = large.x.getImageData(0, 0, w, h);
    for (let p = 0; p < sum.length; p++) sum[p] += data[p * 4] / 255 / LOOKS.length;
  }
  const done = toAlpha(sum, w, h);
  if (!done) return null;

  out.x.drawImage(photo, all.x, all.y, all.w, all.h, 0, 0, w, h);
  const px = out.x.getImageData(0, 0, w, h);
  for (let p = 0; p < done.alpha.length; p++) px.data[p * 4 + 3] = done.alpha[p];
  const { left, top, width, height } = done.box;
  const cut = sheet(width, height);
  cut.x.putImageData(px, -left, -top);
  return cut.c;
}
