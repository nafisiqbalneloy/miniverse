import { cn } from "@/lib/utils";

/**
 * The MiniVerse mascot: a minifigure drawn on a 12x13 pixel grid.
 * o = accent (head, hands, badge)   d = torso (ink)
 * g = legs (muted)                  k = face details
 */
export const ROWS = [
  "....oooo....",
  "..oooooooo..",
  "..okooooko..",
  "..oookkooo..",
  "..oooooooo..",
  "..dddddddd..",
  ".dd.dood.dd.",
  ".dd.dddd.dd.",
  ".oo.dddd.oo.",
  "...gggggg...",
  "...gg..gg...",
  "...gg..gg...",
  "..ggg..ggg..",
];

const FILL: Record<string, string> = {
  o: "var(--primary)",
  d: "var(--foreground)",
  g: "var(--muted-foreground)",
  k: "var(--pixel-eye)",
};

export const MASCOT_COLS = ROWS[0].length;
export const MASCOT_ROWS = ROWS.length;

export function PixelMascot({
  size = 32,
  className,
  title,
}: {
  /** rendered height in px (width follows the grid ratio) */
  size?: number;
  className?: string;
  title?: string;
}) {
  const width = Math.round((size * MASCOT_COLS) / MASCOT_ROWS);
  return (
    <svg
      viewBox={`0 0 ${MASCOT_COLS} ${MASCOT_ROWS}`}
      width={width}
      height={size}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={cn("pixel-rendering shrink-0", className)}
    >
      {title ? <title>{title}</title> : null}
      {ROWS.flatMap((row, y) =>
        [...row].map((c, x) =>
          c === "." ? null : (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={1}
              height={1}
              fill={FILL[c]}
            />
          ),
        ),
      )}
    </svg>
  );
}
