"use client";

import { useApiQuery } from "@/lib/use-api-query";

type SellerEarnings = { gross: number; commission: number; net: number };

export default function SellerEarningsPage() {
  const { data, error, loading } = useApiQuery<SellerEarnings>("/api/dashboard/seller");
  const entries = [
    ["Gross", data?.gross ?? 0],
    ["Commission", data?.commission ?? 0],
    ["Net", data?.net ?? 0],
  ] as const;

  return (
    <div>
      <h1 className="text-4xl font-black">Earnings</h1>
      {error ? <p role="alert" className="mt-4 text-[var(--accent)]">{error}</p> : null}
      <div className="mt-6 grid max-w-2xl gap-4 md:grid-cols-3">
        {entries.map(([label, value]) => <div key={label} className="brutal-card p-5"><p>{label}</p><b className="text-3xl">{loading ? "—" : `$${value.toFixed(2)}`}</b></div>)}
      </div>
      <p className="mt-4 text-sm text-[var(--muted)]">Earnings are calculated from completed orders.</p>
    </div>
  );
}
