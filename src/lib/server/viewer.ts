import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Currency, Me } from "@/lib/model";
import { auth } from "./auth";
import { rows } from "./db";
import { slug } from "./names";

export interface Viewer extends Me {
  id: string;
}
const admins = () =>
  (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

/** Who is asking, or null for a visitor. Makes their profile the first time they come in. */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const s = await auth().api.getSession({ headers: await headers() });
  if (!s) return null;
  const { id, name, email, emailVerified } = s.user;
  const find = async () => {
    const [p] = await rows<{
      username: string;
      name: string;
      bio: string;
      currency: Currency;
      is_public: boolean;
    }>("select username, name, bio, currency, is_public from profile where user_id = $1", [id]);
    return p
      ? {
          id,
          username: p.username,
          name: p.name,
          bio: p.bio,
          currency: p.currency,
          isPublic: p.is_public,
          // the address must be proven (Google does that), or anyone could sign up with it
          isAdmin: emailVerified && admins().includes(email.toLowerCase()),
        }
      : null;
  };
  const have = await find();
  if (have) return have;
  const base = slug(name);
  for (let i = 0; i < 8; i++) {
    const username =
      i === 0 && base !== "collector" ? base : `${base}${Math.floor(Math.random() * 9000 + 1000)}`;
    await rows(
      "insert into profile (user_id, username, name, avatar, wall) values ($1, $2, $3, 'comet', '#1f6bff') on conflict do nothing",
      [id, username, name.trim().slice(0, 40) || "Collector"],
    );
    const made = await find();
    if (made) return made;
  }
  throw new Error("Could not make a profile");
});
/** For pages that need a login. */
export async function mustLogin(): Promise<Viewer> {
  return (await getViewer()) ?? redirect("/login");
}
/** The part of the viewer the browser may have. */
export function publicMe(v: Viewer): Me {
  const { username, name, bio, currency, isPublic, isAdmin } = v;
  return { username, name, bio, currency, isPublic, isAdmin };
}
