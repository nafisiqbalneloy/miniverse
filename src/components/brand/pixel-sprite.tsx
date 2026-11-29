import { spriteCells, type SpriteSpec } from "@/lib/sprites";
import { cn } from "@/lib/utils";

/** Draws a pixel figure from a SpriteSpec. Decorative. */
export function PixelSprite({ spec, className }: { spec: SpriteSpec; className?: string }) {
  return (
    <svg
      viewBox="0 0 12 13"
      shapeRendering="crispEdges"
      className={cn("h-full w-full", className)}
      aria-hidden
    >
      {spriteCells(spec).map((c) => (
        <rect key={`${c.x}-${c.y}`} x={c.x} y={c.y} width="1" height="1" fill={c.fill} />
      ))}
    </svg>
  );
}
