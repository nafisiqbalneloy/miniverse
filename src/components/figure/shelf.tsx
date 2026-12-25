"use client";
/* eslint-disable @next/next/no-img-element -- collectors' own photos and small local pictures */

import type { Fig } from "@/lib/model";
import { figureSrc, type FigureKey } from "@/lib/figure/specs";
import { cn } from "@/lib/utils";

/** One figure standing up: a sample figure, a framed photo, or an outline when there is no photo yet. */
export function Figure({
  fig,
  className,
  alt = "",
}: {
  fig: Pick<Fig, "figure" | "photo" | "status">;
  className?: string;
  alt?: string;
}) {
  if (fig.photo)
    return (
      <img
        src={fig.photo}
        alt={alt}
        className={cn(
          "fig w-auto rounded-md border-4 border-white object-cover shadow-md aspect-[4/5]",
          fig.status === "wishlist" && "opacity-45 grayscale",
          className,
        )}
      />
    );
  return (
    <img
      src={figureSrc(fig.figure ?? "comet")}
      alt={alt}
      className={cn(
        "fig w-auto object-contain object-bottom",
        (fig.status === "wishlist" || !fig.figure) && "wanted",
        className,
      )}
    />
  );
}

export function Avatar({
  figure,
  size = 40,
  className,
}: {
  figure: FigureKey;
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={cn("relative block shrink-0 overflow-hidden rounded-md bg-sun", className)}
      style={{ width: size, height: size }}
    >
      <img
        src={figureSrc(figure)}
        alt=""
        className="absolute max-w-none"
        style={{ width: size * 1.75, left: -size * 0.37, top: -size * 0.5 }}
      />
    </span>
  );
}

export function Shelf({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <ul
      className={cn(
        "shelf grid grid-cols-2 rounded-lg sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
        className,
      )}
    >
      {children}
    </ul>
  );
}

export function ShelfItem({
  fig,
  tag,
  onClick,
  className,
}: {
  fig: Fig;
  tag?: React.ReactNode;
  onClick: () => void;
  className?: string;
}) {
  return (
    <li className="contents">
      <button type="button" onClick={onClick} className={cn("shelf-cell", className)}>
        <span className="shelf-stand h-48 pt-6 sm:h-56">
          <span className="land block h-full">
            <Figure fig={fig} className={fig.photo ? "mt-[12%] h-[88%]" : "h-full"} />
          </span>
        </span>
        <span className="shelf-board block">
          <span className="shelf-tag">{fig.name}</span>
        </span>
        {tag && <span className="shelf-note block">{tag}</span>}
      </button>
    </li>
  );
}
