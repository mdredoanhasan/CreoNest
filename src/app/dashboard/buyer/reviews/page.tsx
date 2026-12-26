"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useApiQuery } from "@/lib/use-api-query";
import type { MarketplaceReview } from "@/types";

export default function BuyerReviewsPage() {
  const { data, error, loading, refresh } = useApiQuery<{ reviews: MarketplaceReview[] }>("/api/reviews?scope=mine");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const reviews = data?.reviews ?? [];

  async function saveReview(event: React.FormEvent<HTMLFormElement>, reviewId: string) {
    event.preventDefault();
    setSavingId(reviewId);
    const form = new FormData(event.currentTarget);
    try {
      await apiFetch(`/api/reviews/${encodeURIComponent(reviewId)}`, {
        method: "PATCH",
        body: JSON.stringify({ rating: Number(form.get("rating")), comment: String(form.get("comment") ?? "") }),
      });
      setEditingId(null);
      refresh();
      toast.success("Review updated.");
    } catch (requestError) {
      toast.error(requestError instanceof Error ? requestError.message : "Could not update your review.");
    } finally {
      setSavingId(null);
    }
  }

  async function deleteReview(reviewId: string) {
    if (!window.confirm("Remove this review? This action cannot be undone.")) return;
    try {
      await apiFetch(`/api/reviews/${encodeURIComponent(reviewId)}`, { method: "DELETE" });
      refresh();
      toast.success("Review removed.");
    } catch (requestError) {
      toast.error(requestError instanceof Error ? requestError.message : "Could not remove your review.");
    }
  }

  return (
    <div>
      <h1 className="text-4xl font-black">My reviews</h1>
      {loading ? <p className="mt-6 text-[var(--muted)]">Loading reviews...</p> : error ? (
        <p role="alert" className="mt-6 text-[var(--accent)]">{error}</p>
      ) : reviews.length ? reviews.map((review) => (
        <article key={review._id} className="brutal-card mt-5 p-5">
          <div className="flex justify-between gap-3"><b>{review.productName}</b><span className="text-[var(--star)]">{"★".repeat(review.rating)}</span></div>
          {editingId === review._id ? (
            <form onSubmit={(event) => saveReview(event, review._id)} className="mt-4 grid gap-3">
              <label className="text-sm font-medium">Rating
                <select name="rating" required defaultValue={String(review.rating)} className="mt-2 h-10 w-full border-2 border-[var(--ink)] bg-[var(--card)] px-3">
                  {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} stars</option>)}
                </select>
              </label>
              <label className="text-sm font-medium">Review
                <textarea name="comment" required minLength={3} maxLength={2000} defaultValue={review.comment} className="mt-2 min-h-24 w-full border-2 border-[var(--ink)] bg-[var(--card)] p-3" />
              </label>
              <div className="flex gap-3">
                <button disabled={savingId === review._id} className="brutal-button px-4 py-2 disabled:opacity-50">{savingId === review._id ? "Saving..." : "Save changes"}</button>
                <button type="button" onClick={() => setEditingId(null)} className="px-3 py-2 underline">Cancel</button>
              </div>
            </form>
          ) : (
            <>
              <p className="mt-3">{review.comment}</p>
              <div className="mt-4 flex flex-wrap gap-4">
                <Link href={`/products/${review.productId}`} className="font-semibold underline">View product</Link>
                <button type="button" onClick={() => setEditingId(review._id)} className="font-semibold underline">Edit</button>
                <button type="button" onClick={() => deleteReview(review._id)} className="font-semibold text-red-500 underline">Remove</button>
              </div>
            </>
          )}
        </article>
      )) : <p className="mt-6 text-[var(--muted)]">You haven’t submitted any reviews yet.</p>}
    </div>
  );
}
