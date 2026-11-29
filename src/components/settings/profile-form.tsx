"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { updateProfile } from "@/lib/profile-actions";
import { profileSchema, type ProfileValues } from "@/lib/validation/profile";

export function ProfileForm({ defaults }: { defaults: ProfileValues }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [savedName, setSavedName] = useState(defaults.username);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileValues>({ resolver: zodResolver(profileSchema), defaultValues: defaults });
  const isPublic = useWatch({ control, name: "is_public" });

  async function onSubmit(values: ProfileValues) {
    setError(null);
    const r = await updateProfile(values);
    if (!r.ok) {
      setError(r.error);
      return;
    }
    setSavedName(r.username);
    toast.success("Profile saved.");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <div className="space-y-1.5">
        <Label htmlFor="username">Username</Label>
        <Input id="username" className="h-10 font-mono" autoComplete="off" aria-invalid={Boolean(errors.username)} {...register("username")} />
        {errors.username && <p className="text-xs text-destructive">{errors.username.message}</p>}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="display_name">Display name</Label>
        <Input id="display_name" className="h-10" aria-invalid={Boolean(errors.display_name)} {...register("display_name")} />
        {errors.display_name && <p className="text-xs text-destructive">{errors.display_name.message}</p>}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="bio">Bio</Label>
        <Textarea id="bio" rows={3} aria-invalid={Boolean(errors.bio)} {...register("bio")} />
        {errors.bio && <p className="text-xs text-destructive">{errors.bio.message}</p>}
      </div>

      <div className="flex items-start justify-between gap-4 rounded-[10px] border p-4">
        <div className="space-y-1">
          <Label htmlFor="is_public">Public profile</Label>
          <p className="text-xs text-muted-foreground">
            When on, anyone can see your figures at{" "}
            <span className="font-mono text-foreground">/u/{savedName}</span>. Prices and notes are never shown.
          </p>
          {isPublic && (
            <Link href={`/u/${savedName}`} className="text-xs text-brand-text underline-offset-4 hover:underline">
              View public page
            </Link>
          )}
        </div>
        <Controller
          control={control}
          name="is_public"
          render={({ field }) => (
            <Switch id="is_public" checked={field.value} onCheckedChange={field.onChange} />
          )}
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" className="h-10" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="size-4 animate-spin" />}
        Save profile
      </Button>
    </form>
  );
}
