import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { hasGoogle } from "@/lib/server/auth";
import { getViewer } from "@/lib/server/viewer";

export const metadata: Metadata = { title: "Create an account" };
export default async function Page() {
  if (await getViewer()) redirect("/dashboard");
  return <AuthForm signup google={hasGoogle()} />;
}
