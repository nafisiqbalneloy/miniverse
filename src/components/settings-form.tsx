/* eslint-disable @next/next/no-location-assign-relative-destination -- a full page load, so nothing of the old account stays in memory */
"use client";
import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { CURRENCIES, type Me } from "@/lib/model";
import { saveProfile, saveSettings } from "@/lib/server/actions";
import { Password } from "./password";
import { BlockButton } from "./person";
import { Sure, useSave } from "./ui";

export function SettingsForm({
  me,
  google,
  hasPassword,
  hasGoogle,
  blocked,
}: {
  me: Me;
  /** Google login is set up on this site */
  google: boolean;
  hasPassword: boolean;
  hasGoogle: boolean;
  blocked: { username: string; name: string }[];
}) {
  const { busy, save } = useSave();
  const [leaving, setLeaving] = useState(false);
  const saved = () => toast.success("Saved.");
  async function remove(password?: string) {
    const { error } = await authClient.deleteUser(password ? { password } : {});
    if (!error) location.assign("/");
    else
      toast.error(
        hasPassword ? "That password is not right." : "Log out, log in again, then delete your account.",
      );
  }
  return (
    <div className="stack mt-9">
      <form
        className="box"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          save(
            () =>
              saveProfile({
                name: String(f.get("name")),
                username: String(f.get("username")),
                bio: String(f.get("bio")),
              }),
            saved,
          );
        }}
      >
        <h2>Profile</h2>
        <label>
          Name
          <input name="name" required maxLength={40} defaultValue={me.name} />
        </label>
        <label>
          Username
          <input
            name="username"
            required
            minLength={3}
            maxLength={20}
            autoCapitalize="none"
            spellCheck={false}
            defaultValue={me.username}
          />
        </label>
        <label>
          About you
          <input name="bio" maxLength={120} defaultValue={me.bio} />
        </label>
        <button className="b mt-7 [--c:var(--grn)]" disabled={busy}>
          Save profile
        </button>
      </form>
      <form
        className="box"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          save(() => saveSettings({ currency: String(f.get("currency")), isPublic: f.has("open") }), saved);
        }}
      >
        <h2>Collection</h2>
        <label className="check">
          <input type="checkbox" name="open" defaultChecked={me.isPublic} /> Let everyone see my cases
        </label>
        <label>
          Currency
          <select name="currency" defaultValue={me.currency}>
            {CURRENCIES.map((c, i) => (
              <option key={c} value={c}>
                {["Taka", "Dollar", "Euro"][i]} ({c})
              </option>
            ))}
          </select>
        </label>
        <button className="b mt-7 [--c:var(--grn)]" disabled={busy}>
          Save collection
        </button>
      </form>
      {blocked.length > 0 && (
        <section className="box">
          <h2>Blocked</h2>
          {blocked.map((b) => (
            <div key={b.username} className="who">
              <span className="min-w-0 truncate">@{b.username}</span>
              <BlockButton username={b.username} blocked />
            </div>
          ))}
        </section>
      )}
      <section className="box">
        <h2>Account</h2>
        <div className="row mt-6">
          {google &&
            (hasGoogle ? (
              <span className="muted">Google is connected.</span>
            ) : (
              <button
                type="button"
                className="b"
                onClick={async () => {
                  const { error } = await authClient.linkSocial({
                    provider: "google",
                    callbackURL: "/settings",
                    errorCallbackURL: "/settings",
                  });
                  if (error) toast.error("Google could not be connected. Try again.");
                }}
              >
                Connect Google
              </button>
            ))}
          <button
            type="button"
            className="b"
            onClick={() => void authClient.signOut().finally(() => location.assign("/"))}
          >
            Log out
          </button>
        </div>
        <p className="mt-8 mb-4">Deleting your account removes your cases, photos and likes for good.</p>
        {!hasPassword ? (
          <Sure ask="Delete everything?" onYes={() => void remove()}>
            Delete my account
          </Sure>
        ) : leaving ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void remove(String(new FormData(e.currentTarget).get("password")));
            }}
          >
            <label>
              Your password
              <Password name="password" autoComplete="current-password" required />
            </label>
            <div className="row mt-6">
              <button className="b [--c:var(--red)]">Delete for good</button>
              <button type="button" className="b" onClick={() => setLeaving(false)}>
                Keep it
              </button>
            </div>
          </form>
        ) : (
          <button type="button" className="b [--c:var(--red)]" onClick={() => setLeaving(true)}>
            Delete my account
          </button>
        )}
      </section>
    </div>
  );
}
