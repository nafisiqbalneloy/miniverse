/* eslint-disable @next/next/no-location-assign-relative-destination -- a full page load, so nothing of the old account stays in memory */
"use client";
import { useState } from "react";
import { toast } from "sonner";
import { H1, H2 } from "@/components/app/shell";
import { Avatar } from "@/components/figure/shelf";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { FIGURES, type FigureKey } from "@/lib/figure/specs";
import { authClient } from "@/lib/auth-client";
import type { Currency } from "@/lib/model";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { SELECT } from "./collection";

export function SettingsScreen() {
  const { me, saveProfile, currency, setCurrency, isPublic, setPublic } = useStore();
  const [p, setP] = useState({ name: me.name, username: me.username, bio: me.bio, avatar: me.avatar });
  const [leaving, setLeaving] = useState(false);
  return (
    <div className="max-w-2xl space-y-10">
      <h1 className={H1}>Settings</h1>
      <form
        className="space-y-5"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!p.name.trim()) return;
          if (await saveProfile({ ...p, name: p.name.trim(), username: p.username.trim().toLowerCase() }))
            toast.success("Profile saved.");
        }}
      >
        <h2 className={H2}>Profile</h2>
        <fieldset>
          <legend className="mb-2 font-medium">Picture</legend>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(FIGURES) as FigureKey[]).map((k) => (
              <button
                key={k}
                type="button"
                aria-label={k}
                aria-pressed={p.avatar === k}
                onClick={() => setP({ ...p, avatar: k })}
                className={cn(
                  "rounded-lg border-3 border-transparent p-0.5",
                  p.avatar === k && "border-primary",
                )}
              >
                <Avatar figure={k} size={48} />
              </button>
            ))}
          </div>
        </fieldset>
        <label className="block font-medium">
          Name
          <Input
            id="set-name"
            value={p.name}
            maxLength={40}
            onChange={(e) => setP({ ...p, name: e.target.value })}
            className="mt-1.5 h-12 text-base"
          />
        </label>
        <label className="block font-medium">
          Username
          <Input
            id="set-username"
            value={p.username}
            maxLength={20}
            autoCapitalize="none"
            spellCheck={false}
            onChange={(e) => setP({ ...p, username: e.target.value })}
            className="mt-1.5 h-12 text-base"
          />
        </label>
        <label className="block font-medium">
          About you
          <Input
            id="set-bio"
            value={p.bio}
            maxLength={120}
            onChange={(e) => setP({ ...p, bio: e.target.value })}
            className="mt-1.5 h-12 text-base"
          />
        </label>
        <Button type="submit" disabled={!p.name.trim()}>
          Save profile
        </Button>
      </form>
      <section className="space-y-4">
        <h2 className={H2}>Shelf</h2>
        <label className="flex min-h-12 items-center justify-between gap-4">
          <span>
            <b className="block font-medium">Open window</b>
            <span className="text-muted-foreground">
              {isPublic
                ? "Any collector can visit your window. Private prices stay hidden."
                : "Only you can open your shelf."}
            </span>
          </span>
          <Switch checked={isPublic} onCheckedChange={setPublic} />
        </label>
        <label className="flex min-h-12 items-center justify-between gap-4 font-medium">
          Currency
          <select
            id="set-currency"
            className={SELECT}
            value={currency}
            onChange={(e) => setCurrency(e.target.value as Currency)}
          >
            <option value="৳">Taka (৳)</option>
            <option value="$">Dollar ($)</option>
            <option value="€">Euro (€)</option>
          </select>
        </label>
      </section>
      <Button variant="outline" onClick={() => void authClient.signOut().finally(() => location.assign("/"))}>
        Log out
      </Button>
      <section>
        <h2 className={H2}>Delete account</h2>
        <p className="mt-2 mb-4 text-muted-foreground">
          This removes your figures, photos, scenes and notes for good.
        </p>
        {!leaving ? (
          <Button variant="destructive" onClick={() => setLeaving(true)}>
            Delete my account
          </Button>
        ) : (
          <form
            className="flex flex-wrap items-end gap-2"
            onSubmit={async (e) => {
              e.preventDefault();
              const { error } = await authClient.deleteUser({
                password: String(new FormData(e.currentTarget).get("password")),
              });
              if (error) toast.error("That password is not right.");
              else location.assign("/");
            }}
          >
            <label className="font-medium">
              Your password
              <Input
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="mt-1.5 h-11 text-base"
              />
            </label>
            <Button type="submit" variant="destructive">
              Delete for good
            </Button>
            <Button type="button" variant="ghost" onClick={() => setLeaving(false)}>
              Keep it
            </Button>
          </form>
        )}
      </section>
    </div>
  );
}
