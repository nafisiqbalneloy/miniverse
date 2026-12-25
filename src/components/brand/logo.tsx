import Link from "next/link";
import { cn } from "@/lib/utils";

/** The mark: our figure's head on a shelf board. */
export function Mark({ size = 30 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden>
      <rect x="1" y="26" width="30" height="5" rx="1.5" fill="currentColor" />
      <rect x="5" y="4" width="22" height="19.5" rx="6.5" fill="#ffd65a" />
      <ellipse cx="12" cy="12.5" rx="1.7" ry="2.3" fill="#12261c" />
      <ellipse cx="20" cy="12.5" rx="1.7" ry="2.3" fill="#12261c" />
      <path d="M12.6 17.2a4 4 0 0 0 6.8 0" fill="none" stroke="#12261c" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={cn("inline-flex min-h-11 items-center gap-2.5 rounded-md", className)} aria-label="MiniVerse home">
      <Mark />
      <span className="text-xl font-extrabold tracking-tight">MiniVerse</span>
    </Link>
  );
}
