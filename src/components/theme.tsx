"use client";
import { useState } from "react";

export type Theme = "day" | "night";
function remember(theme: Theme) {
  document.cookie = `theme=${theme}; path=/; max-age=31536000; samesite=lax`;
}
/** Turns the lights of the room off, so the cases glow. Remembered in a cookie, so pages load right. */
export function ThemeButton({ start }: { start: Theme }) {
  const [theme, setTheme] = useState(start);
  const next = theme === "day" ? "night" : "day";
  return (
    <button
      type="button"
      className="b theme"
      aria-label={next === "night" ? "Switch to night" : "Switch to day"}
      onClick={() => {
        setTheme(next);
        document.documentElement.setAttribute("data-theme", next);
        document.documentElement.toggleAttribute("data-lights", next === "night");
        remember(next);
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden>
        {theme === "day" ? (
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" />
        ) : (
          <>
            <circle cx="12" cy="12" r="4.5" />
            <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.7 1.7M17.3 17.3 19 19M5 19l1.7-1.7M17.3 6.7 19 5" />
          </>
        )}
      </svg>
    </button>
  );
}
