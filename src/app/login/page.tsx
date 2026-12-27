import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { hasGoogle } from "@/lib/server/auth";
import { getViewer } from "@/lib/server/viewer";

export const metadata: Metadata = { title: "Log in" };
export default async function Page({ searchParams }: PageProps<"/login">) {
  if (await getViewer()) redirect("/dashboard");
  const { error } = await searchParams;
  return <AuthForm google={hasGoogle()} problem={typeof error === "string" ? error : undefined} />;
}
