import type { Metadata } from "next";
import { FigureForm } from "@/components/screens/figure-form";

export const metadata: Metadata = { title: "Add a figure" };
export default function Page() {
  return <FigureForm />;
}
