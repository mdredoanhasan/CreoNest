"use client";

import { useState } from "react";
import { useApiQuery } from "@/lib/use-api-query";
import type { MarketplaceOrder } from "@/types";

type AdminPayment = MarketplaceOrder & { buyerEmail?: string };

export default function AdminPaymentsPage() {
  const { data, error, loading } = useApiQuery<{ items: AdminPayment[] }>("/api/admin/payments");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const payments = data?.items ?? [];
  const filteredPayments = payments.filter((payment) => {
    const matchesSearch = `${payment._id} ${payment.buyerEmail ?? ""} ${payment.transactionId ?? ""}`.toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (!status || payment.paymentStatus === status);
  });

  return (
    <div>
      <h1 className="text-4xl font-black">Payments</h1>
      {error ? <p role="alert" className="mt-4 text-[var(--accent)]">{error}</p> : null}
      <div className="mt-6 flex flex-wrap gap-3">
        <label className="sr-only" htmlFor="admin-payment-search">Search payments</label>
        <input id="admin-payment-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search order, buyer or transaction" className="h-11 min-w-64 border-2 border-[var(--ink)] bg-[var(--card)] px-3" />
        <select aria-label="Filter payment status" value={status} onChange={(event) => setStatus(event.target.value)} className="h-11 border-2 border-[var(--ink)] bg-[var(--card)] px-3"><option value="">All statuses</option><option value="pending">Pending</option><option value="paid">Paid</option><option value="failed">Failed</option><option value="expired">Expired</option></select>
      </div>
      <div className="brutal-card mt-6 overflow-x-auto">
        <table className="w-full text-left"><thead><tr className="border-b-2 border-[var(--ink)]"><th className="p-4">Order</th><th>Buyer</th><th>Amount</th><th>Status</th><th>Gateway / transaction</th><th>Validated</th></tr></thead>
          <tbody>{filteredPayments.map((order) => <tr key={order._id} className="border-b border-[var(--ink)]"><td className="p-4 font-black">{order._id.slice(-8).toUpperCase()}</td><td>{order.buyerEmail ?? "—"}</td><td>${order.total.toFixed(2)}</td><td className="capitalize">{order.paymentStatus}</td><td><span>{order.paymentGateway ?? "—"}</span><p className="max-w-48 truncate text-xs text-[var(--muted)]" title={order.transactionId}>{order.transactionId ?? "No transaction ID"}</p></td><td>{order.paymentValidatedAt ? new Date(order.paymentValidatedAt).toLocaleString() : "—"}</td></tr>)}
            {!loading && !filteredPayments.length ? <tr><td className="p-4 text-[var(--muted)]" colSpan={6}>No matching payment records.</td></tr> : null}
            {loading ? <tr><td className="p-4 text-[var(--muted)]" colSpan={6}>Loading payments...</td></tr> : null}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm text-[var(--muted)]">Payment status is recorded from verified Stripe payment events.</p>
    </div>
  );
}
