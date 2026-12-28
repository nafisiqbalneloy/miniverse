"use client";
import { Icon } from "./icon";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Password } from "./password";

export function AuthForm({
  signup,
  google,
  problem,
}: {
  signup?: boolean;
  google: boolean;
  /** what went wrong on the way back from Google */
  problem?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(
    !problem
      ? ""
      : problem === "account_not_linked"
        ? "That email already has a password here. Log in with the password, then connect Google in Settings."
        : "Google login did not finish. Try again.",
  );
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim(),
      password = String(f.get("password")),
      name = String(f.get("name") ?? "").trim();
    setBusy(true);
    setError("");
    const { error: no } = await (
      signup
        ? authClient.signUp.email({ name, email, password })
        : authClient.signIn.email({ email, password })
    ).catch(() => ({ error: { status: 0, code: "" } }));
    if (!no) {
      router.push("/dashboard");
      router.refresh();
      return;
    }
    setBusy(false);
    setError(
      no.status === 429
        ? "Too many tries. Wait a minute, then try again."
        : no.status === 0 || no.status >= 500
          ? "The site could not be reached. Try again in a moment."
          : signup
            ? String(no.code).includes("USER_ALREADY_EXISTS")
              ? "That email already has an account. Log in instead."
              : "That did not work. Check the email and use a password of 8 characters or more."
            : "That email and password do not match.",
    );
  }
  async function withGoogle() {
    setBusy(true);
    const r = await authClient.signIn
      .social({ provider: "google", callbackURL: "/dashboard", errorCallbackURL: "/login" })
      .catch(() => ({ error: true }));
    if (r.error) {
      setBusy(false);
      setError("Google login could not start. Try again.");
    }
  }
  return (
    <div className="mx-auto w-full max-w-md">
      <h1>{signup ? "Your first case is waiting" : "Welcome back, collector"}</h1>
      <div className="box mt-8 grid gap-5">
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        {google && (
          <>
            <button type="button" className="b w-full" disabled={busy} onClick={withGoogle}>
              Continue with Google
            </button>
            <div className="or">or use your email</div>
          </>
        )}
        <form onSubmit={submit}>
          {signup && (
            <label className="!mt-0">
              Your name
              <input name="name" autoComplete="name" required maxLength={40} pattern=".*\S.*" />
            </label>
          )}
          <label>
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label>
            Password
            <Password
              name="password"
              autoComplete={signup ? "new-password" : "current-password"}
              required
              minLength={signup ? 8 : 1}
              maxLength={72}
            />
          </label>
          {signup && (
            <p className="muted mt-2 text-[15px]">
              At least 8 characters. Tap the eye to check it, and keep it safe: there is no reset by email
              yet.
            </p>
          )}
          <button className="b mt-7 w-full [--c:var(--grn)]" disabled={busy}>
            {busy ? "One moment" : signup ? "Create account" : "Log in"}
          </button>
        </form>
      </div>
      <div className="row mt-7">
        {signup ? "Been here before?" : "First visit?"}
        <Link href={signup ? "/login" : "/signup"} className="b small [--c:var(--yel)]">
          <Icon name={signup ? "door" : "figure"} />
          {signup ? "Log in" : "Create an account"}
        </Link>
      </div>
    </div>
  );
}
