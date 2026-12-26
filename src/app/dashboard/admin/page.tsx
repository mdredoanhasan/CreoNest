"use client";

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import { useApiQuery } from "@/lib/use-api-query";

type AdminDashboardData = {
  stats: Array<{ label: string; value: number; format?: string }>;
  monthlySales: Array<{ month: string; sales: number }>;
  categorySales: Array<{ name: string; value: number }>;
  userRegistrations: Array<{ month: string; users: number }>;
};

const chartColors = ["#FB3C29", "#FFB020", "#7A7A86", "#454550"];

export default function AdminOverview() {
  const { data, error, loading } = useApiQuery<AdminDashboardData>("/api/dashboard/admin");

  return (
    <div>
      <h1 className="text-4xl font-black">Platform overview</h1>
      {error ? <p role="alert" className="mt-4 text-[var(--accent)]">{error}</p> : null}
      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {(data?.stats ?? []).map(({ label, value, format }) => <div key={label} className="brutal-card p-5"><p>{label}</p><b className="text-3xl">{loading ? "—" : format === "currency" ? `$${value.toFixed(2)}` : value}</b></div>)}
      </div>
      <div className="mt-7 grid gap-6 lg:grid-cols-2">
        <div className="brutal-card h-80 p-5"><h2 className="font-black">Monthly paid sales</h2>{data?.monthlySales.length ? <ResponsiveContainer width="100%" height="90%"><BarChart data={data.monthlySales}><XAxis dataKey="month" /><YAxis /><Tooltip /><Bar dataKey="sales" fill="var(--accent)" /></BarChart></ResponsiveContainer> : <p className="pt-8 text-sm text-[var(--muted)]">{loading ? "Loading..." : "No completed sales yet."}</p>}</div>
        <div className="brutal-card h-80 p-5"><h2 className="font-black">Product category share</h2>{data?.categorySales.length ? <ResponsiveContainer width="100%" height="90%"><PieChart><Pie data={data.categorySales} dataKey="value" nameKey="name" outerRadius={90}>{data.categorySales.map((item, index) => <Cell key={item.name} fill={chartColors[index % chartColors.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer> : <p className="pt-8 text-sm text-[var(--muted)]">{loading ? "Loading..." : "No category sales yet."}</p>}</div>
        <div className="brutal-card h-80 p-5 lg:col-span-2"><h2 className="font-black">User registrations</h2>{data?.userRegistrations.length ? <ResponsiveContainer width="100%" height="90%"><LineChart data={data.userRegistrations}><XAxis dataKey="month" /><YAxis allowDecimals={false} /><Tooltip /><Line type="monotone" dataKey="users" stroke="var(--accent)" strokeWidth={3} /></LineChart></ResponsiveContainer> : <p className="pt-8 text-sm text-[var(--muted)]">{loading ? "Loading..." : "No registration history yet."}</p>}</div>
      </div>
    </div>
  );
}
