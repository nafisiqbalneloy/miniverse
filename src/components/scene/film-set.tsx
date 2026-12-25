"use client";
/* eslint-disable @next/next/no-img-element -- collectors' own photos and small local pictures */
import { useRef } from "react";
import { figureSrc } from "@/lib/figure/specs";
import type { Actor, Backdrop, Fig } from "@/lib/model";
import { cn } from "@/lib/utils";

export const BACKDROPS: [Backdrop, string][] = [
  ["sunset", "Sunset"],
  ["rain", "Rain"],
  ["moon", "Moon"],
  ["fire", "Fire"],
];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** A film frame with figures in it. With onMove, figures can be dragged: sideways to place them, up and down to send them back or closer. */
export function FilmSet({
  backdrop,
  title,
  cast,
  figs,
  onMove,
  className,
}: {
  backdrop: Backdrop;
  title: string;
  cast: Actor[];
  figs: Pick<Fig, "id" | "name" | "figure" | "photo">[];
  onMove?: (figId: string, x: number, z: number) => void;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; px: number; py: number; x: number; z: number } | null>(null);
  return (
    <div ref={box} className={cn("set", className)} data-b={backdrop}>
      {cast.map((a) => {
        const f = figs.find((x) => x.id === a.figId);
        if (!f) return null;
        const style = {
          left: `${a.x * 100}%`,
          bottom: `${26 - a.z * 19}%`,
          height: `${36 + a.z * 40}%`,
          zIndex: Math.round(a.z * 40) + 1,
        };
        const pic = (
          <img
            src={f.photo ?? figureSrc(f.figure ?? "comet")}
            alt={f.name}
            draggable={false}
            className={cn(f.photo && "rounded-md border-4 border-white")}
          />
        );
        if (!onMove)
          return (
            <div key={a.figId} className="actor" style={style}>
              {pic}
            </div>
          );
        return (
          <button
            key={a.figId}
            type="button"
            className="actor cursor-grab active:cursor-grabbing"
            style={style}
            aria-label={`${f.name}. Drag, or use the arrow keys to move.`}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { id: a.figId, px: e.clientX, py: e.clientY, x: a.x, z: a.z };
            }}
            onPointerMove={(e) => {
              const d = drag.current,
                r = box.current?.getBoundingClientRect();
              if (d && r)
                onMove(
                  d.id,
                  clamp(d.x + (e.clientX - d.px) / r.width, 0.06, 0.94),
                  clamp(d.z + ((e.clientY - d.py) / r.height) * 2, 0, 1),
                );
            }}
            onPointerUp={() => {
              drag.current = null;
            }}
            onPointerCancel={() => {
              drag.current = null;
            }}
            onKeyDown={(e) => {
              const m = {
                ArrowLeft: [-0.05, 0],
                ArrowRight: [0.05, 0],
                ArrowUp: [0, -0.1],
                ArrowDown: [0, 0.1],
              }[e.key];
              if (m) {
                e.preventDefault();
                onMove(a.figId, clamp(a.x + m[0], 0.06, 0.94), clamp(a.z + m[1], 0, 1));
              }
            }}
          >
            {pic}
          </button>
        );
      })}
      {backdrop === "rain" && <span className="set-rain" />}
      {title && (
        <p className="pointer-events-none absolute inset-x-0 top-[12%] z-[55] px-[6%] text-center text-[clamp(1.05rem,4.4cqw,2.6rem)] leading-tight font-extrabold tracking-tight [text-shadow:0_2px_14px_#000c]">
          {title}
        </p>
      )}
    </div>
  );
}
