"use client";

import { useState } from "react";
import { useApiQuery } from "@/lib/use-api-query";
import type { MarketplaceReview } from "@/types";

export default function SellerReviewsPage() {
  const { data, error, loading } = useApiQuery<{ reviews: MarketplaceReview[] }>("/api/dashboard/seller");
  const [rating, setRating] = useState("");
  const [query, setQuery] = useState("");
  const reviews = data?.reviews ?? [];
  const filteredReviews = reviews.filter((review) => {
    const matchesQuery = `${review.productName} ${review.userName} ${review.comment}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (!rating || review.rating === Number(rating));
  });

  return (
    <div>
      <h1 className="text-4xl font-black">Product reviews</h1>
      {error ? <p role="alert" className="mt-4 text-[var(--accent)]">{error}</p> : null}
      <div className="mt-5 flex flex-wrap gap-3">
        <label className="sr-only" htmlFor="seller-review-search">Search reviews</label>
        <input id="seller-review-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search reviews" className="h-11 border-2 border-[var(--ink)] bg-[var(--card)] px-3" />
        <select aria-label="Filter by rating" value={rating} onChange={(event) => setRating(event.target.value)} className="h-11 border-2 border-[var(--ink)] bg-[var(--card)] px-3"><option value="">All ratings</option>{[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} stars</option>)}</select>
      </div>
      {filteredReviews.map((review) => <article key={review._id} className="brutal-card mt-5 p-5"><div className="flex justify-between gap-4"><b>{review.productName}</b><span className="text-[var(--star)]">{"★".repeat(review.rating)}</span></div><p className="mt-2 text-sm text-[var(--muted)]">by {review.userName}</p><p className="mt-3">{review.comment}</p></article>)}
      {!loading && !filteredReviews.length ? <p className="mt-6 text-[var(--muted)]">{reviews.length ? "No reviews match these filters." : "No reviews on your products yet."}</p> : null}
      {loading ? <p className="mt-6 text-[var(--muted)]">Loading reviews...</p> : null}
    </div>
  );
}
