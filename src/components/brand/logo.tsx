import Link from "next/link";
import { cn } from "@/lib/utils";
import { PixelMascot } from "./pixel-mascot";

export function Logo({
  href = "/",
  className,
  iconSize = 24,
}: {
  href?: string;
  className?: string;
  iconSize?: number;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2.5 rounded-md focus-visible:outline-2",
        className,
      )}
      aria-label="MiniVerse home"
    >
      <PixelMascot size={iconSize} />
      <span className="font-pixel text-xl leading-none tracking-tight">
        MiniVerse
      </span>
    </Link>
  );
}
