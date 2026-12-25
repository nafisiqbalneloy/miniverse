import type { Metadata } from "next";
import { SceneScreen } from "@/components/screens/scenes";

export const metadata: Metadata = { title: "Make a scene" };
export default function Page() {
  return <SceneScreen />;
}
