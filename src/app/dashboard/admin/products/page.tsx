"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Archive, Check, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useApiQuery } from "@/lib/use-api-query";
import { MarketplaceImage } from "@/components/shared/marketplace-image";
import { getMediaUrl } from "@/lib/media";
import type { Product } from "@/types";

export default function AdminProductsPage() {
  const { data, error, loading, refresh } = useApiQuery<{ items: Product[] }>("/api/admin/products");
  const [moderationStatuses, setModerationStatuses] = useState<Record<string, NonNullable<Product["status"]>>>({});
  const [updatingProducts, setUpdatingProducts] = useState<Set<string>>(() => new Set());
  const products = data?.items ?? [];

  async function setStatus(product: Product, status: NonNullable<Product["status"]>) {
    const rejectionReason = status === "rejected" ? window.prompt("Enter a reason for rejecting this product.")?.trim() : undefined;
    if (status === "rejected" && !rejectionReason) return;
    setUpdatingProducts((current) => new Set(current).add(product._id));
    try {
      await apiFetch(`/api/products/${encodeURIComponent(product._id)}`, {
        method: "PATCH",
        body: JSON.stringify({ status, ...(rejectionReason ? { rejectionReason } : {}) }),
      });
      setModerationStatuses((current) => ({ ...current, [product._id]: status }));
      toast.success(`Product ${status}.`);
      refresh();
    } catch (requestError) {
      toast.error(requestError instanceof Error ? requestError.message : "Product status could not be updated.");
    } finally {
      setUpdatingProducts((current) => {
        const next = new Set(current);
        next.delete(product._id);
        return next;
      });
    }
  }

  return (
    <div>
      <p className="text-sm font-semibold uppercase tracking-[.18em] text-[var(--accent)]">Review queue</p>
      <h1 className="mt-2 text-4xl font-black">Product moderation</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">Review product details and choose a clear moderation action.</p>
      {error ? <p role="alert" className="mt-4 text-[var(--accent)]">{error}</p> : null}
      <div className="mt-6 grid gap-4">
        {products.map((product) => {
          const status = moderationStatuses[product._id] ?? product.status;
          const isUpdating = updatingProducts.has(product._id);

          return (
            <article key={product._id} className="brutal-card flex flex-col gap-4 p-4 sm:flex-row sm:gap-5 sm:p-5">
            <div className="relative aspect-[16/9] shrink-0 overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface-2)] sm:aspect-square sm:w-36">
              <MarketplaceImage src={getMediaUrl(product.thumbnail)} alt={product.name} fill sizes="(max-width: 640px) 100vw, 144px" className="object-cover" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h2 className="text-lg font-bold leading-snug">{product.name}</h2>
                <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
                  status === "pending"
                    ? "border-amber-500/30 bg-amber-500/10 text-amber-500"
                    : status === "approved"
                      ? "border-[var(--success)]/30 bg-[var(--success)]/10 text-[var(--success)]"
                      : status === "rejected"
                        ? "border-[var(--accent)]/30 bg-[var(--accent)]/10 text-[var(--accent)]"
                        : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)]"
                }`}>{status}</span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--muted)]">
                <span>{product.category}</span>
                <span aria-hidden="true" className="text-[var(--border)]">•</span>
                <span>by {product.sellerName}</span>
                <span aria-hidden="true" className="text-[var(--border)]">•</span>
                <span className="font-semibold text-[var(--text)]">${product.discountPrice ?? product.price}</span>
              </div>
              {product.shortDescription ? <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{product.shortDescription}</p> : null}
              {product.rejectionReason ? <p className="mt-3 rounded-lg border border-[var(--accent)]/25 bg-[var(--accent)]/5 px-3 py-2 text-sm text-[var(--accent)]">Rejection reason: {product.rejectionReason}</p> : null}
              <div className="mt-5 flex flex-wrap gap-3 border-t border-[var(--border)] pt-4">
                <button
                  type="button"
                  disabled={status === "approved" || isUpdating}
                  onClick={() => setStatus(product, "approved")}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[var(--success)] px-4 py-2.5 text-sm font-bold text-[#102315] shadow-sm transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--success)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Check size={17} strokeWidth={2.5} /> Approve product
                </button>
                <button
                  type="button"
                  disabled={status === "rejected" || isUpdating}
                  onClick={() => setStatus(product, "rejected")}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[var(--accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <X size={17} strokeWidth={2.5} /> Reject product
                </button>
                <button
                  type="button"
                  disabled={isUpdating}
                  onClick={() => setStatus(product, "archived")}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2.5 text-sm font-semibold text-[var(--muted)] transition hover:border-[var(--text)] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Archive size={16} /> Archive
                </button>
              </div>
            </div>
            </article>
          );
        })}
        {!loading && !products.length ? <p className="text-[var(--muted)]">No products require moderation.</p> : null}
        {loading ? <p className="text-[var(--muted)]">Loading products...</p> : null}
      </div>
    </div>
  );
}
