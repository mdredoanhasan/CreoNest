"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { BrandIcon } from "@/components/shared/brand-icon";
import { MarketplaceImage } from "@/components/shared/marketplace-image";
import { authClient } from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/auth-redirect";

const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore" },
  { href: "/become-a-seller", label: "Become a seller" },
];

function subscribeHydration() {
  return () => {};
}

function getClientHydrationSnapshot() {
  return true;
}

function getServerHydrationSnapshot() {
  return false;
}

function getProfilePath(role: string | null | undefined) {
  if (role === "seller") return "/dashboard/seller/profile";
  if (role === "buyer") return "/dashboard/buyer/profile";
  return null;
}

export function Navbar() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { data: session, isPending } = authClient.useSession();
  const mounted = useSyncExternalStore(subscribeHydration, getClientHydrationSnapshot, getServerHydrationSnapshot);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      const result = await authClient.signOut();
      if (result.error) {
        toast.error(result.error.message || "Could not sign out.");
        return;
      }
      setAccountOpen(false);
      setMobileOpen(false);
      toast.success("Signed out successfully.");
      router.replace("/");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not sign out.");
    } finally {
      setLoggingOut(false);
    }
  }

  const dashboardPath = getDashboardPath(session?.user.role);
  const profilePath = getProfilePath(session?.user.role);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-xl">
      <nav className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 md:px-6" aria-label="Main navigation">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="PixelMart home">
          <BrandIcon size={34} />
          <span className="text-lg font-bold tracking-tight">pixelmart</span>
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          {publicLinks.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm font-medium text-[var(--muted)] transition hover:text-[var(--fg)]">
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => router.push("/explore")}
            className="hidden rounded-full p-2 text-[var(--muted)] hover:bg-[var(--panel)] hover:text-[var(--fg)] sm:inline-flex"
            aria-label="Search products"
            title="Search products"
          >
            <SearchIcon />
          </button>
          <Link href="/wishlist" className="hidden rounded-full p-2 text-[var(--muted)] hover:bg-[var(--panel)] hover:text-[var(--fg)] sm:inline-flex" aria-label="Wishlist" title="Wishlist">
            <HeartIcon />
          </Link>
          <Link href="/cart" className="rounded-full p-2 text-[var(--muted)] hover:bg-[var(--panel)] hover:text-[var(--fg)]" aria-label="Shopping cart" title="Shopping cart">
            <CartIcon />
          </Link>
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="rounded-full p-2 text-[var(--muted)] hover:bg-[var(--panel)] hover:text-[var(--fg)]"
            aria-label={mounted ? `Switch to ${theme === "dark" ? "light" : "dark"} theme` : "Toggle color theme"}
            title={mounted ? `Switch to ${theme === "dark" ? "light" : "dark"} theme` : "Toggle color theme"}
          >
            <ThemeIcon theme={mounted ? theme ?? "dark" : "dark"} />
          </button>

          {session ? (
            <div className="relative hidden md:block">
              <button
                onClick={() => setAccountOpen(!accountOpen)}
                className="flex items-center gap-2 rounded-full border border-[var(--border)] py-1 pl-1 pr-3 text-sm hover:bg-[var(--panel)]"
                aria-expanded={accountOpen}
                aria-haspopup="menu"
              >
                <AccountAvatar image={session.user.image} name={session.user.name} />
                <span className="max-w-28 truncate">{session.user.name}</span>
                <ChevronIcon />
              </button>
              {accountOpen ? (
                <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-[var(--border)] bg-[var(--panel)] p-2 shadow-xl" role="menu">
                  <div className="border-b border-[var(--border)] px-3 py-2">
                    <p className="truncate text-sm font-semibold">{session.user.name}</p>
                    <p className="truncate text-xs text-[var(--muted)]">{session.user.email}</p>
                  </div>
                  <AccountLink href={dashboardPath} onClick={() => setAccountOpen(false)}>Dashboard</AccountLink>
                  {profilePath ? <AccountLink href={profilePath} onClick={() => setAccountOpen(false)}>Profile settings</AccountLink> : null}
                  <button
                    className="mt-1 w-full rounded-lg px-3 py-2 text-left text-sm text-red-500 hover:bg-[var(--bg)] disabled:opacity-50"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    role="menuitem"
                  >
                    {loggingOut ? "Signing out..." : "Sign out"}
                  </button>
                </div>
              ) : null}
            </div>
          ) : isPending ? (
            <span className="hidden h-9 w-24 animate-pulse rounded-full bg-[var(--panel)] md:block" aria-label="Loading account" />
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link href="/login" className="rounded-full px-3 py-2 text-sm font-medium hover:bg-[var(--panel)]">Log in</Link>
              <Link href="/register" className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90">Sign up</Link>
            </div>
          )}

          <button
            className="rounded-full p-2 hover:bg-[var(--panel)] md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
          >
            {mobileOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </nav>

      {mobileOpen ? (
        <div id="mobile-navigation" className="border-t border-[var(--border)] bg-[var(--bg)] px-4 py-3 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {publicLinks.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-3 text-sm font-medium hover:bg-[var(--panel)]">
                {link.label}
              </Link>
            ))}
            <Link href="/explore" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-3 text-sm font-medium hover:bg-[var(--panel)]">Search products</Link>
            <Link href="/wishlist" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-3 text-sm font-medium hover:bg-[var(--panel)]">Wishlist</Link>
            {session ? (
              <>
                <div className="my-1 border-t border-[var(--border)]" />
                <p className="px-3 pt-2 text-sm font-semibold">{session.user.name}</p>
                <p className="truncate px-3 text-xs text-[var(--muted)]">{session.user.email}</p>
                <Link href={dashboardPath} onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-3 text-sm font-medium hover:bg-[var(--panel)]">Dashboard</Link>
                {profilePath ? <Link href={profilePath} onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-3 text-sm font-medium hover:bg-[var(--panel)]">Profile settings</Link> : null}
                <button onClick={handleLogout} disabled={loggingOut} className="rounded-lg px-3 py-3 text-left text-sm font-medium text-red-500 hover:bg-[var(--panel)] disabled:opacity-50">
                  {loggingOut ? "Signing out..." : "Sign out"}
                </button>
              </>
            ) : isPending ? (
              <p className="px-3 py-3 text-sm text-[var(--muted)]" role="status">Loading account...</p>
            ) : (
              <>
                <Link href="/login" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-3 text-sm font-medium hover:bg-[var(--panel)]">Log in</Link>
                <Link href="/register" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-3 text-sm font-medium hover:bg-[var(--panel)]">Create an account</Link>
              </>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}

function AccountAvatar({ image, name }: { image?: string | null; name: string }) {
  if (image) {
    return <MarketplaceImage src={image} alt="" width={28} height={28} className="h-7 w-7 rounded-full object-cover" />;
  }
  return <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-white">{name.slice(0, 1).toUpperCase()}</span>;
}

function AccountLink({ href, onClick, children }: { href: string; onClick: () => void; children: React.ReactNode }) {
  return <Link href={href} onClick={onClick} className="block rounded-lg px-3 py-2 text-sm hover:bg-[var(--bg)]" role="menuitem">{children}</Link>;
}

function SearchIcon() {
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>;
}

function HeartIcon() {
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M20.8 8.7c0 5.2-8.8 10-8.8 10s-8.8-4.8-8.8-10A4.7 4.7 0 0 1 12 6.3a4.7 4.7 0 0 1 8.8 2.4Z" /></svg>;
}

function CartIcon() {
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.4a2 2 0 0 0 1.9-1.4L21 8H6" /><circle cx="10" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></svg>;
}

function ThemeIcon({ theme }: { theme: string }) {
  return theme === "dark"
    ? <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
    : <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z" /></svg>;
}

function ChevronIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>;
}

function MenuIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>;
}

function CloseIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>;
}
