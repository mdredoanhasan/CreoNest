"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";

export function SearchBar() {
  const [query, setQuery] = useState("");
  const router = useRouter();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(`/explore${query.trim() ? `?search=${encodeURIComponent(query.trim())}` : ""}`);
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto flex max-w-2xl overflow-hidden rounded-xl border border-white/20 bg-[var(--surface)]/90 shadow-2xl backdrop-blur-md">
      <label htmlFor="marketplace-search" className="sr-only">Search products</label>
      <input id="marketplace-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search templates, UI kits, e-books..." className="h-14 min-w-0 flex-1 rounded-none border-0 bg-transparent px-5 text-white placeholder:text-white/50 outline-none" />
      <button className="m-1 grid size-12 shrink-0 place-items-center rounded-lg border border-[var(--accent)] bg-[var(--accent)] text-white transition-[background,box-shadow,transform] duration-[180ms] hover:-translate-y-px hover:bg-[var(--accent-hover)] hover:shadow-[0_6px_18px_var(--accent-glow)] active:scale-[.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]" type="submit" aria-label="Search"><Search size={20} /></button>
    </form>
  );
}
