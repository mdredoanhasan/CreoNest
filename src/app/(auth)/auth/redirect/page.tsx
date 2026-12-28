"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { getDashboardPathByRole, getSafeRedirectPath } from "@/lib/auth-redirect";

export default function AuthRedirectPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;
    if (!session) {
      router.replace("/login");
      return;
    }

    const redirect = new URLSearchParams(window.location.search).get("redirect");
    router.replace(getSafeRedirectPath(redirect) ?? getDashboardPathByRole(session.user.role));
  }, [isPending, router, session]);

  return (
    <div className="grid min-h-screen place-items-center text-sm text-[var(--muted)]">
      Loading your account…
    </div>
  );
}
