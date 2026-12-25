import type { Metadata } from "next";
import { AuthScreen } from "@/components/screens/auth";

export const metadata: Metadata = { title: "Log in" };
export default function Page() {
  return <AuthScreen mode="login" />;
}
