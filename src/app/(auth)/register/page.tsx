"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { BrandIcon } from "@/components/shared/brand-icon";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { getDashboardPathByRole, getSafeRedirectPath } from "@/lib/auth-redirect";

type RegistrationErrors = {
  name?: string;
  email?: string;
  photo?: string;
  password?: string[];
};

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export default function RegisterPage() {
  const router = useRouter();
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [photoUrl, setPhotoUrl] = useState("");
  const [unavailablePhotoUrl, setUnavailablePhotoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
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

  async function handlePhotoUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      const message = "Choose an image file for your profile photo.";
      setErrors((current) => ({ ...current, photo: message }));
      toast.error(message);
      return;
    }

    const imgbbKey = process.env.NEXT_PUBLIC_IMGBB_KEY;
    if (!imgbbKey) {
      const message = "Photo uploads are unavailable. Enter a direct image link instead.";
      setErrors((current) => ({ ...current, photo: message }));
      toast.error(message);
      return;
    }

    setUploadingPhoto(true);
    setErrors((current) => ({ ...current, photo: undefined }));
    try {
      const uploadData = new FormData();
      uploadData.append("image", file);
      const response = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(imgbbKey)}`, {
        method: "POST",
        body: uploadData,
      });
      const result: unknown = await response.json();
      const resultData = isRecord(result) && isRecord(result.data) ? result.data : null;
      const resultError = isRecord(result) && isRecord(result.error) ? result.error : null;
      const uploadedUrl = resultData?.url;

      if (!response.ok || !isRecord(result) || result.success !== true || typeof uploadedUrl !== "string") {
        const message = typeof resultError?.message === "string"
          ? resultError.message
          : "The profile photo could not be uploaded.";
        throw new Error(message);
      }

      setPhotoUrl(uploadedUrl);
      setUnavailablePhotoUrl("");
      toast.success("Profile photo uploaded.");
    } catch (uploadError) {
      const message = uploadError instanceof Error ? uploadError.message : "The profile photo could not be uploaded.";
      setErrors((current) => ({ ...current, photo: message }));
      toast.error(message);
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleRegister(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const nextErrors: RegistrationErrors = {};
    const passwordErrors: string[] = [];

    if (!name) nextErrors.name = "Enter your name.";
    if (!email) {
      nextErrors.email = "Enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!photoUrl.trim()) {
      nextErrors.photo = "Add a profile photo link or upload an image.";
    } else if (!isHttpUrl(photoUrl.trim())) {
      nextErrors.photo = "Enter a valid http or https image link.";
    }
    if (password.length < 6) passwordErrors.push("Use at least 6 characters.");
    if (!/[A-Z]/.test(password)) passwordErrors.push("Add at least one uppercase letter.");
    if (!/[a-z]/.test(password)) passwordErrors.push("Add at least one lowercase letter.");
    if (passwordErrors.length) nextErrors.password = passwordErrors;

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      const registration = await authClient.signUp.email({
        name,
        email,
        password,
        image: photoUrl.trim(),
      });

      if (registration.error) {
        const message = registration.error.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL"
          ? "An account with this email already exists. Please log in."
          : registration.error.message || "Unable to create your account.";
        toast.error(message);
        return;
      }

      const signIn = await authClient.signIn.email({ email, password });
      if (signIn.error) {
        toast.error("Your account was created, but automatic sign-in failed. Please log in.");
        const redirect = new URLSearchParams(window.location.search).get("redirect");
        router.replace(`/login${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ""}`);
        return;
      }

      toast.success("Account created!");
      const redirect = new URLSearchParams(window.location.search).get("redirect");
      router.replace(getSafeRedirectPath(redirect) ?? getDashboardPathByRole(signIn.data?.user.role));
    } catch (registrationError) {
      toast.error(registrationError instanceof Error ? registrationError.message : "Unable to create your account.");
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
      <h1 className="mt-7 text-3xl font-bold tracking-tight">Create your account</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">Join the marketplace and discover your next favorite asset.</p>
      <form noValidate onSubmit={handleRegister} className="mt-6 space-y-4">
        <div>
          <label className="block text-sm font-medium">Name<input name="name" required autoComplete="name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "register-name-error" : undefined} className="mt-2 h-11 w-full px-3" /></label>
          {errors.name ? <p id="register-name-error" className="mt-1 text-sm font-medium text-[var(--accent)]">{errors.name}</p> : null}
        </div>
        <div>
          <label className="block text-sm font-medium">Email<input name="email" required type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "register-email-error" : undefined} className="mt-2 h-11 w-full px-3" /></label>
          {errors.email ? <p id="register-email-error" className="mt-1 text-sm font-medium text-[var(--accent)]">{errors.email}</p> : null}
        </div>
        <div>
          <label className="block text-sm font-medium">Profile photo link<input name="image" type="url" value={photoUrl} onChange={(event) => { setPhotoUrl(event.target.value); setErrors((current) => ({ ...current, photo: undefined })); }} aria-invalid={Boolean(errors.photo)} aria-describedby={errors.photo ? "register-photo-error" : "register-photo-help"} className="mt-2 h-11 w-full px-3" /></label>
          <label className="mt-2 block text-sm font-medium">Upload profile photo<input type="file" accept="image/*" onChange={handlePhotoUpload} disabled={uploadingPhoto || loading} className="mt-2 block w-full" /></label>
          <p id="register-photo-help" className="mt-1 text-xs text-[var(--muted)]">{uploadingPhoto ? "Uploading photo..." : "Use an image link or upload an image to ImgBB."}</p>
          {photoUrl && unavailablePhotoUrl !== photoUrl ? (
            <Image src={photoUrl} alt="Profile photo preview" width={48} height={48} unoptimized onError={() => setUnavailablePhotoUrl(photoUrl)} className="mt-2 size-12 rounded-full border border-[var(--border)] object-cover" />
          ) : null}
          {photoUrl && unavailablePhotoUrl === photoUrl ? <p className="mt-1 text-xs text-[var(--muted)]">Image preview is unavailable for this link.</p> : null}
          {errors.photo ? <p id="register-photo-error" className="mt-1 text-sm font-medium text-[var(--accent)]" role="alert">{errors.photo}</p> : null}
        </div>
        <div>
          <label htmlFor="register-password" className="block text-sm font-medium">Password</label>
          <div className="relative mt-2">
            <input id="register-password" name="password" required type={passwordVisible ? "text" : "password"} autoComplete="new-password" aria-invalid={Boolean(errors.password?.length)} aria-describedby={errors.password?.length ? "register-password-error" : undefined} className="h-11 w-full px-3 pr-12" />
            <button type="button" onClick={() => setPasswordVisible((visible) => !visible)} aria-label={passwordVisible ? "Hide password" : "Show password"} aria-pressed={passwordVisible} className="absolute inset-y-0 right-0 inline-flex items-center px-3 text-[var(--muted)] hover:text-[var(--text)]">
              {passwordVisible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            </button>
          </div>
          {errors.password?.length ? <div id="register-password-error" className="mt-1 space-y-1 text-sm font-medium text-[var(--accent)]" role="alert">{errors.password.map((message) => <p key={message}>{message}</p>)}</div> : null}
        </div>
        <button disabled={loading || uploadingPhoto} className="brutal-button w-full rounded-lg py-3 disabled:opacity-60">{loading ? "Creating account..." : "Create account"}</button>
      </form>
      <button type="button" disabled={loading || uploadingPhoto} onClick={handleGoogleSignIn} className="mt-3 w-full rounded-lg border border-[var(--border)] py-3 text-sm font-medium transition hover:border-[var(--accent)] disabled:opacity-60">
        {loading ? "Connecting..." : "Continue with Google"}
      </button>
      <p className="mt-5 text-sm text-[var(--muted)]">Already have an account? <Link href="/login" className="font-semibold text-[var(--text)] underline underline-offset-4 hover:text-[var(--accent)]">Login</Link></p>
    </div>
  );
}
