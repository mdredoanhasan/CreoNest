"use client";

import { Command } from "cmdk";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Moon, Search, ShoppingBag } from "lucide-react";

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  function go(path: string) {
    setOpen(false);
    router.push(path);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] grid place-items-start bg-black/50 px-4 pt-[15vh]" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
      <Command className="mx-auto w-full max-w-xl border-2 border-[var(--ink)] bg-[var(--card)] shadow-[8px_8px_0_var(--ink)]">
        <div className="flex items-center border-b-2 border-[var(--ink)] px-3"><Search size={18} /><Command.Input value={search} onValueChange={setSearch} placeholder="Search pages or products..." className="h-14 w-full bg-transparent px-3 outline-none" /></div>
        <Command.List className="max-h-80 overflow-y-auto p-2">
          <Command.Empty className="p-6 text-center">No matches found.</Command.Empty>
          <Command.Group heading="Pages" className="px-2 py-2 text-xs font-black uppercase"><Command.Item onSelect={() => go("/")} className="cursor-pointer px-3 py-3">Home</Command.Item><Command.Item onSelect={() => go("/explore")} className="cursor-pointer px-3 py-3">Explore Products</Command.Item><Command.Item onSelect={() => go("/become-a-seller")} className="cursor-pointer px-3 py-3">Become a Seller</Command.Item><Command.Item onSelect={() => go("/dashboard/buyer")} className="cursor-pointer px-3 py-3">Buyer Dashboard</Command.Item></Command.Group>
          <Command.Group heading="Actions" className="px-2 py-2 text-xs font-black uppercase"><Command.Item onSelect={() => setTheme(theme === "dark" ? "light" : "dark")} className="cursor-pointer px-3 py-3"><Moon size={16} className="mr-2 inline" />Toggle dark mode</Command.Item><Command.Item onSelect={() => go("/cart")} className="cursor-pointer px-3 py-3"><ShoppingBag size={16} className="mr-2 inline" />Open cart</Command.Item></Command.Group>
        </Command.List>
      </Command>
    </div>
  );
}
