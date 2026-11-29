import { redirect } from "next/navigation";
import { AppShell } from "@/components/app/app-shell";
import { createClient } from "@/lib/supabase/server";

/** Signed-in shell. The proxy redirects signed-out visitors; this check is the real gate. */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login");

  return <AppShell email={data.user.email ?? ""}>{children}</AppShell>;
}
