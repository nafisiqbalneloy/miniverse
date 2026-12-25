import type { Metadata } from "next";
import { FigureForm } from "@/components/screens/figure-form";

export const metadata: Metadata = { title: "Edit figure" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <FigureForm id={(await params).id} />;
}
