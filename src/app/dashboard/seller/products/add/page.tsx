"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useApiQuery } from "@/lib/use-api-query";

type CategoryList = { categories: Array<{ name: string }> };

export default function AddSellerProductPage() {
  const router = useRouter();
  const { data: categories, error: categoriesError, loading: categoriesLoading } = useApiQuery<CategoryList>("/api/categories");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await apiFetch("/api/products", {
        method: "POST",
        body: new FormData(event.currentTarget),
      });
      toast.success("Product submitted for review.");
      router.push("/dashboard/seller/products");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Product submission failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h1 className="text-4xl font-black">Add product</h1>
      <form onSubmit={submit} className="brutal-card mt-6 grid max-w-3xl gap-4 p-6 sm:grid-cols-2">
        <input name="name" required maxLength={120} placeholder="Product name" className="h-12 border-2 border-[var(--ink)] px-3" />
        <label className="sr-only" htmlFor="product-category">Category</label>
        <select id="product-category" name="category" required defaultValue="" disabled={categoriesLoading || Boolean(categoriesError)} className="h-12 border-2 border-[var(--ink)] px-3">
          <option value="" disabled>Select a category</option>
          {categories?.categories.map(({ name }) => <option key={name} value={name}>{name}</option>)}
        </select>
        {categoriesError ? <p role="alert" className="text-sm text-[var(--accent)] sm:col-span-2">{categoriesError}</p> : null}
        <input name="price" required type="number" min="0.01" step="0.01" placeholder="Price" className="h-12 border-2 border-[var(--ink)] px-3" />
        <input name="discountPrice" type="number" min="0.01" step="0.01" placeholder="Discount price (optional)" className="h-12 border-2 border-[var(--ink)] px-3" />
        <select name="licenseType" required defaultValue="Personal Use" className="h-12 border-2 border-[var(--ink)] px-3"><option>Personal Use</option><option>Commercial Use</option></select>
        <textarea name="shortDescription" required maxLength={250} placeholder="Short description" className="h-24 border-2 border-[var(--ink)] p-3 sm:col-span-2" />
        <textarea name="fullDescription" maxLength={10000} placeholder="Full product description" className="h-32 border-2 border-[var(--ink)] p-3 sm:col-span-2" />
        <input name="tags" maxLength={400} placeholder="Tags, separated by commas" className="h-12 border-2 border-[var(--ink)] px-3 sm:col-span-2" />
        <input name="livePreviewUrl" type="url" placeholder="Live preview URL" className="h-12 border-2 border-[var(--ink)] px-3 sm:col-span-2" />
        <label className="sm:col-span-2">Thumbnail image (max 5 MB)<input name="thumbnail" required type="file" accept="image/*" className="mt-2 block" /></label>
        <label className="sm:col-span-2">Additional preview images (up to 5, 5 MB each)<input name="previewImages" type="file" accept="image/*" multiple className="mt-2 block" /></label>
        <label className="sm:col-span-2">Digital product file (up to 100 MB)<input name="digitalFile" required type="file" className="mt-2 block" /></label>
        {error ? <p role="alert" className="text-sm text-[var(--accent)] sm:col-span-2">{error}</p> : null}
        <button disabled={submitting} className="brutal-button py-3 disabled:opacity-60 sm:col-span-2">{submitting ? "Uploading..." : "Submit for review"}</button>
      </form>
    </div>
  );
}
