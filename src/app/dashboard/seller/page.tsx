"use client";

import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from "recharts";
import { useApiQuery } from "@/lib/use-api-query";

type SellerDashboardData = {
  stats: Array<{ label: string; value: number; format?: string }>;
  sales: Array<{ month: string; sales: number }>;
  topProducts: Array<{ _id: string; name: string; totalSales: number }>;
};

export default function SellerOverview() {
  const { data, error, loading } = useApiQuery<SellerDashboardData>("/api/dashboard/seller");

  return (
    <div>
      <h1 className="text-4xl font-black">Seller overview</h1>
      {error ? <p role="alert" className="mt-4 text-sm text-[var(--accent)]">{error}</p> : null}
      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {(data?.stats ?? []).map(({ label, value, format }) => (
          <div key={label} className="brutal-card p-5"><p className="text-sm text-[var(--muted)]">{label}</p><b className="text-3xl">{loading ? "—" : format === "currency" ? `$${value.toFixed(2)}` : value}</b></div>
        ))}
      </div>
      <div className="brutal-card mt-7 h-80 p-5">
        <h2 className="mb-4 text-xl font-black">Sales from completed orders</h2>
        {data?.sales.length ? (
          <ResponsiveContainer width="100%" height="90%">
            <AreaChart data={data.sales}><XAxis dataKey="month" /><YAxis /><Tooltip /><Area type="monotone" dataKey="sales" stroke="var(--accent)" fill="var(--accent-glow)" strokeWidth={3} /></AreaChart>
          </ResponsiveContainer>
        ) : <p className="pt-8 text-sm text-[var(--muted)]">{loading ? "Loading sales..." : "Sales will appear after completed purchases."}</p>}
      </div>
      <section className="brutal-card mt-7 p-5">
        <h2 className="text-xl font-black">Best-selling products</h2>
        {data?.topProducts.length ? <ol className="mt-4 divide-y divide-[var(--border)]">{data.topProducts.map((product, index) => <li key={product._id} className="flex items-center justify-between gap-4 py-3"><span><b className="mr-3 text-[var(--accent)]">{index + 1}.</b>{product.name}</span><span className="text-sm text-[var(--muted)]">{product.totalSales} sold</span></li>)}</ol> : <p className="mt-3 text-sm text-[var(--muted)]">{loading ? "Loading products..." : "Sales will appear when products are purchased."}</p>}
      </section>
    </div>
  );
}
