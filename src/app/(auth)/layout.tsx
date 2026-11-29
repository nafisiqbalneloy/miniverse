import { Logo } from "@/components/brand/logo";
import { PixelMascot } from "@/components/brand/pixel-mascot";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <div className="flex flex-1 items-center">
          <div className="w-full max-w-sm">{children}</div>
        </div>
        <p className="text-xs text-muted-foreground">
          MiniVerse is an independent collector tool.
        </p>
      </div>

      {/* decorative side panel, hidden on small screens */}
      <aside className="bg-dots hidden border-l bg-muted/40 lg:flex lg:flex-col lg:justify-end lg:p-12">
        <div className="notch max-w-xs p-5">
          <div className="flex items-center gap-4">
            <PixelMascot size={56} />
            <div>
              <p className="text-xs text-muted-foreground">Space Patrol</p>
              <p className="font-pixel text-3xl leading-none">9 / 12</p>
              <p className="mt-1.5 font-mono text-xs text-muted-foreground">
                3 figures to go
              </p>
            </div>
          </div>
          <div className="mt-4 h-2 w-full bg-muted">
            <div className="h-full w-3/4 bg-primary" />
          </div>
        </div>
      </aside>
    </div>
  );
}
