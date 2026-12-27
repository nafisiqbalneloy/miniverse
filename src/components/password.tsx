"use client";
import { useState } from "react";

/** A password box with an eye that shows what was typed. */
export function Password(props: Omit<React.ComponentProps<"input">, "type">) {
  const [seen, setSeen] = useState(false);
  return (
    <span className="secret">
      <input {...props} type={seen ? "text" : "password"} autoCapitalize="none" spellCheck={false} />
      <button
        type="button"
        aria-label={seen ? "Hide password" : "Show password"}
        aria-pressed={seen}
        onClick={() => setSeen(!seen)}
      >
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" />
          <circle cx="12" cy="12" r="3" />
          {!seen && <path d="M4 20 20 4" />}
        </svg>
      </button>
    </span>
  );
}
