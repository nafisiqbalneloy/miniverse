"use client";

import { useEffect, useRef, useState } from "react";
import type * as THREE from "three";
import type { BuiltFigure } from "@/lib/figure/build";
import type { FigureSpec } from "@/lib/figure/specs";
import { cn } from "@/lib/utils";

/** The live 3D figure. Turns with the pointer, spins when dragged, waves when tapped. */
export function FigureStage({
  spec,
  fallback,
  className,
  onTap,
}: {
  spec: FigureSpec;
  fallback: string;
  className?: string;
  onTap?: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const api = useRef<{ show: (s: FigureSpec) => void; turn: (d: number) => void } | null>(null);
  const specRef = useRef(spec);
  const tapRef = useRef(onTap);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    tapRef.current = onTap;
  }, [onTap]);

  useEffect(() => {
    specRef.current = spec;
    api.current?.show(spec);
  }, [spec]);

  useEffect(() => {
    let stop = false;
    let cleanup = () => {};
    (async () => {
      const [{ buildFigure, disposeFigure }, { setupScene, castShadows }] = await Promise.all([
        import("@/lib/figure/build"),
        import("@/lib/figure/scene"),
      ]);
      const canvas = canvasRef.current;
      if (stop || !canvas) return;
      let kit: ReturnType<typeof setupScene>;
      try {
        kit = setupScene(canvas);
      } catch {
        return;
      } // no WebGL: the still picture stays
      const { renderer, scene, camera, env } = kit;
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      let fig: BuiltFigure | null = null;
      let rest = 0;
      let drag: { x: number; at: number; moved: boolean } | null = null;
      let spin = -0.36,
        look = 0,
        tilt = 0,
        pop = 0,
        wave = 0,
        last = 0,
        raf = 0,
        visible = true;

      const show = (s: FigureSpec) => {
        if (fig) {
          scene.remove(fig.root);
          disposeFigure(fig.root as THREE.Object3D);
        }
        fig = buildFigure(s);
        castShadows(fig.root);
        rest = fig.armL.rotation.z;
        scene.add(fig.root);
        pop = 1;
        if (calm) frame(performance.now());
      };
      const size = () => {
        const { clientWidth: w, clientHeight: h } = canvas;
        if (!w || !h) return;
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        // keep the whole figure in view on narrow and wide stages
        const dist = Math.max(10.7, 6.4 / camera.aspect);
        const mid = dist * Math.tan((12 * Math.PI) / 180) - 0.1; // feet at the bottom edge
        camera.position.set(0, mid + 0.55, dist);
        camera.lookAt(0, mid, 0);
        camera.updateProjectionMatrix();
        if (calm) frame(performance.now());
      };
      function frame(t: number) {
        const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
        last = t;
        if (!fig) return;
        const k = 1 - Math.exp(-dt * 7);
        const { root, head, armL, armR } = fig;
        root.rotation.y += (spin - root.rotation.y) * k;
        head.rotation.y += (look - head.rotation.y) * k;
        head.rotation.x += (tilt - head.rotation.x) * k;
        pop = calm ? 0 : Math.max(0, pop - dt * 3);
        wave = Math.max(0, wave - dt * 0.7);
        const s = 1 - 0.07 * Math.sin(pop * Math.PI);
        root.scale.set(2 - s, s, 2 - s);
        const breathe = calm ? 0 : Math.sin(t / 900) * 0.035;
        armR.rotation.z = -rest - breathe;
        armL.rotation.z = rest + breathe - Math.min(1, wave * 3) * (2.2 + Math.sin(t / 85) * 0.28);
        renderer.render(scene, camera);
      }
      const loop = (t: number) => {
        frame(t);
        raf = visible ? requestAnimationFrame(loop) : 0;
      };
      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible && !raf && !calm) raf = requestAnimationFrame(loop);
      });
      const move = (e: PointerEvent) => {
        if (drag) {
          if (Math.abs(e.clientX - drag.x) > 4) drag.moved = true;
          spin = drag.at + (e.clientX - drag.x) * 0.012;
          if (calm) {
            fig!.root.rotation.y = spin;
            frame(performance.now());
          }
          return;
        }
        if (e.pointerType !== "mouse") return;
        const r = canvas.getBoundingClientRect();
        look = Math.max(-0.6, Math.min(0.75, ((e.clientX - r.left - r.width / 2) / innerWidth) * 1.5 + 0.25));
        tilt = Math.max(-0.25, Math.min(0.3, ((e.clientY - r.top - r.height * 0.35) / innerHeight) * 0.6));
      };
      const down = (e: PointerEvent) => {
        drag = { x: e.clientX, at: spin, moved: false };
        canvas.setPointerCapture(e.pointerId);
      };
      const up = () => {
        if (drag && !drag.moved) {
          wave = 1;
          tapRef.current?.();
        }
        drag = null;
      };
      const cancel = () => {
        drag = null;
      };
      canvas.addEventListener("pointerdown", down);
      canvas.addEventListener("pointerup", up);
      canvas.addEventListener("pointercancel", cancel);
      addEventListener("pointermove", move);
      const ro = new ResizeObserver(size);
      ro.observe(canvas);
      io.observe(canvas);
      api.current = {
        show,
        turn: (d) => {
          spin += d;
          if (calm && fig) {
            fig.root.rotation.y = spin;
            frame(performance.now());
          }
        },
      };
      show(specRef.current);
      size();
      setReady(true);
      wave = 1;
      cleanup = () => {
        visible = false;
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        removeEventListener("pointermove", move);
        canvas.removeEventListener("pointerdown", down);
        canvas.removeEventListener("pointerup", up);
        canvas.removeEventListener("pointercancel", cancel);
        if (fig) disposeFigure(fig.root as THREE.Object3D);
        env.dispose();
        renderer.dispose();
        api.current = null;
      };
    })();
    return () => {
      stop = true;
      cleanup();
    };
  }, []);

  return (
    <div className={cn("relative", className)}>
      {!ready && (
        // eslint-disable-next-line @next/next/no-img-element -- small local picture
        <img src={fallback} alt="" className="absolute inset-0 size-full object-contain object-bottom" />
      )}
      <canvas
        ref={canvasRef}
        tabIndex={0}
        role="img"
        aria-label="A 3D minifigure. Drag it or use the left and right arrow keys to turn it."
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") api.current?.turn(-0.5);
          if (e.key === "ArrowRight") api.current?.turn(0.5);
          if (e.key === "Enter") onTap?.();
        }}
        className="absolute inset-0 size-full cursor-grab touch-pan-y will-change-transform active:cursor-grabbing"
      />
    </div>
  );
}
