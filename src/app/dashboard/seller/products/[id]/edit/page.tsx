"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useApiQuery } from "@/lib/use-api-query";
import type { Product } from "@/types";

type SellerProducts = { products: Product[] };
type CategoryList = { categories: Array<{ name: string }> };

export default function EditSellerProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, error, loading, refresh } = useApiQuery<SellerProducts>("/api/dashboard/seller");
  const { data: categories, error: categoryError, loading: categoriesLoading } = useApiQuery<CategoryList>("/api/categories");
  const [saving, setSaving] = useState(false);
  const product = data?.products.find((item) => item._id === id);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!product) return;
    const form = new FormData(event.currentTarget);
    const tags = String(form.get("tags") ?? "").split(",").map((tag) => tag.trim()).filter(Boolean);
    const discountPrice = String(form.get("discountPrice") ?? "").trim();
    setSaving(true);
    try {
      await apiFetch(`/api/products/${encodeURIComponent(product._id)}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: String(form.get("name") ?? ""),
          category: String(form.get("category") ?? ""),
          shortDescription: String(form.get("shortDescription") ?? ""),
          fullDescription: String(form.get("fullDescription") ?? ""),
          price: Number(form.get("price")),
          ...(discountPrice ? { discountPrice: Number(discountPrice) } : {}),
          tags,
          licenseType: form.get("licenseType") === "Commercial Use" ? "commercial" : "personal",
          livePreviewUrl: String(form.get("livePreviewUrl") ?? ""),
        }),
      });
      toast.success("Product updated and submitted for review.");
      refresh();
      router.push("/dashboard/seller/products");
    } catch (requestError) {
      toast.error(requestError instanceof Error ? requestError.message : "Product could not be updated.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-[var(--muted)]">Loading product...</p>;
  if (error) return <p role="alert" className="text-[var(--accent)]">{error}</p>;
  if (!product) return <p className="text-[var(--muted)]">Product not found in your seller account.</p>;

  return (
    <div>
      <h1 className="text-4xl font-black">Edit product</h1>
      {categoryError ? <p role="alert" className="mt-4 text-sm text-[var(--accent)]">{categoryError}</p> : null}
      <form onSubmit={save} className="brutal-card mt-6 grid max-w-3xl gap-4 p-6 sm:grid-cols-2">
        <label>Name<input name="name" required minLength={2} maxLength={120} defaultValue={product.name} className="mt-2 h-11 w-full border-2 border-[var(--ink)] px-3" /></label>
        <label>Category<select name="category" required defaultValue={product.category} disabled={categoriesLoading || Boolean(categoryError)} className="mt-2 h-11 w-full border-2 border-[var(--ink)] px-3">{categories?.categories.map(({ name }) => <option key={name} value={name}>{name}</option>)}</select></label>
        <label>Price<input name="price" required type="number" min="0.01" step="0.01" defaultValue={product.price} className="mt-2 h-11 w-full border-2 border-[var(--ink)] px-3" /></label>
        <label>Discount price<input name="discountPrice" type="number" min="0.01" step="0.01" defaultValue={product.discountPrice ?? ""} className="mt-2 h-11 w-full border-2 border-[var(--ink)] px-3" /></label>
        <label>License<select name="licenseType" defaultValue={product.licenseType ?? "Personal Use"} className="mt-2 h-11 w-full border-2 border-[var(--ink)] px-3"><option>Personal Use</option><option>Commercial Use</option></select></label>
        <label>Tags (comma-separated)<input name="tags" defaultValue={product.tags?.join(", ") ?? ""} maxLength={400} className="mt-2 h-11 w-full border-2 border-[var(--ink)] px-3" /></label>
        <label className="sm:col-span-2">Short description<textarea name="shortDescription" required minLength={5} maxLength={250} defaultValue={product.shortDescription ?? ""} className="mt-2 min-h-20 w-full border-2 border-[var(--ink)] p-3" /></label>
        <label className="sm:col-span-2">Full description<textarea name="fullDescription" maxLength={10000} defaultValue={product.description ?? ""} className="mt-2 min-h-32 w-full border-2 border-[var(--ink)] p-3" /></label>
        <label className="sm:col-span-2">Live preview URL<input name="livePreviewUrl" type="url" defaultValue={product.livePreviewUrl ?? ""} className="mt-2 h-11 w-full border-2 border-[var(--ink)] px-3" /></label>
        <p className="text-sm text-[var(--muted)] sm:col-span-2">Thumbnail and digital file are not replaced by this form.</p>
        <button disabled={saving} className="brutal-button py-3 disabled:opacity-50 sm:col-span-2">{saving ? "Saving..." : "Save changes"}</button>
      </form>
    </div>
  );
}
