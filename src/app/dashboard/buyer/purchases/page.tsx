"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { apiDownload } from "@/lib/api";
import { useApiQuery } from "@/lib/use-api-query";
import type { MarketplaceOrder } from "@/types";

export default function PurchasesPage() {
  const { data, error, loading } = useApiQuery<{ orders: MarketplaceOrder[] }>("/api/orders");
  const orders = data?.orders ?? [];
  const [downloading, setDownloading] = useState<string | null>(null);

  async function downloadProduct(productId: string, fileName: string) {
    setDownloading(productId);
    try {
      await apiDownload(`/api/products/${encodeURIComponent(productId)}/download`, fileName);
    } catch (downloadError) {
      toast.error(downloadError instanceof Error ? downloadError.message : "The download could not be started.");
    } finally {
      setDownloading(null);
    }
  }

  return (
    <div>
      <h1 className="text-4xl font-black">Purchases</h1>
      {loading ? <p className="mt-6 text-[var(--muted)]">Loading orders...</p> : error ? (
        <p role="alert" className="mt-6 text-[var(--accent)]">{error}</p>
      ) : orders.length ? (
        <div className="mt-6 space-y-5">
          {orders.map((order) => (
            <section key={order._id} className="brutal-card overflow-x-auto p-5">
              <div className="mb-4 flex flex-wrap justify-between gap-2">
                <b>Order {order._id.slice(-8).toUpperCase()}</b>
                <span className="text-sm capitalize text-[var(--muted)]">Payment: {order.paymentStatus.replace("_", " ")}</span>
              </div>
              <div className="mb-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--muted)]">
                <span>Placed {new Date(order.createdAt).toLocaleDateString()}</span>
                <span>Total <b className="text-[var(--text)]">${order.total.toFixed(2)}</b></span>
                {order.discount ? <span>Discount <b className="text-[var(--success)]">−${order.discount.toFixed(2)}</b></span> : null}
              </div>
              <table className="w-full text-left">
                <thead><tr className="border-b border-[var(--border)]"><th className="py-3">Product</th><th>Price</th><th>Download</th></tr></thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.productId} className="border-b border-[var(--border)]">
                      <td className="py-3">{item.name}</td>
                      <td>${item.price.toFixed(2)}</td>
                      <td>
                        {order.status === "paid" ? (
                          <button
                            disabled={downloading === item.productId}
                            onClick={() => downloadProduct(item.productId, item.fileName ?? `${item.name}.file`)}
                            className="font-semibold underline disabled:opacity-60"
                          >
                            {downloading === item.productId ? "Preparing..." : "Download"}
                          </button>
                        ) : (
                          <span className="text-sm text-[var(--muted)]">Available after payment</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ))}
        </div>
      ) : <div className="mt-6 brutal-card p-8 text-center"><p className="text-[var(--muted)]">You have no orders yet.</p><Link href="/explore" className="mt-4 inline-block underline">Explore products</Link></div>}
    </div>
  );
}
