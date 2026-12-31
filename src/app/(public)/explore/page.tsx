"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { ProductCard } from "@/components/products/product-card";
import { useApiQuery } from "@/lib/use-api-query";
import type { PaginatedProducts } from "@/types";

const PAGE_SIZE = 6;
type ExploreCategories = { categories: Array<{ name: string }> };

export default function ExplorePage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? "");
  const [sort, setSort] = useState(searchParams.get("sort") ?? "recent");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");
  const [minRating, setMinRating] = useState(searchParams.get("minRating") ?? "");
  const [fileType, setFileType] = useState(searchParams.get("fileType") ?? "");
  const { data: categoryData, error: categoryError } = useApiQuery<ExploreCategories>("/api/categories", { authenticated: false });
  const requestedPage = Number(searchParams.get("page") ?? 1);
  const [page, setPage] = useState(Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1);

  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (category) params.set("category", category);
  if (sort) params.set("sort", sort);
  if (minPrice) params.set("minPrice", minPrice);
  if (maxPrice) params.set("maxPrice", maxPrice);
  if (minRating) params.set("minRating", minRating);
  if (fileType.trim()) params.set("fileType", fileType.trim());
  params.set("page", String(page));
  params.set("limit", String(PAGE_SIZE));
  const { data, error, loading } = useApiQuery<PaginatedProducts>(`/api/products?${params.toString()}`, { authenticated: false });
  const products = data?.products ?? [];
  const totalPages = data?.totalPages ?? 0;
  const currentPage = data?.page ?? 1;

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    if (sort) params.set("sort", sort);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (minRating) params.set("minRating", minRating);
    if (fileType.trim()) params.set("fileType", fileType.trim());
    if (page > 1) params.set("page", String(page));
    router.replace(`/explore${params.size ? `?${params.toString()}` : ""}`);
  }, [search, category, sort, minPrice, maxPrice, minRating, fileType, page, router]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="flex flex-wrap items-end justify-between gap-5"><div><span className="font-black text-[var(--violet)]">BROWSE THE STUDIO</span><h1 className="mt-1 text-5xl font-black">Explore products</h1></div><label className="sr-only" htmlFor="explore-search">Search products</label><input id="explore-search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search the marketplace..." className="h-12 w-full border-2 border-[var(--ink)] bg-[var(--card)] px-4 shadow-[3px_3px_0_var(--ink)] md:w-72" /></div>
      <div className="mt-8 flex flex-wrap gap-3">
        <select aria-label="Category" value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }} className="h-11 border-2 border-[var(--ink)] bg-[var(--card)] px-3"><option value="">All categories</option>{categoryData?.categories.map(({ name }) => <option key={name} value={name}>{name}</option>)}</select>
        <select aria-label="Sort" value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }} className="h-11 border-2 border-[var(--ink)] bg-[var(--card)] px-3"><option value="recent">Recently added</option><option value="low">Price low to high</option><option value="high">Price high to low</option><option value="sales">Best selling</option></select>
        <label className="sr-only" htmlFor="explore-min-price">Minimum price</label>
        <input id="explore-min-price" type="number" min="0" step="0.01" value={minPrice} onChange={(event) => { setMinPrice(event.target.value); setPage(1); }} placeholder="Min price" className="h-11 w-28 border-2 border-[var(--ink)] bg-[var(--card)] px-3" />
        <label className="sr-only" htmlFor="explore-max-price">Maximum price</label>
        <input id="explore-max-price" type="number" min="0" step="0.01" value={maxPrice} onChange={(event) => { setMaxPrice(event.target.value); setPage(1); }} placeholder="Max price" className="h-11 w-28 border-2 border-[var(--ink)] bg-[var(--card)] px-3" />
        <select aria-label="Minimum rating" value={minRating} onChange={(event) => { setMinRating(event.target.value); setPage(1); }} className="h-11 border-2 border-[var(--ink)] bg-[var(--card)] px-3"><option value="">Any rating</option><option value="4">4+ stars</option><option value="4.5">4.5+ stars</option></select>
        <label className="sr-only" htmlFor="explore-file-type">File type</label>
        <input id="explore-file-type" value={fileType} onChange={(event) => { setFileType(event.target.value); setPage(1); }} placeholder="File type" className="h-11 w-32 border-2 border-[var(--ink)] bg-[var(--card)] px-3" />
      </div>
      {categoryError ? <p role="alert" className="mt-3 text-sm text-[var(--accent)]">{categoryError}</p> : null}
      <aside className="mt-8 flex flex-col gap-4 border-2 border-[var(--ink)] bg-[var(--lemon)] p-5 shadow-[4px_4px_0_var(--ink)] md:flex-row md:items-center"><Sparkles /><div className="flex-1"><h2 className="font-black">AI picks</h2><p className="text-sm">Ask CreoNest Assistant what you are building and get a starter pack.</p></div><button onClick={() => window.dispatchEvent(new CustomEvent("open-creonest-assistant"))} className="brutal-button bg-[var(--violet)] px-4 py-2">Ask CreoNest Assistant</button></aside>
      {error ? <p role="alert" className="mt-8 text-sm text-[var(--accent)]">{error}</p> : null}
      {loading ? <p className="mt-8 text-sm text-[var(--muted)]">Loading products...</p> : products.length ? <div className="mt-8 grid gap-7 md:grid-cols-2 lg:grid-cols-3">{products.map((product) => <ProductCard key={product._id} product={product} />)}</div> : <div className="mt-10 border-2 border-[var(--ink)] p-12 text-center"><h2 className="text-2xl font-black">No assets found</h2><button onClick={() => { setSearch(""); setCategory(""); setMinPrice(""); setMaxPrice(""); setMinRating(""); setFileType(""); setPage(1); }} className="mt-4 font-black underline">Clear filters</button></div>}
      {products.length > 0 ? <div className="mt-10 flex items-center justify-center gap-4"><button type="button" disabled={currentPage <= 1} onClick={() => setPage(Math.max(1, currentPage - 1))} className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-40"><ChevronLeft size={16} />Previous</button><span className="text-sm font-medium text-[var(--muted)]">Page <b className="text-[var(--text)]">{currentPage}</b> of <b className="text-[var(--text)]">{totalPages}</b></span><button type="button" disabled={currentPage >= totalPages} onClick={() => setPage(Math.min(totalPages, currentPage + 1))} className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] hover:shadow-[0_6px_18px_var(--accent-glow)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:shadow-none"><span>Next</span><ChevronRight size={16} /></button></div> : null}
    </div>
  );
}
