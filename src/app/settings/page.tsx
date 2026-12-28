import type { Metadata } from "next";
import Link from "next/link";
import { SettingsForm } from "@/components/settings-form";
import { hasGoogle } from "@/lib/server/auth";
import { getBlocked } from "@/lib/server/data";
import { rows } from "@/lib/server/db";
import { mustLogin, publicMe } from "@/lib/server/viewer";

export const metadata: Metadata = { title: "Settings" };
export default async function Page({ searchParams }: PageProps<"/settings">) {
  const me = await mustLogin();
  const { error } = await searchParams;
  const ways = await rows<{ providerId: string }>('select "providerId" from "account" where "userId" = $1', [
    me.id,
  ]);
  const has = (id: string) => ways.some((w) => w.providerId === id);
  return (
    <>
      <h1>Settings</h1>
      {error && (
        <p role="alert" className="error mt-5">
          Google was not connected. Use the Google account with the same email as this one.
        </p>
      )}
      {me.isAdmin && (
        <p className="mt-5">
          <Link href="/reports" className="b small">
            Reports from members
          </Link>
        </p>
      )}
      <SettingsForm
        key={me.username}
        me={publicMe(me)}
        google={hasGoogle()}
        hasPassword={has("credential")}
        hasGoogle={has("google")}
        blocked={await getBlocked(me)}
      />
    </>
  );
}
