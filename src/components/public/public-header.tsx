import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";

export function PublicHeader({ signedIn }: { signedIn: boolean }) {
  return (
    <header className="flex h-14 items-center justify-between border-b px-6">
      <Logo href={signedIn ? "/dashboard" : "/"} />
      <div className="flex items-center gap-2">
        <ThemeToggle />
        {signedIn ? (
          <Link href="/explore" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            Explore
          </Link>
        ) : (
          <>
            <Link href="/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              Log in
            </Link>
            <Link href="/signup" className={buttonVariants({ size: "sm" })}>
              Sign up free
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
