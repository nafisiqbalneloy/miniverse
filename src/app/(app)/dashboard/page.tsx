import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("username, display_name")
    .single();

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-pixel text-3xl tracking-tight">
        Hello, {profile?.display_name ?? "collector"}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Your username is{" "}
        <span className="font-mono text-foreground">{profile?.username}</span>.
        The real dashboard arrives in a later step.
      </p>
    </div>
  );
}
