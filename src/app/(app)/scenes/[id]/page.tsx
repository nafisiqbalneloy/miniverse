import type { Metadata } from "next";
import { SceneScreen } from "@/components/screens/scenes";

export const metadata: Metadata = { title: "Make a scene" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <SceneScreen start={(await params).id} />;
}
