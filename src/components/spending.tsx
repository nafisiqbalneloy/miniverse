import { money, type GlassCase } from "@/lib/model";
import { paint } from "./glass-case";

/** Total spending with a brick for every case. Visitors only get cases whose prices are open. */
export function Spending({
  cases,
  currency,
  children,
}: {
  cases: GlassCase[];
  currency: string;
  children?: React.ReactNode;
}) {
  const paid = cases.filter((c) => c.total);
  return (
    <section className="spend" aria-label="Spending">
      <div className="total">{money(currency, spent(cases))} spent</div>
      {paid.length > 0 && (
        <div className="bar" aria-hidden>
          {paid.map((c) => (
            <div
              key={c.id}
              className="plate"
              title={`${c.name}, ${money(currency, c.total!)}`}
              style={{ "--c": paint(c.color), flex: `${c.total} 1 0` } as React.CSSProperties}
            />
          ))}
        </div>
      )}
      {children && <p className="muted">{children}</p>}
    </section>
  );
}
export const spent = (cases: GlassCase[]) => cases.reduce((n, c) => n + (c.total ?? 0), 0);
