import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { MinifigForm } from "@/components/minifigs/minifig-form";
import { getMinifig, listSeries } from "@/lib/minifigs/queries";
import { createClient } from "@/lib/supabase/server";
import type { MinifigValues } from "@/lib/validation/minifig";

export const metadata: Metadata = { title: "Edit figure" };

export default async function EditMinifigPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login");

  const [figure, series] = await Promise.all([getMinifig(id), listSeries()]);
  if (!figure) notFound();

  const defaultValues: MinifigValues = {
    name: figure.name,
    theme: figure.theme ?? "",
    series_id: figure.series_id ?? "",
    year: figure.year,
    status: figure.status,
    condition: figure.condition,
    price_paid: figure.price_paid === null ? null : Number(figure.price_paid),
    notes: figure.notes ?? "",
    rating: figure.rating,
    review: figure.review ?? "",
    photo_path: figure.photo_path,
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-pixel text-3xl tracking-tight">Edit figure</h1>
      <p className="mt-2 mb-8 text-sm text-muted-foreground">{figure.name}</p>
      <MinifigForm
        userId={data.user.id}
        series={series}
        defaultValues={defaultValues}
        figureId={figure.id}
        photoUrl={figure.photo_url}
      />
    </div>
  );
}
