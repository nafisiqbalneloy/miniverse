import { ROWS } from "@/components/brand/pixel-mascot";
import { cn } from "@/lib/utils";

export interface Palette {
  head: string;
  torso: string;
  legs: string;
}

/** Colour sets for the decorative figures. Fixed colours so they look the same in light and dark. */
export const PALETTES: Palette[] = [
  { head: "#F2C14E", torso: "#D9573F", legs: "#3B4A5A" },
  { head: "#F2C14E", torso: "#2E9E83", legs: "#34495E" },
  { head: "#F2C14E", torso: "#D6577A", legs: "#4A3B47" },
  { head: "#E8895F", torso: "#F2C14E", legs: "#3F3A36" },
  { head: "#F2C14E", torso: "#3E8ED0", legs: "#3C3C4A" },
  { head: "#F2C14E", torso: "#7BA343", legs: "#3B3F36" },
];

const CELLS = ROWS.flatMap((row, y) =>
  row.split("").flatMap((c, x) => (c === "." ? [] : [{ x, y, c }])),
);

export function paletteFor(seed: string): Palette {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return PALETTES[h % PALETTES.length];
}

export function PixelFigure({
  palette,
  className,
}: {
  palette: Palette;
  className?: string;
}) {
  const fill: Record<string, string> = {
    o: palette.head,
    d: palette.torso,
    g: palette.legs,
    k: "#1C1917",
  };
  return (
    <svg
      viewBox="0 0 12 13"
      shapeRendering="crispEdges"
      className={cn("h-full w-full", className)}
      aria-hidden
    >
      {CELLS.map((c) => (
        <rect key={`${c.x}-${c.y}`} x={c.x} y={c.y} width="1" height="1" fill={fill[c.c]} />
      ))}
    </svg>
  );
}
