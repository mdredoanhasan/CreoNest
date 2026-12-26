"use client";

import { useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useApiQuery } from "@/lib/use-api-query";

type Coupon = { _id: string; code: string; discountPercent: number; expiresAt: string; usageLimit: number; usageCount: number };

export default function AdminCouponsPage() {
  const { data, error, loading, refresh } = useApiQuery<{ items: Coupon[] }>("/api/admin/coupons");
  const [formError, setFormError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setFormError("");
    try {
      await apiFetch("/api/admin/coupons", {
        method: "POST",
        body: JSON.stringify({
          code: form.get("code"),
          discountPercent: form.get("discountPercent"),
          expiresAt: form.get("expiresAt"),
          usageLimit: form.get("usageLimit"),
        }),
      });
      event.currentTarget.reset();
      refresh();
      toast.success("Coupon saved.");
    } catch (requestError) {
      setFormError(requestError instanceof Error ? requestError.message : "Coupon could not be saved.");
    }
  }

  async function deleteCoupon(id: string) {
    try {
      await apiFetch(`/api/admin/coupons?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      refresh();
      toast.success("Coupon removed.");
    } catch (requestError) {
      toast.error(requestError instanceof Error ? requestError.message : "Coupon could not be deleted.");
    }
  }

  return (
    <div>
      <h1 className="text-4xl font-black">Coupons</h1>
      <form onSubmit={submit} className="brutal-card mt-6 grid max-w-xl gap-4 p-6 sm:grid-cols-2">
        <input name="code" required placeholder="Code" className="h-12 border-2 border-[var(--ink)] px-3" />
        <input name="discountPercent" required type="number" min="1" max="100" placeholder="Discount %" className="h-12 border-2 border-[var(--ink)] px-3" />
        <input name="expiresAt" required type="date" className="h-12 border-2 border-[var(--ink)] px-3" />
        <input name="usageLimit" required type="number" min="1" placeholder="Usage limit" className="h-12 border-2 border-[var(--ink)] px-3" />
        {formError ? <p role="alert" className="text-sm text-[var(--accent)] sm:col-span-2">{formError}</p> : null}
        <button className="brutal-button py-3 sm:col-span-2">Create coupon</button>
      </form>
      {error ? <p role="alert" className="mt-4 text-[var(--accent)]">{error}</p> : null}
      <div className="mt-6 space-y-3">
        {data?.items.map((coupon) => <article key={coupon._id} className="brutal-card flex flex-wrap items-center justify-between gap-4 p-4"><div><b>{coupon.code}</b><p className="text-sm text-[var(--muted)]">{coupon.discountPercent}% · {coupon.usageCount}/{coupon.usageLimit} uses · expires {new Date(coupon.expiresAt).toLocaleDateString()}</p></div><button onClick={() => deleteCoupon(coupon._id)} className="underline">Delete</button></article>)}
        {!loading && !data?.items.length ? <p className="text-[var(--muted)]">No coupons have been created.</p> : null}
      </div>
    </div>
  );
}
