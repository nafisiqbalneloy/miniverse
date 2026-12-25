import type { Metadata } from "next";
import { CommunityScreen } from "@/components/screens/community";

export const metadata: Metadata = { title: "Community" };
export default function Page() {
  return <CommunityScreen />;
}
