"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Heart, ShieldCheck, ShoppingCart, X } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { getMediaUrl } from "@/lib/media";
import { useApiQuery } from "@/lib/use-api-query";
import type { MarketplaceReview, Product } from "@/types";
import { MarketplaceImage } from "@/components/shared/marketplace-image";

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [previewOpen, setPreviewOpen] = useState(false);
  const [device, setDevice] = useState("desktop");
  const [reviewError, setReviewError] = useState("");
  const { data: session } = authClient.useSession();
  const { data, error, loading } = useApiQuery<{ product: Product }>(
    `/api/products/${encodeURIComponent(params.id)}`,
    { authenticated: false },
  );
  const { data: reviewData, error: reviewLoadError, refresh: refreshReviews } =
    useApiQuery<{ reviews: MarketplaceReview[] }>(
      `/api/reviews?productId=${encodeURIComponent(params.id)}`,
      { authenticated: false },
    );
  const product = data?.product;

  useEffect(() => {
    if (!previewOpen) return;
    function closePreview(event: KeyboardEvent) {
      if (event.key === "Escape") setPreviewOpen(false);
    }
    window.addEventListener("keydown", closePreview);
    return () => window.removeEventListener("keydown", closePreview);
  }, [previewOpen]);

  async function addToCart(buyNow = false) {
    if (!product?.isPurchasable) {
      toast.info("This product needs its digital file uploaded before it can be purchased.");
      return;
    }
    if (!session) {
      toast.info("Please sign in to continue.");
      router.push(`/login?redirect=${encodeURIComponent(`/products/${params.id}`)}`);
      return;
    }
    try {
      await apiFetch("/api/cart", {
        method: "POST",
        body: JSON.stringify({ productId: params.id }),
      });
      toast.success("Added to your cart.");
      if (buyNow) router.push("/checkout");
    } catch (requestError) {
      toast.error(requestError instanceof Error ? requestError.message : "Could not add this product.");
    }
  }

  async function addToWishlist() {
    if (!session) {
      router.push(`/login?redirect=${encodeURIComponent(`/products/${params.id}`)}`);
      return;
    }
    try {
      await apiFetch("/api/wishlist", {
        method: "POST",
        body: JSON.stringify({ productId: params.id }),
      });
      toast.success("Saved to your wishlist.");
    } catch (requestError) {
      toast.error(requestError instanceof Error ? requestError.message : "Could not save this product.");
    }
  }

  async function submitReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setReviewError("");
    try {
      await apiFetch("/api/reviews", {
        method: "POST",
        body: JSON.stringify({
          productId: params.id,
          rating: Number(form.get("rating")),
          comment: String(form.get("comment") ?? ""),
        }),
      });
      event.currentTarget.reset();
      refreshReviews();
      toast.success("Your review was saved.");
    } catch (requestError) {
      setReviewError(requestError instanceof Error ? requestError.message : "Could not save your review.");
    }
  }

  if (loading) return <p className="mx-auto max-w-7xl px-4 py-16 text-[var(--muted)]">Loading product...</p>;
  if (error || !product) {
    return <div className="mx-auto max-w-7xl px-4 py-16"><p role="alert" className="text-[var(--accent)]">{error ?? "Product not found."}</p><Link href="/explore" className="mt-4 inline-block underline">Back to products</Link></div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:py-16">
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-xl">
            <MarketplaceImage src={getMediaUrl(product.thumbnail)} alt={product.name} fill sizes="70vw" className="object-cover transition-transform duration-500 hover:scale-[1.02]" />
          </div>
          {product.previewImages?.length ? (
            <div className="mt-4 grid grid-cols-4 gap-3">
              {product.previewImages.map((image, index) => (
                <div key={image} className="relative aspect-[4/3] overflow-hidden rounded-lg border border-[var(--border)]">
                  <MarketplaceImage src={getMediaUrl(image)} alt={`${product.name} preview ${index + 1}`} fill className="object-cover" />
                </div>
              ))}
            </div>
          ) : null}
          <section className="mt-10 border-b border-[var(--border)] pb-8">
            <h2 className="text-xl font-semibold">Description</h2>
            <p className="mt-4 max-w-3xl whitespace-pre-wrap leading-7 text-[var(--muted)]">{product.description || product.shortDescription}</p>
            <div className="mt-5 flex flex-wrap gap-2 text-sm text-[var(--muted)]">
              <span>{product.fileType}</span>
              {product.fileSize ? <span>· {product.fileSize}</span> : null}
              {product.tags?.map((tag) => <span key={tag}>· {tag}</span>)}
            </div>
          </section>
          <section className="mt-8">
            <h2 className="text-xl font-semibold">Reviews</h2>
            {reviewLoadError ? <p role="alert" className="mt-3 text-sm text-[var(--accent)]">{reviewLoadError}</p> : null}
            {reviewData?.reviews.length ? reviewData.reviews.map((review) => (
              <article key={review._id} className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <div className="flex items-center justify-between gap-4"><b>{review.userName}</b><span className="text-[var(--star)]">{"★".repeat(review.rating)}</span></div>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{review.comment}</p>
              </article>
            )) : <p className="mt-3 text-sm text-[var(--muted)]">No reviews yet.</p>}
            {session?.user.role === "buyer" ? (
              <form onSubmit={submitReview} className="mt-5 grid gap-3 rounded-xl border border-[var(--border)] p-4">
                <label className="text-sm font-medium">Rating
                  <select name="rating" required defaultValue="5" className="mt-2 h-10 w-full rounded-md border border-[var(--border)] bg-[var(--background)] px-3">
                    {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} stars</option>)}
                  </select>
                </label>
                <label className="text-sm font-medium">Your review
                  <textarea name="comment" required maxLength={2000} className="mt-2 min-h-24 w-full rounded-md border border-[var(--border)] bg-[var(--background)] p-3" />
                </label>
                {reviewError ? <p role="alert" className="text-sm text-[var(--accent)]">{reviewError}</p> : null}
                <button className="brutal-button rounded-lg px-4 py-2.5">Submit review</button>
              </form>
            ) : null}
          </section>
        </div>
        <aside className="h-fit rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xl lg:sticky lg:top-24">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-xs font-medium text-[var(--muted)]"><ShieldCheck className="text-[var(--success)]" size={14} />{product.licenseType}</span>
          <h1 className="mt-5 text-3xl font-bold tracking-tight">{product.name}</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            by {product.sellerId ? <Link href={`/creators/${encodeURIComponent(product.sellerId)}`} className="font-medium text-[var(--text)] hover:text-[var(--accent)]">{product.seller?.storeName ?? product.sellerName}</Link> : product.sellerName}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--muted)]">
            <span className="text-[var(--star)]" aria-label={`Rated ${product.averageRating?.toFixed(1) ?? "0"} out of 5`}>{"★".repeat(Math.round(product.averageRating ?? 0))}</span>
            <span>{product.reviewCount ? `${product.averageRating?.toFixed(1)} (${product.reviewCount} reviews)` : "No reviews yet"}</span>
            {product.updatedAt && Number.isFinite(Date.parse(product.updatedAt)) ? <span>Updated {new Date(product.updatedAt).toISOString().slice(0, 10)}</span> : null}
          </div>
          <div className="mt-6 border-b border-[var(--border)] pb-6 text-3xl font-bold text-[var(--accent)]">
            ${product.discountPrice ?? product.price}
            {product.discountPrice ? <s className="ml-1 text-base font-normal text-[var(--muted)]">${product.price}</s> : null}
          </div>
          {product.isPurchasable ? <>
            <button onClick={() => addToCart(true)} className="brutal-button mt-6 w-full rounded-lg py-3">Buy Now</button>
            <button onClick={() => addToCart()} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-transparent py-3 text-sm font-semibold transition hover:border-[var(--accent)] hover:text-[var(--accent)]"><ShoppingCart size={18} />Add to cart</button>
          </> : <p className="mt-6 rounded-lg border border-[var(--border)] p-3 text-sm text-[var(--muted)]">Digital download is not available for this catalog item yet.</p>}
          <button onClick={addToWishlist} className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg py-3 text-sm font-medium text-[var(--muted)] transition hover:text-[var(--accent)]"><Heart size={17} />Add to wishlist</button>
          {product.livePreviewUrl ? <button onClick={() => setPreviewOpen(true)} className="mt-2 w-full rounded-lg border border-[var(--border)] py-3 text-sm font-medium transition hover:border-[var(--accent)] hover:text-[var(--accent)]">Live Preview</button> : null}
        </aside>
      </div>
      {previewOpen && product.livePreviewUrl ? (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[80] bg-black/75 p-4 backdrop-blur-sm">
          <div className="mx-auto flex h-full max-w-6xl flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border)] p-3">
              <div className="flex gap-2">{["desktop", "tablet", "mobile"].map((item) => <button key={item} onClick={() => setDevice(item)} className={`rounded-md border px-3 py-1.5 text-sm ${device === item ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]"}`}>{item}</button>)}</div>
              <button onClick={() => setPreviewOpen(false)} aria-label="Close preview" className="grid size-9 place-items-center rounded-lg border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]"><X size={18} /></button>
            </div>
            <iframe title="Live preview" src={product.livePreviewUrl} className={`mx-auto h-full border-0 ${device === "mobile" ? "w-[390px]" : device === "tablet" ? "w-[768px]" : "w-full"}`} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
