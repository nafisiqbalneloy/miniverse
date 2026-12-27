import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseView } from "@/components/case-view";
import { getCase, getCases } from "@/lib/server/data";
import { getViewer } from "@/lib/server/viewer";

export async function generateMetadata({ params }: PageProps<"/case/[id]">): Promise<Metadata> {
  const found = await getCase(await getViewer(), (await params).id);
  return { title: found ? `${found.owner.name}'s ${found.case.name} case` : "Not found" };
}
export default async function Page({ params }: PageProps<"/case/[id]">) {
  const me = await getViewer();
  const found = await getCase(me, (await params).id);
  if (!found) notFound();
  const mine = found.owner.isMe ? await getCases(me, found.owner.username) : [];
  return (
    <CaseView
      key={found.case.id}
      c={found.case}
      owner={found.owner}
      myCases={mine.map(({ id, name }) => ({ id, name }))}
      loggedIn={!!me}
    />
  );
}
