"use client";

import Link from "next/link";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useApiQuery } from "@/lib/use-api-query";
import type { Product } from "@/types";

export default function SellerProductsPage() {
  const { data, error, loading, refresh } = useApiQuery<{ products: Product[] }>("/api/dashboard/seller");
  const products = data?.products ?? [];

  async function deleteProduct(product: Product) {
    if (!window.confirm(`Delete "${product.name}"?`)) return;
    try {
      await apiFetch(`/api/products/${encodeURIComponent(product._id)}`, { method: "DELETE" });
      toast.success("Product archived.");
      refresh();
    } catch (requestError) {
      toast.error(requestError instanceof Error ? requestError.message : "Product could not be deleted.");
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between"><h1 className="text-4xl font-black">My products</h1><Link href="/dashboard/seller/products/add" className="brutal-button px-4 py-2">Add product</Link></div>
      {error ? <p role="alert" className="mt-4 text-[var(--accent)]">{error}</p> : null}
      <div className="brutal-card mt-6 overflow-x-auto">
        <table className="w-full text-left">
          <thead><tr className="border-b-2 border-[var(--ink)]"><th className="p-4">Product</th><th>Category</th><th>Price</th><th>Sales</th><th>Rating</th><th>Status</th><th>Updated</th><th>Actions</th></tr></thead>
          <tbody>
            {products.map((product) => (
              <tr key={product._id} className="border-b border-[var(--ink)]">
                <td className="p-4 font-black">{product.name}</td><td>{product.category}</td><td>${product.discountPrice ?? product.price}</td><td>{product.totalSales ?? 0}</td><td>{product.reviewCount ? `${product.averageRating?.toFixed(1)} (${product.reviewCount})` : "New"}</td><td className="capitalize">{product.status}{product.rejectionReason ? <p className="mt-1 max-w-xs text-xs normal-case text-[var(--accent)]">{product.rejectionReason}</p> : null}</td><td>{product.updatedAt ? new Date(product.updatedAt).toISOString().slice(0, 10) : "—"}</td>
                <td className="space-y-2 p-2"><Link href={`/dashboard/seller/products/${encodeURIComponent(product._id)}/edit`} className="block underline">Edit</Link>{product.status === "approved" ? <Link href={`/products/${encodeURIComponent(product._id)}`} className="block underline">View</Link> : null}{product.status !== "archived" ? <button onClick={() => deleteProduct(product)} className="underline">Archive</button> : <span className="text-[var(--muted)]">Archived</span>}</td>
              </tr>
            ))}
            {!loading && !products.length ? <tr><td className="p-4 text-[var(--muted)]" colSpan={8}>You haven’t submitted any products yet.</td></tr> : null}
            {loading ? <tr><td className="p-4 text-[var(--muted)]" colSpan={8}>Loading products...</td></tr> : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
