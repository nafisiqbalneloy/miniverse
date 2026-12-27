"use client";
/* eslint-disable @next/next/no-img-element -- previews made in the browser */
import { useEffect, useMemo, useRef, useState } from "react";
import { CAREFUL, crop, cutOut, forSaving } from "@/lib/photo";

type Box = { x: number; y: number; w: number; h: number };
const ALL: Box = { x: 0, y: 0, w: 1, h: 1 };
const LEAST = 0.06;
const clamp = (n: number, a = 0, b = 1) => Math.max(a, Math.min(b, n));
export type Ready = () => ReturnType<typeof forSaving>;

/** Crop a photo, cut the background away and see how it will stand in the case. */
export function PhotoTools({
  photo,
  onReady,
}: {
  photo: HTMLCanvasElement;
  /** gets a function that makes the finished picture */
  onReady: (r: Ready) => void;
}) {
  const [box, setBox] = useState(ALL);
  const [strength, setStrength] = useState(CAREFUL);
  const [choice, setChoice] = useState<boolean | null>(null);
  const before = useMemo(() => crop(photo, ALL).toDataURL("image/jpeg", 0.85), [photo]);
  const part = useMemo(() => crop(photo, box), [photo, box]);
  const cut = useMemo(() => cutOut(part, strength), [part, strength]);
  const whole = choice ?? !cut;
  const useCut = !whole && !!cut;
  const after = useMemo(
    () => (useCut ? cut.toDataURL() : part.toDataURL("image/jpeg", 0.85)),
    [useCut, cut, part],
  );
  useEffect(() => onReady(() => forSaving(useCut ? cut : part, useCut)), [onReady, useCut, cut, part]);
  return (
    <>
      <div className="pair tall">
        <figure>
          <div>
            <Crop src={before} onBox={setBox} />
          </div>
          Drag a box around the figure
        </figure>
        <figure>
          <div>
            <img
              src={after}
              alt="How it will look in the case"
              className={useCut ? "" : "rounded border-4 border-white"}
            />
          </div>
          In the case
        </figure>
      </div>
      {!whole && (
        <label className="!mt-0">
          {cut ? "Remove less or more" : "Nothing was cut out. Move this, or keep the background"}
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={strength}
            onChange={(e) => setStrength(Number(e.target.value))}
          />
        </label>
      )}
      <label className="check !mt-2">
        <input type="checkbox" checked={whole} onChange={(e) => setChoice(e.target.checked)} /> Keep the
        background
      </label>
    </>
  );
}

/** Drag to draw a box, pull a corner to change it, drag inside to move it. */
function Crop({ src, onBox }: { src: string; onBox: (b: Box) => void }) {
  const [box, setBox] = useState(ALL);
  const area = useRef<HTMLDivElement>(null);
  const drag = useRef<{ mode: "draw" | "move"; x: number; y: number; from: Box } | null>(null);
  const full = box.w === 1 && box.h === 1;
  const at = (e: React.PointerEvent) => {
    const r = area.current!.getBoundingClientRect();
    return { x: clamp((e.clientX - r.left) / r.width), y: clamp((e.clientY - r.top) / r.height) };
  };
  const done = () => {
    if (!drag.current) return;
    drag.current = null;
    const ok = box.w >= LEAST && box.h >= LEAST;
    if (!ok) setBox(ALL);
    onBox(ok ? box : ALL);
  };
  return (
    <div
      ref={area}
      className="crop"
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        const p = at(e);
        const corner = (e.target as HTMLElement).dataset.corner;
        const inside = p.x > box.x && p.x < box.x + box.w && p.y > box.y && p.y < box.y + box.h;
        if (corner) {
          // the opposite corner stays where it is
          const x = corner.includes("l") ? box.x + box.w : box.x;
          const y = corner.includes("t") ? box.y + box.h : box.y;
          drag.current = { mode: "draw", x, y, from: box };
        } else drag.current = { mode: inside && !full ? "move" : "draw", ...p, from: box };
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const p = at(e);
        setBox(
          d.mode === "move"
            ? {
                ...d.from,
                x: clamp(d.from.x + p.x - d.x, 0, 1 - d.from.w),
                y: clamp(d.from.y + p.y - d.y, 0, 1 - d.from.h),
              }
            : {
                x: Math.min(d.x, p.x),
                y: Math.min(d.y, p.y),
                w: Math.abs(p.x - d.x),
                h: Math.abs(p.y - d.y),
              },
        );
      }}
      onPointerUp={done}
      onPointerCancel={done}
    >
      <img src={src} alt="Your photo" draggable={false} />
      <span
        className="cropbox"
        style={{
          left: `${box.x * 100}%`,
          top: `${box.y * 100}%`,
          width: `${box.w * 100}%`,
          height: `${box.h * 100}%`,
        }}
      >
        {["lt", "rt", "lb", "rb"].map((c) => (
          <i key={c} data-corner={c} className={c} />
        ))}
      </span>
    </div>
  );
}
