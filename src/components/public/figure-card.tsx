import { PixelPlaceholder } from "@/components/minifigs/pixel-placeholder";
import { Stars } from "@/components/minifigs/star-rating";
import { StatusBadge } from "@/components/minifigs/status-badge";
import type { MinifigStatus } from "@/lib/types";

/** A figure on a public page: photo, name, status, rating and review. No price, no private notes. */
export function PublicFigureCard({
  id,
  name,
  subtitle,
  status,
  rating,
  review,
  photoUrl,
}: {
  id: string;
  name: string;
  subtitle?: string | null;
  status: MinifigStatus;
  rating: number | null;
  review: string | null;
  photoUrl?: string;
}) {
  return (
    <li className="flex flex-col rounded-[10px] border bg-card">
      <div className="aspect-square overflow-hidden rounded-t-[10px] bg-muted">
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- signed URL
          <img src={photoUrl} alt={name} className="size-full object-cover" />
        ) : (
          <PixelPlaceholder seed={id} name={name} />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <p className="truncate text-sm font-medium">{name}</p>
        {subtitle && <p className="truncate text-xs text-muted-foreground">{subtitle}</p>}
        <div className="flex items-center justify-between gap-2">
          <StatusBadge status={status} />
          <Stars value={rating} />
        </div>
        {review && <p className="mt-1 line-clamp-3 text-xs text-muted-foreground">&ldquo;{review}&rdquo;</p>}
      </div>
    </li>
  );
}
