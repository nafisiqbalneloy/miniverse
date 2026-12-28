import type { Metadata } from "next";
import Link from "next/link";
import { NewCaseButton } from "@/components/case-form";
import { CrewLink } from "@/components/crew-link";
import { CaseCard, FigPicture, paint } from "@/components/glass-case";
import { Like } from "@/components/like";
import { UploadButton } from "@/components/upload";
import { money, plural } from "@/lib/model";
import { getCases, getNews } from "@/lib/server/data";
import { mustLogin } from "@/lib/server/viewer";
import { rows } from "@/lib/server/db";

export const metadata: Metadata = { title: "My cases" };
function when(at: string) {
  const hours = (Date.now() - Date.parse(at)) / 3_600_000;
  if (hours < 1) return "just now";
  if (hours < 24) return `${plural(Math.floor(hours), "hour")} ago`;
  return `${plural(Math.floor(hours / 24), "day")} ago`;
}

export default async function Page() {
  const me = await mustLogin();
  const [cases, news, [{ likes }]] = await Promise.all([
    getCases(me, me.username),
    getNews(me),
    rows<{ likes: number }>(
      "select count(*)::int as likes from fig_like l join fig f on f.id = l.fig_id where f.owner_id = $1",
      [me.id],
    ),
  ]);
  const count = cases.reduce((n, c) => n + c.count, 0);
  const spent = cases.reduce((n, c) => n + (c.total ?? 0), 0);
  const unpriced = cases.reduce((n, c) => n + c.unpriced, 0);
  const paid = cases.filter((c) => c.total);
  return (
    <>
      <div className="head">
        <div>
          <h1 className="wrap-anywhere">Hello, {me.name}</h1>
          <p className="muted mt-2">
            {plural(count, "figure")} in {plural(cases.length, "case")}, {plural(likes, "like")}
          </p>
        </div>
        {count > 0 && (
          <section className="spend" aria-label="Spending">
            <div className="total">{money(me.currency, spent)} spent</div>
            {paid.length > 0 && (
              <div className="bar" aria-hidden>
                {paid.map((c) => (
                  <div
                    key={c.id}
                    className="plate"
                    title={`${c.name}, ${money(me.currency, c.total!)}`}
                    style={{ "--c": paint(c.color), flex: `${c.total} 1 0` } as React.CSSProperties}
                  />
                ))}
              </div>
            )}
            <p className="muted">
              {unpriced > 0 ? `${unpriced} without a price. ` : ""}Only you can see this.
            </p>
          </section>
        )}
        {cases.length > 0 && (
          <UploadButton cases={cases.map(({ id, name }) => ({ id, name }))} currency={me.currency} />
        )}
      </div>
      <div className="dash">
        <section aria-label="Your cases">
          {!cases.length && (
            <p className="mb-6">
              Every big collection starts with one case. Build yours, then move the first figure in.
            </p>
          )}
          <div className="cases">
            {cases.map((c) => (
              <CaseCard key={c.id} c={c} currency={me.currency} />
            ))}
            <NewCaseButton />
          </div>
        </section>
        <aside>
          <h2>New from friends</h2>
          {news.length ? (
            <ul className="feed">
              {news.map((n) => (
                <li key={n.fig.id}>
                  <Link href={`/case/${n.fig.caseId}`} aria-label={`Open the ${n.caseName} case`}>
                    <FigPicture fig={n.fig} small />
                  </Link>
                  <div className="min-w-0 wrap-anywhere">
                    <Link href={`/u/${n.username}`} className="font-bold">
                      {n.name}
                    </Link>{" "}
                    added {n.fig.name} to {n.caseName} <span className="muted">{when(n.at)}</span>
                    <br />
                    <Like fig={n.fig} loggedIn />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <>
              <p className="muted mt-3">
                All quiet for now. Add some friends and their new figures turn up here.
              </p>
              <CrewLink href="/explore">Find collectors</CrewLink>
            </>
          )}
        </aside>
      </div>
    </>
  );
}
