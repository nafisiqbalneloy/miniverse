import { cn } from "@/lib/utils";

/** Deterministic number from a string, so a figure always gets the same picture. */
function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const COLORS = ["var(--primary)", "var(--foreground)", "var(--muted-foreground)"];

/**
 * Generated pixel-art face used when a figure has no photo.
 * A 7x7 grid, mirrored left to right, seeded by the figure's id.
 */
export function PixelPlaceholder({ seed, className }: { seed: string; className?: string }) {
  const h = hash(seed);
  const cells: { x: number; y: number; fill: string }[] = [];
  for (let y = 0; y < 7; y++) {
    for (let x = 0; x < 4; x++) {
      const bit = (h >> (y * 4 + x)) & 1;
      if (!bit) continue;
      const fill = COLORS[(h >> (28 - ((x + y) % 4))) % COLORS.length];
      cells.push({ x, y, fill });
      if (x < 3) cells.push({ x: 6 - x, y, fill });
    }
  }
  return (
    <svg
      viewBox="0 0 7 7"
      shapeRendering="crispEdges"
      className={cn("size-full bg-muted p-[14%]", className)}
      aria-hidden
    >
      {cells.map((c) => (
        <rect key={`${c.x}-${c.y}`} x={c.x} y={c.y} width="1" height="1" fill={c.fill} />
      ))}
    </svg>
  );
}
