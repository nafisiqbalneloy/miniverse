"use client";
/* eslint-disable @next/next/no-img-element -- small local pictures */
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { figureSrc } from "@/lib/figure/specs";

export function AuthScreen({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const signup = mode === "signup";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim(),
      password = String(f.get("password")),
      name = String(f.get("name") ?? "").trim();
    if (signup && !name) {
      setError("Tell us your name.");
      return;
    }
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
              ? "That email already has a shelf. Log in instead."
              : "That did not work. Check the email and use a password of 8 characters or more."
            : "That email and password do not match.",
    );
  }
  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col px-4 py-4 sm:px-10">
        <Logo />
        <div className="m-auto w-full max-w-sm py-10">
          <h1 className="text-4xl font-extrabold tracking-tight">
            {signup ? "Start your shelf" : "Welcome back"}
          </h1>
          <form className="mt-7 space-y-4" onSubmit={submit}>
            {signup && (
              <label className="block font-medium">
                Your name
                <Input
                  id="name"
                  name="name"
                  autoComplete="name"
                  required
                  maxLength={40}
                  className="mt-1.5 h-12 text-base"
                />
              </label>
            )}
            <label className="block font-medium">
              Email
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="mt-1.5 h-12 text-base"
              />
            </label>
            <label className="block font-medium">
              Password
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete={signup ? "new-password" : "current-password"}
                required
                minLength={signup ? 8 : 1}
                maxLength={72}
                className="mt-1.5 h-12 text-base"
              />
              {signup && (
                <span className="mt-1.5 block text-sm text-muted-foreground">
                  At least 8 characters. Write it down, there is no reset by email yet.
                </span>
              )}
            </label>
            {error && (
              <p role="alert" className="text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" size="lg" className="w-full" disabled={busy}>
              {busy ? "One moment" : signup ? "Create account" : "Log in"}
            </Button>
          </form>
          <p className="mt-6 text-muted-foreground">
            {signup ? "Already have a shelf? " : "New here? "}
            <Link
              href={signup ? "/login" : "/signup"}
              className="font-semibold text-brand-text underline underline-offset-4"
            >
              {signup ? "Log in" : "Create an account"}
            </Link>
          </p>
        </div>
      </div>
      <div className="scene hidden flex-col justify-end overflow-hidden lg:flex">
        <p className="mx-12 mb-auto pt-24 text-6xl leading-none font-extrabold tracking-[-0.03em] text-white">
          {signup ? "Room for one more. And then one more." : "Your figures kept your place."}
        </p>
        <div className="flex justify-center border-b-[28px] border-sun">
          {(["tiger", "kingfisher", "rani", "nodi"] as const).map((k) => (
            <img key={k} src={figureSrc(k)} alt="" className="-mx-5 h-[38vh] w-auto" />
          ))}
        </div>
      </div>
    </main>
  );
}
