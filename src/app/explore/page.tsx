import type { Metadata } from "next";
import { Collectors } from "@/components/collectors";
import { explore } from "@/lib/server/data";
import { getViewer } from "@/lib/server/viewer";

export const metadata: Metadata = { title: "Explore collections" };
export default async function Page({ searchParams }: PageProps<"/explore">) {
  const { q } = await searchParams;
  const text = typeof q === "string" ? q.trim() : "";
  const people = await explore(await getViewer(), text);
  return (
    <>
      <h1>Explore collections</h1>
      <form className="tools mt-8 max-w-xl" role="search">
        <input
          type="search"
          name="q"
          defaultValue={text}
          aria-label="Find a collector"
          placeholder="Name or username"
        />
        <button className="b [--c:var(--yel)]">Search</button>
      </form>
      {people.length ? (
        <Collectors people={people} />
      ) : (
        <p className="muted">
          {text ? `No collector called “${text}”.` : "No open collections yet. Yours could be the first."}
        </p>
      )}
    </>
  );
}
