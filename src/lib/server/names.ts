/** Turns "Raisa Khan" into "raisakhan". Names with no Latin letters get "collector". */
export function slug(name: string) {
  const s = name
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 16);
  return s.length >= 3 ? s : "collector";
}
/** Reads a "data:image/jpeg" photo from the add form. Anything else is refused. */
export function readJpeg(url: string): Buffer | null {
  const head = "data:image/jpeg;base64,";
  if (!url.startsWith(head)) return null;
  const b = Buffer.from(url.slice(head.length), "base64");
  return b.length > 100 && b.length <= 900_000 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? b : null;
}
