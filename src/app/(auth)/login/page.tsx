"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { BrandIcon } from "@/components/shared/brand-icon";
import { authClient } from "@/lib/auth-client";
import { getPostAuthPath } from "@/lib/auth-redirect";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (!isPending && session) {
      const redirect = new URLSearchParams(window.location.search).get("redirect");
      router.replace(getPostAuthPath(session.user.role, redirect));
    }
  }, [isPending, router, session]);

  if (isPending || session) {
    return <div className="brutal-card w-full max-w-md p-8 text-center text-sm text-[var(--muted)]" role="status">Checking your account...</div>;
  }

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      const result = await authClient.signIn.email({
        email: String(form.get("email")),
        password: String(form.get("password")),
      });

      if (result.error) {
        toast.error(result.error.message);
        return;
      }

      toast.success("Welcome back!");
      const redirect = new URLSearchParams(window.location.search).get("redirect");
      router.push(getPostAuthPath(result.data?.user.role, redirect));
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        throw error;
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setLoading(true);
    try {
      const callbackURL = new URL("/auth/redirect", window.location.origin);
      const redirect = new URLSearchParams(window.location.search).get("redirect");
      if (redirect) callbackURL.searchParams.set("redirect", redirect);
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: callbackURL.toString(),
      });
      if (result.error) {
        toast.error(result.error.message);
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        throw error;
      }
    }
  }

  return (
    <div className="brutal-card w-full max-w-md p-7 md:p-8">
      <Link href="/" className="flex items-center gap-2 text-lg font-bold"><BrandIcon size={32} className="size-8 rounded-md" />PixelMart</Link>
      <h1 className="mt-7 text-3xl font-bold tracking-tight">Welcome back</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">Sign in to continue to your account.</p>
      <form onSubmit={handleLogin} className="mt-6 space-y-4">
        <label className="block text-sm font-medium">Email<input name="email" required type="email" autoComplete="email" className="mt-2 h-11 w-full px-3" /></label>
        <label className="block text-sm font-medium">Password<input name="password" required type="password" autoComplete="current-password" className="mt-2 h-11 w-full px-3" /></label>
        <button disabled={loading} className="brutal-button w-full rounded-lg py-3">{loading ? "Signing in..." : "Log in"}</button>
      </form>
      <button type="button" disabled={loading} onClick={handleGoogleSignIn} className="mt-3 w-full rounded-lg border border-[var(--border)] py-3 text-sm font-medium transition hover:border-[var(--accent)] disabled:opacity-60">
        {loading ? "Connecting..." : "Continue with Google"}
      </button>
      <p className="mt-5 text-sm text-[var(--muted)]">New here? <Link href="/register" className="font-semibold text-[var(--text)] underline underline-offset-4 hover:text-[var(--accent)]">Create an account</Link></p>
    </div>
  );
}
