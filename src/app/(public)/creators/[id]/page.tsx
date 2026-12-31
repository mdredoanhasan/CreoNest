"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ProductCard } from "@/components/products/product-card";
import { MarketplaceImage } from "@/components/shared/marketplace-image";
import { getMediaUrl } from "@/lib/media";
import { useApiQuery } from "@/lib/use-api-query";
import type { PaginatedProducts } from "@/types";

export default function CreatorProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { data, error, loading } = useApiQuery<PaginatedProducts>(
    `/api/products?sellerId=${encodeURIComponent(id)}&limit=50&sort=recent`,
    { authenticated: false },
  );
  const products = data?.products ?? [];
  const seller = products[0]?.seller;

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 md:py-16">
      {loading ? <p className="text-[var(--muted)]">Loading creator profile...</p> : error ? <p role="alert" className="text-[var(--accent)]">{error}</p> : (
        <>
          <section className="flex flex-col gap-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:flex-row sm:items-center sm:p-8">
            {seller?.image ? (
              <MarketplaceImage src={getMediaUrl(seller.image)} alt="" width={88} height={88} className="size-[88px] rounded-full object-cover" />
            ) : (
              <span className="grid size-[88px] shrink-0 place-items-center rounded-full bg-[var(--accent)] text-3xl font-bold text-white">{(seller?.storeName ?? seller?.name ?? "C").slice(0, 1).toUpperCase()}</span>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-[.18em] text-[var(--accent)]">Independent creator</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight">{seller?.storeName ?? seller?.name ?? "Creator profile"}</h1>
              {seller?.description ? <p className="mt-3 max-w-2xl whitespace-pre-wrap text-sm leading-6 text-[var(--muted)]">{seller.description}</p> : null}
              <p className="mt-3 text-sm text-[var(--muted)]">{data?.total ?? 0} published products</p>
            </div>
            {seller?.portfolio ? <a href={seller.portfolio} target="_blank" rel="noopener noreferrer" className="brutal-button inline-flex justify-center rounded-lg px-4 py-2.5 text-sm">Portfolio</a> : null}
          </section>
          <div className="mt-10 flex items-end justify-between gap-4">
            <h2 className="text-2xl font-bold">Published products</h2>
            <Link href="/explore" className="text-sm font-medium text-[var(--accent)] hover:underline">Browse marketplace</Link>
          </div>
          {products.length ? <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{products.map((product) => <ProductCard key={product._id} product={product} />)}</div> : <p className="mt-5 rounded-xl border border-[var(--border)] p-8 text-center text-sm text-[var(--muted)]">This creator has no published products yet.</p>}
        </>
      )}
    </main>
  );
}
