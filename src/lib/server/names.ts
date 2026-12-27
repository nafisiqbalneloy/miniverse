/** Turns "Raisa Khan" into "raisakhan". Names with no Latin letters get "collector". */
export function slug(name: string) {
  const s = name
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 16);
  return s.length >= 3 ? s : "collector";
}

const START: Record<string, (b: Buffer) => boolean> = {
  "image/jpeg": (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  "image/png": (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  "image/webp": (b) => b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP",
};
/** Reads a photo sent as a data address. The first bytes must match the type it claims to be. */
export function readImage(url: string, max: number): { mime: string; bytes: Buffer } | null {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,/.exec(url);
  if (!m) return null;
  const bytes = Buffer.from(url.slice(m[0].length), "base64");
  return bytes.length > 60 && bytes.length <= max && START[m[1]](bytes) ? { mime: m[1], bytes } : null;
}
