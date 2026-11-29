import { PixelSprite } from "@/components/brand/pixel-sprite";
import { HEROES_BY_NAME } from "@/components/landing/heroes";
import { specFromSeed } from "@/lib/sprites";
import { cn } from "@/lib/utils";

/**
 * Pixel-art figure used when a figure has no photo. Known hero names get
 * their own costume; anything else gets a stable made-up one from the seed.
 */
export function PixelPlaceholder({
  seed,
  name,
  className,
}: {
  seed: string;
  name?: string;
  className?: string;
}) {
  const spec = (name && HEROES_BY_NAME.get(name.trim().toLowerCase())) || specFromSeed(seed);
  return (
    <div className={cn("flex size-full items-end justify-center bg-muted p-[12%]", className)}>
      <PixelSprite spec={spec} />
    </div>
  );
}
