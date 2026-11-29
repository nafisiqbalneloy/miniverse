import { Logo } from "@/components/brand/logo";
import { PixelSprite } from "@/components/brand/pixel-sprite";
import { DC, MARVEL } from "@/components/landing/heroes";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const row = [...MARVEL.slice(0, 5), ...DC.slice(0, 4)];
  return (
    <div className="grid min-h-dvh flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <div className="flex flex-1 items-center">
          <div className="w-full max-w-sm">{children}</div>
        </div>
        <p className="text-xs text-muted-foreground">MiniVerse is an independent collector tool.</p>
      </div>

      {/* decorative side panel, hidden on small screens */}
      <aside className="bg-dots hero-glow hidden border-l lg:flex lg:flex-col lg:justify-end lg:p-12">
        <div className="notch anim-rise max-w-sm p-5">
          <p className="font-pixel text-4xl leading-none">
            9 <span className="text-xl text-muted-foreground">of 12 collected</span>
          </p>
          <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-muted">
            <div className="h-full w-3/4 rounded-full bg-primary" />
          </div>
          <ul className="mt-5 grid grid-cols-9 gap-1.5" aria-hidden>
            {row.map((h, i) => (
              <li
                key={h.name}
                className="anim-pop flex aspect-square items-end rounded bg-muted p-0.5"
                style={{ animationDelay: `${200 + i * 90}ms` }}
              >
                <PixelSprite spec={h.spec} />
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted-foreground">
            Track every figure. See exactly what is missing.
          </p>
        </div>
      </aside>
    </div>
  );
}
