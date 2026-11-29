"use client";

import { ImagePlus, Loader2, X } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { newPhotoPath, PHOTO_BUCKET } from "@/lib/minifigs/photos";
import { createClient } from "@/lib/supabase/client";
import { PHOTO_MAX_BYTES, PHOTO_TYPES } from "@/lib/validation/minifig";

interface Props {
  userId: string;
  /** Storage path currently saved on the figure (or null). */
  value: string | null;
  /** Signed URL for `value`, so the saved photo can be shown. */
  initialUrl: string | null;
  onChange: (path: string | null) => void;
}

export function PhotoField({ userId, value, initialUrl, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialUrl);
  const [uploading, setUploading] = useState(false);
  // Path uploaded during this visit; deleted again if the user swaps or removes it.
  const [fresh, setFresh] = useState<string | null>(null);

  async function discardFresh() {
    if (!fresh) return;
    await createClient().storage.from(PHOTO_BUCKET).remove([fresh]);
    setFresh(null);
  }

  async function handleFile(file: File) {
    if (!(PHOTO_TYPES as readonly string[]).includes(file.type)) {
      toast.error("Use a JPG, PNG or WebP image.");
      return;
    }
    if (file.size > PHOTO_MAX_BYTES) {
      toast.error("That image is over 5 MB. Try a smaller one.");
      return;
    }

    setUploading(true);
    const path = newPhotoPath(userId, file.type);
    const { error } = await createClient()
      .storage.from(PHOTO_BUCKET)
      .upload(path, file, { contentType: file.type, upsert: false });
    setUploading(false);

    if (error) {
      toast.error("Photo upload failed. Please try again.");
      return;
    }
    await discardFresh();
    setFresh(path);
    setPreviewUrl((old) => {
      if (old?.startsWith("blob:")) URL.revokeObjectURL(old);
      return URL.createObjectURL(file);
    });
    onChange(path);
  }

  async function remove() {
    await discardFresh();
    setPreviewUrl(null);
    onChange(null);
  }

  return (
    <div className="flex items-center gap-4">
      <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border bg-muted">
        {uploading ? (
          <Loader2 className="size-5 animate-spin text-muted-foreground" aria-label="Uploading" />
        ) : previewUrl && value ? (
          // eslint-disable-next-line @next/next/no-img-element -- signed/blob URL, not optimizable
          <img src={previewUrl} alt="Figure photo preview" className="size-full object-cover" />
        ) : (
          <ImagePlus className="size-5 text-muted-foreground" aria-hidden />
        )}
      </div>
      <div className="space-y-2">
        <input
          ref={inputRef}
          type="file"
          accept={PHOTO_TYPES.join(",")}
          className="sr-only"
          aria-label="Choose a photo"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void handleFile(file);
          }}
        />
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            {value ? "Replace photo" : "Add photo"}
          </Button>
          {value && (
            <Button type="button" variant="ghost" size="sm" disabled={uploading} onClick={remove}>
              <X className="size-4" /> Remove
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">JPG, PNG or WebP, up to 5 MB.</p>
      </div>
    </div>
  );
}
