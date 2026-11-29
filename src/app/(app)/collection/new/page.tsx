import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MinifigForm } from "@/components/minifigs/minifig-form";
import { listSeries } from "@/lib/minifigs/queries";
import { createClient } from "@/lib/supabase/server";
import { EMPTY_MINIFIG } from "@/lib/validation/minifig";

export const metadata: Metadata = { title: "Add figure" };

export default async function NewMinifigPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login");
  const series = await listSeries();

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-pixel text-3xl tracking-tight">Add figure</h1>
      <p className="mt-2 mb-8 text-sm text-muted-foreground">
        Only the name is required. You can fill in the rest later.
      </p>
      <MinifigForm userId={data.user.id} series={series} defaultValues={EMPTY_MINIFIG} />
    </div>
  );
}
