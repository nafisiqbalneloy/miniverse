import type { Metadata } from "next";
import { ProfileScreen } from "@/components/screens/profile";

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  return { title: `@${(await params).username}` };
}
export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  return <ProfileScreen username={(await params).username} />;
}
