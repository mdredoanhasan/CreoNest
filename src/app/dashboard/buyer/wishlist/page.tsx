"use client";

import { ProductCard } from "@/components/products/product-card";
import { useApiQuery } from "@/lib/use-api-query";
import type { Product } from "@/types";

export default function WishlistPage() {
  const { data, error, loading } = useApiQuery<{ products: Product[] }>("/api/wishlist");
  const products = data?.products ?? [];

  return (
    <div>
      <h1 className="text-4xl font-black">Wishlist</h1>
      {loading ? <p className="mt-6 text-[var(--muted)]">Loading wishlist...</p> : error ? (
        <p role="alert" className="mt-6 text-[var(--accent)]">{error}</p>
      ) : products.length ? (
        <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => <ProductCard key={product._id} product={product} />)}
        </div>
      ) : <p className="mt-6 text-[var(--muted)]">Your wishlist is empty.</p>}
    </div>
  );
}
