"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { LogOut, Menu, Moon, Sun, X } from "lucide-react";
import { BrandIcon } from "@/components/shared/brand-icon";
import { MarketplaceImage } from "@/components/shared/marketplace-image";
import { authClient } from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/auth-redirect";
import { toast } from "sonner";

type DashboardShellProps = {
  role: "buyer" | "seller" | "admin";
  title: string;
  children: React.ReactNode;
};

const subscribeToHydration = () => () => {};

const links: Record<DashboardShellProps["role"], string[]> = {
  buyer: ["overview", "purchases", "reviews", "wishlist", "profile"],
  seller: ["overview", "products", "products/add", "sales", "earnings", "reviews", "profile"],
  admin: ["overview", "users", "sellers", "products", "orders", "payments", "reviews", "coupons", "contact"],
};

function profilePathFor(role: DashboardShellProps["role"]) {
  return role === "admin" ? "/dashboard/admin/users" : `/dashboard/${role}/profile`;
}

export function DashboardShell({ role, title, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const mounted = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const { data: session, isPending } = authClient.useSession();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    if (isPending) return;
    if (!session) {
      const redirect = `${window.location.pathname}${window.location.search}`;
      router.replace(`/login?redirect=${encodeURIComponent(redirect)}`);
      return;
    }
    if (session.user.role !== role) {
      router.replace(getDashboardPath(session.user.role));
    }
  }, [isPending, role, router, session]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      const result = await authClient.signOut();
      if (result.error) {
        toast.error(result.error.message || "Could not log out.");
        return;
      }
      router.replace("/");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not log out.");
    } finally {
      setLoggingOut(false);
    }
  }

  if (isPending || !session || session.user.role !== role) {
    return (
      <div className="grid min-h-screen place-items-center bg-[var(--background)] px-4">
        <div className="w-full max-w-sm space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6" role="status" aria-live="polite">
          <div className="h-5 w-40 animate-pulse rounded bg-[var(--surface-2)]" />
          <div className="h-4 w-full animate-pulse rounded bg-[var(--surface-2)]" />
          <p className="text-sm text-[var(--muted)]">Verifying your dashboard access...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {mobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          aria-label="Close dashboard navigation"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      <aside className={`fixed inset-y-0 left-0 z-50 border-r border-[var(--border)] bg-[var(--surface)] transition-[width,transform] duration-300 ${collapsed ? "w-64 md:w-20" : "w-64"} ${mobileOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}>
        <div className="flex h-16 items-center gap-2 border-b border-[var(--border)] px-4">
          <Link href="/" aria-label="PixelMart home" className="grid size-9 shrink-0 place-items-center rounded-lg">
            <BrandIcon size={36} className="size-9 rounded-lg" />
          </Link>
          {!collapsed || mobileOpen ? <b className="font-semibold">PixelMart</b> : null}
          <button type="button" className="ml-auto rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--surface-2)] md:hidden" aria-label="Close dashboard navigation" onClick={() => setMobileOpen(false)}>
            <X size={18} />
          </button>
        </div>
        <nav className="space-y-1 p-3" aria-label={`${role} dashboard`}>
          {links[role].map((item) => {
            const href = `/dashboard/${role}/${item === "overview" ? "" : item}`.replace(/\/$/, "");
            const isChildRoute = pathname.startsWith(`${href}/`)
              && !(item === "products" && pathname.startsWith(`${href}/add`));
            const active = pathname === href || (item !== "overview" && isChildRoute);
            return (
              <Link
                key={item}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={`block rounded-lg border-l-2 px-3 py-2.5 text-sm font-medium capitalize transition-colors ${active ? "border-[var(--accent)] bg-[var(--surface-2)] text-[var(--accent)]" : "border-transparent text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"}`}
              >
                {collapsed && !mobileOpen ? item[0].toUpperCase() : item.replace("/", " / ")}
              </Link>
            );
          })}
        </nav>
        <div className={`absolute inset-x-3 bottom-3 rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 ${collapsed && !mobileOpen ? "flex justify-center" : ""}`}>
          {session.user.image ? (
            <MarketplaceImage src={session.user.image} alt="" width={36} height={36} className="size-9 rounded-full object-cover" />
          ) : (
            <span className="grid size-9 place-items-center rounded-full bg-[var(--accent)] text-sm font-bold text-white">{session.user.name.slice(0, 1).toUpperCase()}</span>
          )}
          {!collapsed || mobileOpen ? (
            <div className="mt-2 min-w-0">
              <p className="truncate text-sm font-semibold">{session.user.name}</p>
              <p className="truncate text-xs text-[var(--muted)]">{session.user.email}</p>
              <Link href={profilePathFor(role)} onClick={() => setMobileOpen(false)} className="mt-2 inline-block text-xs font-semibold text-[var(--accent)] hover:underline">{role === "admin" ? "Manage users" : "Account profile"}</Link>
            </div>
          ) : null}
        </div>
      </aside>

      <div className={`transition-[padding] ${collapsed ? "md:pl-20" : "md:pl-64"}`}>
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border)] bg-[var(--background)]/90 px-4 backdrop-blur-xl md:px-5">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setMobileOpen(true)} className="rounded-lg border border-[var(--border)] p-2 text-[var(--muted)] hover:text-[var(--accent)] md:hidden" aria-label="Open dashboard navigation">
              <Menu size={18} />
            </button>
            <button type="button" onClick={() => setCollapsed((value) => !value)} className="hidden rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-sm text-[var(--muted)] transition hover:text-[var(--accent)] md:inline-flex" aria-label={collapsed ? "Expand dashboard navigation" : "Collapse dashboard navigation"}>
              <Menu size={18} />
            </button>
            <b className="font-semibold">{title}</b>
          </div>
          <div className="flex items-center gap-2">
            {mounted ? <button aria-label="Toggle theme" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="grid size-9 place-items-center rounded-lg border border-[var(--border)] text-[var(--muted)] hover:text-[var(--accent)]">{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button> : null}
            <button type="button" disabled={loggingOut} onClick={handleLogout} className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border)] px-3 text-sm font-medium text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:cursor-wait disabled:opacity-60">
              <LogOut size={16} /><span className="hidden sm:inline">{loggingOut ? "Logging out..." : "Logout"}</span>
            </button>
          </div>
        </header>
        <main className="p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
