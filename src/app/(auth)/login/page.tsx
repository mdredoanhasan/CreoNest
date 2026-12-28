"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { BrandIcon } from "@/components/shared/brand-icon";
import { authClient } from "@/lib/auth-client";
import { getDashboardPathByRole, getSafeRedirectPath } from "@/lib/auth-redirect";

type LoginErrors = {
  email?: string;
  password?: string;
};

function getCredentialError(code: string | undefined, message: string | undefined) {
  if (code === "USER_NOT_FOUND") return "No account was found with this email.";
  if (code === "INVALID_EMAIL_OR_PASSWORD") {
    return "No account was found with this email, or the password is incorrect.";
  }
  return message || "Unable to log in. Check your details and try again.";
}

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [passwordVisible, setPasswordVisible] = useState(false);
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (!isPending && session) {
      const redirect = new URLSearchParams(window.location.search).get("redirect");
      router.replace(getSafeRedirectPath(redirect) ?? getDashboardPathByRole(session.user.role));
    }
  }, [isPending, router, session]);

  if (isPending || session) {
    return <div className="brutal-card w-full max-w-md p-8 text-center text-sm text-[var(--muted)]" role="status">Checking your account...</div>;
  }

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const nextErrors: LoginErrors = {};

    if (!email) {
      nextErrors.email = "Enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!password) nextErrors.password = "Enter your password.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      const result = await authClient.signIn.email({ email, password });
      if (result.error) {
        const message = getCredentialError(result.error.code, result.error.message);
        toast.error(message);
        setErrors({ password: message });
        return;
      }

      toast.success("Welcome back!");
      const redirect = new URLSearchParams(window.location.search).get("redirect");
      router.replace(getSafeRedirectPath(redirect) ?? getDashboardPathByRole(result.data?.user.role));
    } catch (loginError) {
      const message = loginError instanceof Error ? loginError.message : "Unable to log in. Check your details and try again.";
      toast.error(message);
      setErrors({ password: message });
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
      if (result.error) toast.error(result.error.message || "Unable to continue with Google.");
    } catch (googleError) {
      toast.error(googleError instanceof Error ? googleError.message : "Unable to continue with Google.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="brutal-card w-full max-w-md p-7 md:p-8">
      <Link href="/" className="flex items-center gap-2 text-lg font-bold"><BrandIcon size={32} className="size-8 rounded-md" />PixelMart</Link>
      <h1 className="mt-7 text-3xl font-bold tracking-tight">Welcome back</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">Sign in to continue to your account.</p>
      <form noValidate onSubmit={handleLogin} className="mt-6 space-y-4">
        <div>
          <label className="block text-sm font-medium">Email<input name="email" required type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "login-email-error" : undefined} className="mt-2 h-11 w-full px-3" /></label>
          {errors.email ? <p id="login-email-error" className="mt-1 text-sm font-medium text-[var(--accent)]" role="alert">{errors.email}</p> : null}
        </div>
        <div>
          <label htmlFor="login-password" className="block text-sm font-medium">Password</label>
          <div className="relative mt-2">
            <input id="login-password" name="password" required type={passwordVisible ? "text" : "password"} autoComplete="current-password" aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "login-password-error" : undefined} className="h-11 w-full px-3 pr-12" />
            <button type="button" onClick={() => setPasswordVisible((visible) => !visible)} aria-label={passwordVisible ? "Hide password" : "Show password"} aria-pressed={passwordVisible} className="absolute inset-y-0 right-0 inline-flex items-center px-3 text-[var(--muted)] hover:text-[var(--text)]">
              {passwordVisible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            </button>
          </div>
          {errors.password ? <p id="login-password-error" className="mt-1 text-sm font-medium text-[var(--accent)]" role="alert">{errors.password}</p> : null}
        </div>
        <button disabled={loading} className="brutal-button w-full rounded-lg py-3 disabled:opacity-60">{loading ? "Signing in..." : "Log in"}</button>
      </form>
      <button type="button" disabled={loading} onClick={handleGoogleSignIn} className="mt-3 w-full rounded-lg border border-[var(--border)] py-3 text-sm font-medium transition hover:border-[var(--accent)] disabled:opacity-60">
        {loading ? "Connecting..." : "Continue with Google"}
      </button>
      <p className="mt-5 text-sm text-[var(--muted)]">New here? <Link href="/register" className="font-semibold text-[var(--text)] underline underline-offset-4 hover:text-[var(--accent)]">Create an account</Link></p>
    </div>
  );
}
