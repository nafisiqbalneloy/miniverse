import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseCard } from "@/components/glass-case";
import { BlockButton, FriendButton, ReportButton } from "@/components/person";
import { plural } from "@/lib/model";
import { getCases, getPerson } from "@/lib/server/data";
import { getViewer } from "@/lib/server/viewer";

export async function generateMetadata({ params }: PageProps<"/u/[username]">): Promise<Metadata> {
  const p = await getPerson(await getViewer(), (await params).username);
  return { title: p ? `${p.name}'s collection` : "Not found" };
}
export default async function Page({ params }: PageProps<"/u/[username]">) {
  const me = await getViewer();
  const p = await getPerson(me, (await params).username);
  if (!p) notFound();
  const cases = await getCases(me, p.username);
  return (
    <>
      <div className="head mb-11">
        <div className="min-w-0">
          <h1 className="wrap-anywhere">{p.name}</h1>
          <p className="muted mt-2">
            @{p.username}, {plural(p.figures, "figure")} in {plural(cases.length, "case")}
          </p>
          {p.bio && <p className="mt-3 max-w-xl wrap-anywhere">{p.bio}</p>}
        </div>
        {p.isMe ? (
          <Link href="/settings" className="b">
            Change profile
          </Link>
        ) : (
          <FriendButton username={p.username} friendship={p.friendship} loggedIn={!!me} />
        )}
      </div>
      {cases.length ? (
        <div className="cases">
          {cases.map((c) => (
            <CaseCard key={c.id} c={c} />
          ))}
        </div>
      ) : (
        <p>No cases yet.</p>
      )}
      {me && !p.isMe && (
        <div className="row mt-20">
          <ReportButton username={p.username} />
          <BlockButton username={p.username} />
        </div>
      )}
    </>
  );
}
