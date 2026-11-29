import { Download } from "lucide-react";
import type { Metadata } from "next";
import { ProfileForm } from "@/components/settings/profile-form";
import { buttonVariants } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("*").single();
  if (!profile) throw new Error("Profile not found");

  return (
    <div className="mx-auto max-w-2xl space-y-10">
      <div>
        <h1 className="font-pixel text-3xl tracking-tight">Settings</h1>
        <p className="mt-2 text-sm text-muted-foreground">Your profile and your data.</p>
      </div>

      <section className="space-y-4">
        <h2 className="text-sm font-medium">Profile</h2>
        <ProfileForm
          defaults={{
            username: profile.username,
            display_name: profile.display_name ?? "",
            bio: profile.bio ?? "",
            is_public: profile.is_public,
          }}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">Export</h2>
        <p className="text-sm text-muted-foreground">Download everything you have added. Your data is yours.</p>
        <div className="flex gap-2">
          <a href="/export?format=csv" download className={cn(buttonVariants({ variant: "outline" }), "h-9")}>
            <Download className="size-4" /> CSV
          </a>
          <a href="/export?format=json" download className={cn(buttonVariants({ variant: "outline" }), "h-9")}>
            <Download className="size-4" /> JSON
          </a>
        </div>
      </section>
    </div>
  );
}
