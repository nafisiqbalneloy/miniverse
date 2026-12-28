import { Icon } from "@/components/icon";
import type { Metadata } from "next";
import Link from "next/link";
import { Collectors } from "@/components/collectors";
import { FriendButton } from "@/components/person";
import type { Person } from "@/lib/model";
import { getFriends } from "@/lib/server/data";
import { mustLogin } from "@/lib/server/viewer";

export const metadata: Metadata = { title: "Friends" };
const Waiting = ({ title, people }: { title: string; people: Person[] }) =>
  people.length > 0 && (
    <section className="box mt-9 max-w-2xl">
      <h2>{title}</h2>
      {people.map((p) => (
        <div key={p.username} className="who">
          <Link href={`/u/${p.username}`} className="min-w-0 truncate font-bold">
            {p.name} <span className="muted font-medium">@{p.username}</span>
          </Link>
          <FriendButton username={p.username} friendship={p.friendship} loggedIn />
        </div>
      ))}
    </section>
  );

export default async function Page() {
  const { friends, incoming, sent } = await getFriends(await mustLogin());
  return (
    <>
      <div className="head">
        <h1>Friends</h1>
        <Link href="/explore" className="b [--c:var(--yel)]">
          <Icon name="search" />
          Find collectors
        </Link>
      </div>
      <Waiting title="Wants to be your friend" people={incoming} />
      <Waiting title="Waiting for an answer" people={sent} />
      {friends.length ? (
        <Collectors people={friends} />
      ) : (
        <p className="muted mt-9">
          No friends yet. Visit a case you like and press “Add friend” to say hello.
        </p>
      )}
    </>
  );
}
