"use client";

import Link from "next/link";
import { Heart, Star } from "lucide-react";
import type { Product } from "@/types";
import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { getMediaUrl } from "@/lib/media";
import { useApiQuery } from "@/lib/use-api-query";
import { MarketplaceImage } from "@/components/shared/marketplace-image";

export function ProductCard({ product, rank }: { product: Product; rank?: number }) {
  const [wishlisted, setWishlisted] = useState(false);
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const { data: wishlistStatus, refresh: refreshWishlist } = useApiQuery<{ saved: boolean }>(
    session ? `/api/wishlist?productId=${encodeURIComponent(product._id)}` : "",
  );
  const price = product.discountPrice ?? product.price;
  const isWishlisted = session ? (wishlistStatus?.saved ?? wishlisted) : false;

  async function toggleWishlist() {
    if (!session) {
      router.push(`/login?redirect=${encodeURIComponent(`/products/${product._id}`)}`);
      return;
    }
    try {
      await apiFetch(`/api/wishlist${isWishlisted ? `?productId=${encodeURIComponent(product._id)}` : ""}`, {
        method: isWishlisted ? "DELETE" : "POST",
        ...(isWishlisted ? {} : { body: JSON.stringify({ productId: product._id }) }),
      });
      setWishlisted(!isWishlisted);
      refreshWishlist();
      toast.success(isWishlisted ? "Removed from wishlist" : "Saved to wishlist");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Wishlist could not be updated.");
    }
  }

  return (
    <article className="brutal-card group relative flex h-full flex-col overflow-hidden">
      {rank ? <span className="absolute -left-1 top-0 z-10 text-7xl font-black leading-none text-white/20">#{rank}</span> : null}
      <Link href={`/products/${product._id}`} className="relative aspect-[4/3] overflow-hidden">
        <MarketplaceImage src={getMediaUrl(product.thumbnail)} alt={product.name} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-[1.045]" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/20" />
        <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/50 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">{product.category}</span>
        <span className="absolute bottom-3 left-3 rounded-full border border-white/15 bg-[var(--accent)] px-3 py-1.5 text-sm font-semibold text-white shadow-lg">${price}</span>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <div><h3 className="text-base font-semibold leading-6">{product.name}</h3><p className="mt-1 text-xs text-[var(--muted)]">by {product.sellerName} <span className="px-1">·</span> {product.fileType}</p></div>
          <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-[var(--muted)]"><Star size={14} fill="var(--star)" stroke="var(--star)" /> {product.reviewCount ? product.averageRating?.toFixed(1) : "New"}</span>
        </div>
        <span className="mt-2 w-fit rounded-full border border-[var(--border)] px-2 py-1 text-[10px] text-[var(--muted)]">{product.licenseType ?? "License details on product page"}</span>
        <div className="mt-auto flex translate-y-2 items-center justify-between pt-4 opacity-0 transition-[opacity,transform] duration-[180ms] group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
          <span className="text-sm font-semibold text-[var(--accent)]">${price}{product.discountPrice ? <s className="ml-1 text-xs font-normal text-[var(--muted)]">${product.price}</s> : null}</span>
          <div className="flex gap-2">
            <button aria-label="Toggle wishlist" onClick={toggleWishlist} className={`grid size-9 place-items-center rounded-lg border border-[var(--border)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] ${isWishlisted ? "text-[var(--accent)]" : "text-[var(--muted)]"}`}><Heart size={16} fill={isWishlisted ? "currentColor" : "none"} /></button>
          </div>
        </div>
      </div>
    </article>
  );
}
