"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useApiQuery } from "@/lib/use-api-query";
import type { MarketplaceOrder } from "@/types";

type BuyerDashboardData = {
  stats: Array<{ label: string; value: number; format?: string }>;
  recentOrders: MarketplaceOrder[];
};

export default function BuyerOverview() {
  const { data, error, loading } = useApiQuery<BuyerDashboardData>("/api/dashboard/buyer");

  return (
    <div>
      <h1 className="text-4xl font-black">Your buyer dashboard</h1>
      {error ? <p role="alert" className="mt-4 text-sm text-[var(--accent)]">{error}</p> : null}
      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {(data?.stats ?? []).map(({ label, value, format }, index) => (
          <motion.article key={label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.08 }} className="brutal-card p-5">
            <p className="text-sm font-bold text-[var(--muted)]">{label}</p>
            <p className="mt-2 text-4xl font-black">{loading ? "—" : format === "currency" ? `$${value.toFixed(2)}` : value}</p>
          </motion.article>
        ))}
      </div>
      <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="brutal-card p-5">
          <h2 className="text-xl font-black">Recent orders</h2>
          {data?.recentOrders.length ? data.recentOrders.map((order) => (
            <div key={order._id} className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] py-3">
              <span>Order {order._id.slice(-8).toUpperCase()} · {new Date(order.createdAt).toLocaleDateString()} · {order.items.map((item) => item.name).join(", ")}</span>
              <span>${order.total.toFixed(2)} · {order.paymentStatus}</span>
            </div>
          )) : <p className="mt-3 text-sm text-[var(--muted)]">{loading ? "Loading orders..." : "No orders yet."}</p>}
          <Link href="/dashboard/buyer/purchases" className="mt-4 inline-block text-sm font-semibold underline">View all orders</Link>
        </section>
        <aside className="brutal-card p-5">
          <h2 className="text-xl font-black">Explore more</h2>
          <p className="mt-3 text-sm text-[var(--muted)]">Your purchase and download activity will appear here.</p>
          <Link href="/explore" className="brutal-button mt-5 inline-block rounded-lg px-4 py-2.5">Browse products</Link>
        </aside>
      </div>
    </div>
  );
}
