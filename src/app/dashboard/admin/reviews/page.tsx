"use client";

import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useApiQuery } from "@/lib/use-api-query";
import type { MarketplaceReview } from "@/types";

export default function AdminReviewsPage() {
  const { data, error, loading, refresh } = useApiQuery<{ items: MarketplaceReview[] }>("/api/admin/reviews");

  async function removeReview(reviewId: string) {
    const reason = window.prompt("Enter a reason for removing this review.")?.trim();
    if (!reason) return;
    try {
      await apiFetch("/api/admin/reviews", { method: "PATCH", body: JSON.stringify({ id: reviewId, status: "removed", reason }) });
      toast.success("Review removed.");
      refresh();
    } catch (requestError) {
      toast.error(requestError instanceof Error ? requestError.message : "Review could not be removed.");
    }
  }

  return (
    <div>
      <h1 className="text-4xl font-black">Review moderation</h1>
      {error ? <p role="alert" className="mt-4 text-[var(--accent)]">{error}</p> : null}
      {data?.items.map((review) => <article key={review._id} className="brutal-card mt-5 p-5"><div className="flex justify-between gap-4"><b>{review.productName}</b><span className="text-[var(--star)]">{"★".repeat(review.rating)}</span></div><p className="mt-2 text-sm text-[var(--muted)]">by {review.userName}</p><p className="mt-3">{review.comment}</p>{review.moderationReason ? <p className="mt-2 text-sm text-[var(--accent)]">Removal reason: {review.moderationReason}</p> : null}<div className="mt-4 flex items-center gap-4"><span className="capitalize">{review.status}</span>{review.status === "published" ? <button onClick={() => removeReview(review._id)} className="underline">Remove review</button> : null}</div></article>)}
      {!loading && !data?.items.length ? <p className="mt-6 text-[var(--muted)]">No reviews found.</p> : null}
      {loading ? <p className="mt-6 text-[var(--muted)]">Loading reviews...</p> : null}
    </div>
  );
}
