"use client";
import { useEffect } from "react";

/** Coloured brick buttons throw a few tiny bricks when it is pressed. */
export function BrickBurst() {
  useEffect(() => {
    const burst = (e: MouseEvent) => {
      const b = (e.target as Element).closest?.<HTMLElement>(".b, .crew, .newcase");
      if (!b || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      // only the coloured ones, so it stays a treat
      const own = getComputedStyle(b.querySelector(".b") ?? b).getPropertyValue("--c");
      if (!own) return;
      const r = b.getBoundingClientRect();
      const byMouse = e.detail > 0;
      const x = byMouse ? e.clientX : r.left + r.width / 2;
      const y = byMouse ? e.clientY : r.top + r.height / 2;
      const paint = [own, "var(--yel)", "var(--blu)", "var(--red)"];
      // an open window lies above the page, so its bricks have to be inside it
      const home = b.closest("dialog") ?? document.body;
      for (let i = 0; i < 6; i++) {
        const bit = document.createElement("i");
        bit.className = "bit";
        bit.setAttribute("aria-hidden", "true");
        bit.style.cssText = `left:${x}px;top:${y}px;background:${paint[i % 4]}`;
        home.append(bit);
        const side = (i / 5 - 0.5) * 2;
        const dx = side * (26 + Math.random() * 22);
        const up = -18 - Math.random() * 22;
        const turn = side * 140;
        bit
          .animate(
            [
              { transform: "translate(-50%, -50%)" },
              {
                transform: `translate(${dx * 0.65}px, ${up}px) rotate(${turn * 0.6}deg)`,
                easing: "cubic-bezier(.5,0,.9,.6)",
                offset: 0.45,
              },
              { transform: `translate(${dx}px, 34px) rotate(${turn}deg)`, opacity: 0 },
            ],
            { duration: 480 + Math.random() * 100, easing: "cubic-bezier(.1,.7,.4,1)" },
          )
          .finished.finally(() => bit.remove());
      }
    };
    document.addEventListener("click", burst);
    return () => document.removeEventListener("click", burst);
  }, []);
  return null;
}
