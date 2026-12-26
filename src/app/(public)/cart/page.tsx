"use client";

import Link from "next/link";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { getMediaUrl } from "@/lib/media";
import { useApiQuery } from "@/lib/use-api-query";
import type { CartItem } from "@/types";
import { MarketplaceImage } from "@/components/shared/marketplace-image";

export default function CartPage() {
  const { data, error, loading, refresh } = useApiQuery<{ items: CartItem[] }>("/api/cart");
  const items = data?.items ?? [];
  const subtotal = items.reduce((total, item) => total + (item.product.discountPrice ?? item.product.price), 0);

  async function removeItem(productId: string) {
    try {
      await apiFetch(`/api/cart?productId=${encodeURIComponent(productId)}`, { method: "DELETE" });
      refresh();
    } catch (requestError) {
      toast.error(requestError instanceof Error ? requestError.message : "Could not update your cart.");
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-5xl font-black">Your cart</h1>
      {loading ? <p className="mt-8 text-[var(--muted)]">Loading cart...</p> : error ? (
        <p role="alert" className="mt-8 text-[var(--accent)]">{error}</p>
      ) : items.length ? (
        <div className="mt-8 grid gap-8 md:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            {items.map(({ product, productId }) => (
              <article key={productId} className="brutal-card flex items-center gap-5 p-5">
                <div className="relative size-20 shrink-0 overflow-hidden rounded-lg">
                  <MarketplaceImage src={getMediaUrl(product.thumbnail)} alt="" fill sizes="80px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-semibold">{product.name}</h2>
                  <p className="text-sm text-[var(--muted)]">{product.licenseType}</p>
                </div>
                <span className="font-semibold">${product.discountPrice ?? product.price}</span>
                <button onClick={() => removeItem(productId)} aria-label={`Remove ${product.name}`} className="text-sm text-[var(--muted)] hover:text-[var(--accent)]">Remove</button>
              </article>
            ))}
          </div>
          <aside className="h-fit border-2 border-[var(--ink)] p-5 shadow-[4px_4px_0_var(--ink)]">
            <h2 className="text-xl font-black">Summary</h2>
            <div className="mt-4 flex justify-between"><span>Subtotal</span><b>${subtotal.toFixed(2)}</b></div>
            <div className="mt-4 flex justify-between border-t-2 border-[var(--ink)] pt-4"><b>Total</b><b>${subtotal.toFixed(2)}</b></div>
            <Link href="/checkout" className="brutal-button mt-6 block py-3 text-center">Checkout</Link>
          </aside>
        </div>
      ) : (
        <div className="brutal-card mt-8 p-10 text-center">
          <p className="text-[var(--muted)]">Your cart is empty.</p>
          <Link href="/explore" className="brutal-button mt-5 inline-block px-5 py-3">Explore products</Link>
        </div>
      )}
    </div>
  );
}
