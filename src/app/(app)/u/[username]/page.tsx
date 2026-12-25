import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ProfileScreen } from "@/components/screens/profile";
import { getViewer, getWindow } from "@/lib/server/world";

type Props = { params: Promise<{ username: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `@${(await params).username}` };
}
export default async function Page({ params }: Props) {
  const { username } = await params;
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  return <ProfileScreen username={username.toLowerCase()} found={await getWindow(viewer, username)} />;
}
