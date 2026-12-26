"use client";

import { useState } from "react";
import { useApiQuery } from "@/lib/use-api-query";
import type { MarketplaceOrder } from "@/types";

type AdminOrder = MarketplaceOrder & { buyerEmail?: string };

export default function AdminOrdersPage() {
  const { data, error, loading } = useApiQuery<{ items: AdminOrder[] }>("/api/admin/orders");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const orders = data?.items ?? [];
  const filteredOrders = orders.filter((order) => {
    const matchesSearch = `${order._id} ${order.buyerEmail ?? ""} ${order.items.map((item) => item.name).join(" ")}`.toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (!status || order.paymentStatus === status);
  });

  return (
    <div>
      <h1 className="text-4xl font-black">Orders</h1>
      {error ? <p role="alert" className="mt-4 text-[var(--accent)]">{error}</p> : null}
      <div className="mt-6 flex flex-wrap gap-3">
        <label className="sr-only" htmlFor="admin-order-search">Search orders</label>
        <input id="admin-order-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search order, buyer or product" className="h-11 min-w-64 border-2 border-[var(--ink)] bg-[var(--card)] px-3" />
        <select aria-label="Filter payment status" value={status} onChange={(event) => setStatus(event.target.value)} className="h-11 border-2 border-[var(--ink)] bg-[var(--card)] px-3"><option value="">All statuses</option><option value="pending">Pending</option><option value="paid">Paid</option><option value="failed">Failed</option><option value="expired">Expired</option></select>
      </div>
      <div className="brutal-card mt-6 overflow-x-auto">
        <table className="w-full text-left">
          <thead><tr className="border-b-2 border-[var(--ink)]"><th className="p-4">Order</th><th>Buyer</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>{filteredOrders.map((order) => <tr key={order._id} className="border-b border-[var(--ink)]"><td className="p-4 font-black">{order._id.slice(-8).toUpperCase()}</td><td>{order.buyerEmail ?? "—"}</td><td>{order.items.map((item) => item.name).join(", ")}</td><td>${order.total.toFixed(2)}</td><td className="capitalize">{order.paymentStatus}</td></tr>)}
            {!loading && !filteredOrders.length ? <tr><td className="p-4 text-[var(--muted)]" colSpan={5}>No matching orders.</td></tr> : null}
            {loading ? <tr><td className="p-4 text-[var(--muted)]" colSpan={5}>Loading orders...</td></tr> : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
