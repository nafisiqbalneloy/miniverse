import { redirect } from "next/navigation";
import { AppShell } from "@/components/app/shell";
import { getViewer, getWorld } from "@/lib/server/world";
import { StoreProvider } from "@/lib/store";

/** Signed-in part of the site. Everyone else goes to the login page. */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  return (
    <StoreProvider world={await getWorld(viewer)}>
      <AppShell>{children}</AppShell>
    </StoreProvider>
  );
}
