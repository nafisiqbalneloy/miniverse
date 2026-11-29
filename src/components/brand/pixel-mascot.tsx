import { cn } from "@/lib/utils";

/**
 * The MiniVerse mascot: a minifigure drawn on an 11x12 pixel grid.
 * "o" = accent colour, "k" = eye/ink, "." = empty.
 */
const ROWS = [
  "....ooo....",
  "..ooooooo..",
  "..okoooko..",
  "..ooooooo..",
  "..ooooooo..",
  ".ooooooooo.",
  "oo.ooooo.oo",
  "oo.ooooo.oo",
  "...ooooo...",
  "...oo.oo...",
  "...oo.oo...",
  "..ooo.ooo..",
];

export const MASCOT_COLS = 11;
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
              fill={c === "k" ? "var(--pixel-eye)" : "var(--primary)"}
            />
          ),
        ),
      )}
    </svg>
  );
}
