import Link from "next/link";
import { cn } from "@/lib/utils";

/** The mark: an M that is also a figure. The notch of the M holds the head, the strokes are the shoulders and cape. */
export function Mark({ size = 34 }: { size?: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} className="shrink-0" aria-hidden>
      <path
        d="M4.5 36V15.5H10L20 26 30 15.5H35.5V36H28.5V25.8L20 34.5 11.5 25.8V36Z"
        fill="#ffd93b"
        stroke="#ffd93b"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <rect x="14" y="3.5" width="12" height="12.5" rx="4.2" fill="currentColor" />
    </svg>
  );
}
export function Lockup({ size = 34 }: { size?: number }) {
  return (
    <span className="inline-flex items-center" style={{ gap: size * 0.28 }}>
      <Mark size={size} />
      <span className="font-retro leading-none" style={{ fontSize: size * 0.8 }}>
        miniverse
      </span>
    </span>
  );
}
export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn("inline-flex min-h-11 items-center rounded-md text-foreground", className)}
      aria-label="MiniVerse home"
    >
      <Lockup />
    </Link>
  );
}
