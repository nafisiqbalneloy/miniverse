import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthScreen } from "@/components/screens/auth";
import { getViewer } from "@/lib/server/world";

export const metadata: Metadata = { title: "Sign up" };
export default async function Page() {
  if (await getViewer()) redirect("/dashboard");
  return <AuthScreen mode="signup" />;
}
