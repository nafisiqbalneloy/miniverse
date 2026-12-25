import type { Metadata } from "next";
import { CollectionScreen } from "@/components/screens/collection";

export const metadata: Metadata = { title: "Collection" };
export default function Page() {
  return <CollectionScreen />;
}
