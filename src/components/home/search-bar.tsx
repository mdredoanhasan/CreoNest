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
    <form onSubmit={handleSubmit} className="mx-auto flex max-w-2xl overflow-hidden rounded-xl border border-(--border) bg-(--surface)/90 shadow-(--shadow) backdrop-blur-md">
      <label htmlFor="marketplace-search" className="sr-only">Search products</label>
      <input id="marketplace-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search templates, UI kits, e-books..." className="h-14 min-w-0 flex-1 rounded-none border-0 bg-transparent px-5 text-(--text) placeholder:text-(--muted) outline-none" />
      <button className="m-1 grid size-12 shrink-0 place-items-center rounded-lg border border-accent bg-accent text-white transition-[background,box-shadow,transform] duration-180 hover:-translate-y-px hover:bg-(--accent-hover) hover:shadow-[0_6px_18px_var(--accent-glow)] active:scale-[.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" type="submit" aria-label="Search"><Search size={20} /></button>
    </form>
  );
}
