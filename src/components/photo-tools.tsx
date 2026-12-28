"use client";
/* eslint-disable @next/next/no-img-element -- previews made in the browser */
import { useEffect, useMemo, useRef, useState } from "react";
import { removeBackground } from "@/lib/cutout";
import { crop, cutOut, forSaving } from "@/lib/photo";

type Box = { x: number; y: number; w: number; h: number };
const ALL: Box = { x: 0, y: 0, w: 1, h: 1 };
const LEAST = 0.06;
const clamp = (n: number, a = 0, b = 1) => Math.max(a, Math.min(b, n));
export type Ready = () => Promise<ReturnType<typeof forSaving>>;

/** Removes the background by itself and shows how the figure will stand in the case. */
export function PhotoTools({
  photo,
  onReady,
}: {
  photo: HTMLCanvasElement;
  /** gets a function that makes the finished picture, waiting for the cut-out when needed */
  onReady: (r: Ready) => void;
}) {
  const [box, setBox] = useState(ALL);
  const [picking, setPicking] = useState(false);
  const [keep, setKeep] = useState(false);
  const [done, setDone] = useState<{ of: HTMLCanvasElement; cut: HTMLCanvasElement | null } | null>(null);
  const job = useRef<Promise<HTMLCanvasElement | null>>(null);

  const before = useMemo(() => crop(photo, ALL).toDataURL("image/jpeg", 0.85), [photo]);
  const part = useMemo(() => crop(photo, box), [photo, box]);
  useEffect(() => {
    const stop = new AbortController();
    const p = removeBackground(crop(photo, box, 2000), stop.signal).catch(() => cutOut(part));
    job.current = p;
    p.then((cut) => !stop.signal.aborted && setDone({ of: part, cut }));
    return () => stop.abort();
  }, [photo, box, part]);
  useEffect(
    () =>
      onReady(async () => {
        const cut = keep ? null : await job.current;
        return forSaving(cut ?? part, !!cut);
      }),
    [onReady, keep, part],
  );

  const working = !keep && done?.of !== part;
  const cut = !keep && !working ? done!.cut : null;
  const after = useMemo(() => (cut ? cut.toDataURL() : part.toDataURL("image/jpeg", 0.85)), [cut, part]);
  return (
    <>
      <figure className="result">
        <div className={working ? "working" : ""}>
          {picking ? (
            <Crop src={before} onBox={(b) => (setBox(b), setPicking(b === ALL))} />
          ) : (
            <span key={after} className={cut ? "fresh" : "whole"}>
              <img src={after} alt={cut ? "Your figure without its background" : "Your photo"} />
              {working && <i aria-hidden />}
            </span>
          )}
        </div>
        <figcaption role="status">
          {picking
            ? "Drag a box around your figure"
            : working
              ? "Removing the background. The first photo takes a bit longer."
              : cut
                ? "Background gone. Ready for the case!"
                : keep
                  ? "The whole photo goes in the case"
                  : "No figure stood out here, so the whole photo stays. Try picking the figure."}
        </figcaption>
      </figure>
      <div className="row">
        <label className="check !mt-0">
          <input
            type="checkbox"
            checked={keep}
            onChange={(e) => {
              setKeep(e.target.checked);
              setPicking(false);
            }}
          />{" "}
          Keep the background
        </label>
        {!keep && !working && (
          <button type="button" className="b small" onClick={() => setPicking(!picking)}>
            {picking ? "Go back" : "Wrong part? Pick the figure"}
          </button>
        )}
      </div>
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
