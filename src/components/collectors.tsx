import Link from "next/link";
import { plural } from "@/lib/model";
import type { Collector } from "@/lib/server/data";
import { CaseCard } from "./glass-case";

/** People with their fullest case. */
export function Collectors({ people }: { people: Collector[] }) {
  return (
    <div className="people">
      {people.map((p) => (
        <section key={p.username}>
          {p.best && <CaseCard c={p.best} currency={p.currency} />}
          <div className="who">
            <h2 className="min-w-0 truncate !text-[23px]">
              <Link href={`/u/${p.username}`}>{p.name}</Link>
            </h2>
            <span className="muted shrink-0">
              {p.friendship === "friends" ? "Friend" : plural(p.figures, "figure")}
            </span>
          </div>
        </section>
      ))}
    </div>
  );
}
