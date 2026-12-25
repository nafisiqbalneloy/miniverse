import Link from "next/link";
import { cn } from "@/lib/utils";

/** The logo in use: the one set from the live preview. The other option is in logo-b.tsx. */
export function Mark({ size = 38 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className="shrink-0" aria-hidden>
      <ellipse cx="16" cy="18" rx="14.5" ry="4.6" transform="rotate(-16 16 18)" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <rect x="11.5" y="3" width="9" height="6" rx="1.8" fill="#ff9a4d" />
      <rect x="7.5" y="7" width="17" height="20.5" rx="5.5" fill="#ff9a4d" />
      <rect x="7.5" y="10.6" width="17" height="6.6" fill="#1c0f07" />
      <path d="M9.8 12 14.9 14q-.4 2.2-2.4 2.2-2.5 0-2.7-4.2zM22.2 12 17.1 14q.4 2.2 2.4 2.2 2.5 0 2.7-4.2z" fill="#fff1e6" />
      <g transform="rotate(-16 16 18)" fill="none">
        <path d="M7.5 21.73A14.5 4.6 0 0 0 23.6 21.92" stroke="#1c0f07" strokeWidth="4.4" />
        <path d="M1.5 18A14.5 4.6 0 0 0 30.5 18" stroke="currentColor" strokeWidth="2.2" />
      </g>
    </svg>
  );
}

export function Lockup({ size = 38 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="text-primary"><Mark size={size} /></span>
      <span className="font-extrabold tracking-tight" style={{ fontSize: size * 0.53 }}><span className="font-medium">Mini</span>Verse</span>
    </span>
  );
}
export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return <Link href={href} className={cn("inline-flex min-h-11 items-center rounded-md text-foreground", className)} aria-label="MiniVerse home"><Lockup /></Link>;
}
