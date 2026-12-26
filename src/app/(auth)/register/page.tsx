"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { BrandIcon } from "@/components/shared/brand-icon";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { getPostAuthPath } from "@/lib/auth-redirect";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState("");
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

  async function handleRegister(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      setError("Use at least 6 characters with uppercase and lowercase letters.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const result = await authClient.signUp.email({
        name: String(form.get("name")),
        email: String(form.get("email")),
        password,
        image: String(form.get("image") || "") || undefined,
      });

      if (result.error) {
        setError(result.error.message || "Unable to create your account.");
        return;
      }

      toast.success("Account created!");
      const redirect = new URLSearchParams(window.location.search).get("redirect");
      router.push(getPostAuthPath(result.data?.user.role, redirect));
    } catch (requestError) {
      if (requestError instanceof Error) {
        setError(requestError.message);
      } else {
        throw requestError;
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
        setError(result.error.message || "Unable to continue with Google.");
        setLoading(false);
      }
    } catch (requestError) {
      setLoading(false);
      if (requestError instanceof Error) {
        setError(requestError.message);
      } else {
        throw requestError;
      }
    }
  }

  return (
    <div className="brutal-card w-full max-w-md p-7 md:p-8">
      <Link href="/" className="flex items-center gap-2 text-lg font-bold"><BrandIcon size={32} className="size-8 rounded-md" />PixelMart</Link>
      <h1 className="mt-7 text-3xl font-bold tracking-tight">Create your account</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">Join the marketplace and discover your next favorite asset.</p>
      <form onSubmit={handleRegister} className="mt-6 space-y-4">
        <label className="block text-sm font-medium">Name<input name="name" required autoComplete="name" className="mt-2 h-11 w-full px-3" /></label>
        <label className="block text-sm font-medium">Email<input name="email" required type="email" autoComplete="email" className="mt-2 h-11 w-full px-3" /></label>
        <label className="block text-sm font-medium">Profile photo link<input name="image" type="url" className="mt-2 h-11 w-full px-3" /></label>
        <label className="block text-sm font-medium">Password<input name="password" required type="password" autoComplete="new-password" className="mt-2 h-11 w-full px-3" /></label>
        {error ? <p className="text-sm font-medium text-[var(--accent)]">{error}</p> : null}
        <button disabled={loading} className="brutal-button w-full rounded-lg py-3 disabled:opacity-60">{loading ? "Creating account..." : "Create account"}</button>
      </form>
      <button type="button" disabled={loading} onClick={handleGoogleSignIn} className="mt-3 w-full rounded-lg border border-[var(--border)] py-3 text-sm font-medium transition hover:border-[var(--accent)] disabled:opacity-60">
        {loading ? "Connecting..." : "Continue with Google"}
      </button>
      <p className="mt-5 text-sm text-[var(--muted)]">Already a member? <Link href="/login" className="font-semibold text-[var(--text)] underline underline-offset-4 hover:text-[var(--accent)]">Log in</Link></p>
    </div>
  );
}
