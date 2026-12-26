export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen bg-[var(--background)] md:grid-cols-2">
      <aside className="relative hidden min-h-screen overflow-hidden md:block">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1400&q=85')] bg-cover bg-center" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10" />
        <div className="absolute bottom-12 left-12 max-w-lg text-white"><span className="text-sm font-semibold uppercase tracking-[.2em] text-white/70">PixelMart marketplace</span><h2 className="mt-4 text-4xl font-bold leading-tight">Your next great idea starts with the right tools.</h2><p className="mt-4 text-white/70">Discover quality digital products made by independent creators.</p></div>
      </aside>
      <section className="grid min-h-screen place-items-center px-4 py-12">{children}</section>
    </main>
  );
}
