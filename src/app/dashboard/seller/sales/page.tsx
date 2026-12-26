"use client";

import { useApiQuery } from "@/lib/use-api-query";
import type { MarketplaceOrder } from "@/types";

type SellerSalesData = { orders: MarketplaceOrder[] };

export default function SellerSalesPage() {
  const { data, error, loading } = useApiQuery<SellerSalesData>("/api/dashboard/seller");
  const orders = data?.orders ?? [];
  const lines = orders.flatMap((order) => order.items.map((item) => ({
    ...item,
    orderId: order._id,
    createdAt: order.createdAt,
  })));

  return (
    <div>
      <h1 className="text-4xl font-black">Sales</h1>
      {error ? <p role="alert" className="mt-4 text-[var(--accent)]">{error}</p> : null}
      {lines.length ? <div className="mt-6 grid gap-5 sm:grid-cols-2">{lines.map((item, index) => <article key={`${item.orderId}-${item.productId}-${index}`} className="brutal-card p-5"><b>{item.name}</b><p className="mt-3 text-sm text-[var(--muted)]">Order {item.orderId.slice(-8).toUpperCase()} · {new Date(item.createdAt).toLocaleDateString()}</p><p className="mt-2 text-2xl font-black">${item.price.toFixed(2)}</p></article>)}</div> : <p className="mt-6 text-[var(--muted)]">{loading ? "Loading sales..." : "No completed sales yet."}</p>}
    </div>
  );
}
