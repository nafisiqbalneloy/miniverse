"use client";
/* eslint-disable @next/next/no-img-element -- small local pictures */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { figureSrc } from "@/lib/figure/specs";

export function AuthScreen({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const signup = mode === "signup";
  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col px-4 py-4 sm:px-10">
        <Logo className="text-primary [&>span]:text-foreground" />
        <div className="m-auto w-full max-w-sm py-10">
          <h1 className="text-4xl font-extrabold tracking-tight">{signup ? "Start your shelf" : "Welcome back"}</h1>
          <p className="mt-3 rounded-lg bg-sun px-3 py-2.5 text-ink">Design preview. Accounts are not connected yet, so just press the button to look inside.</p>
          <form className="mt-7" onSubmit={(e) => { e.preventDefault(); router.push("/dashboard"); }}>
            <Button type="submit" size="lg" className="w-full">{signup ? "Create account" : "Log in"}</Button>
          </form>
          <p className="mt-6 text-muted-foreground">
            {signup ? "Already have a shelf? " : "New here? "}
            <Link href={signup ? "/login" : "/signup"} className="font-semibold text-brand-text underline underline-offset-4">{signup ? "Log in" : "Create an account"}</Link>
          </p>
        </div>
      </div>
      <div className="hidden flex-col justify-end overflow-hidden bg-felt lg:flex">
        <p className="mx-12 mb-auto pt-24 text-6xl leading-none font-extrabold tracking-[-0.03em] text-white">{signup ? "Room for one more. And then one more." : "Your figures kept your place."}</p>
        <div className="flex justify-center border-b-[28px] border-sun">{(["thistle", "nova", "comet", "marigold"] as const).map((k) => <img key={k} src={figureSrc(k)} alt="" className="-mx-5 h-[38vh] w-auto" />)}</div>
      </div>
    </main>
  );
}
