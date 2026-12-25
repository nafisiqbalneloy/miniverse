import type { Metadata } from "next";
import { SwapScreen } from "@/components/screens/swap";

export const metadata: Metadata = { title: "Swap" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <SwapScreen id={(await params).id} />;
}
