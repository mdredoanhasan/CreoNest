"use client";

import { useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { useApiQuery } from "@/lib/use-api-query";
import type { CartItem } from "@/types";

type CouponQuote = {
  couponCode: string;
  subtotal: number;
  discount: number;
  total: number;
};

export default function CheckoutPage() {
  const { data: session } = authClient.useSession();
  const { data, error, loading } = useApiQuery<{ items: CartItem[] }>("/api/cart");
  const [submitting, setSubmitting] = useState(false);
  const [checkingCoupon, setCheckingCoupon] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [couponQuote, setCouponQuote] = useState<CouponQuote | null>(null);
  const items = data?.items ?? [];
  const subtotal = items.reduce((total, item) => total + (item.product.discountPrice ?? item.product.price), 0);
  const quoteMatchesCart = couponQuote?.subtotal === Number(subtotal.toFixed(2));

  async function applyCoupon() {
    const code = couponCode.trim();
    if (!code) {
      toast.error("Enter a coupon code.");
      return;
    }
    setCheckingCoupon(true);
    try {
      const quote = await apiFetch<CouponQuote>("/api/orders/validate-coupon", {
        method: "POST",
        body: JSON.stringify({ couponCode: code }),
      });
      setCouponQuote(quote);
      setCouponCode(quote.couponCode);
      toast.success("Coupon applied.");
    } catch (requestError) {
      setCouponQuote(null);
      toast.error(requestError instanceof Error ? requestError.message : "Could not validate the coupon.");
    } finally {
      setCheckingCoupon(false);
    }
  }

  async function placeOrder() {
    setSubmitting(true);
    try {
      const result = await apiFetch<{ checkoutUrl: string }>("/api/orders", {
        method: "POST",
        body: JSON.stringify({ couponCode: couponQuote?.couponCode }),
      });
      if (!result.checkoutUrl) throw new Error("Checkout URL was not returned by the API.");
      window.location.assign(result.checkoutUrl);
    } catch (requestError) {
      toast.error(requestError instanceof Error ? requestError.message : "Could not create your order.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-4xl font-bold tracking-tight">Checkout</h1>
      {loading ? <p className="mt-8 text-[var(--muted)]">Loading order summary...</p> : error ? (
        <p role="alert" className="mt-8 text-[var(--accent)]">{error}</p>
      ) : items.length ? (
        <div className="mt-8 grid gap-8 md:grid-cols-[1fr_300px]">
          <div className="brutal-card p-6">
            <h2 className="text-xl font-semibold">Billing details</h2>
            <p className="mt-5">{session?.user.name}</p>
            <p className="mt-1 text-sm text-[var(--muted)]">{session?.user.email}</p>
            <p className="mt-6 text-sm text-[var(--muted)]">Your order will be saved as pending until a payment provider confirms payment.</p>
            <ul className="mt-5 space-y-3 border-t border-[var(--border)] pt-4">
              {items.map(({ product, productId }) => (
                <li key={productId} className="flex justify-between gap-4 text-sm">
                  <span>{product.name}</span><b>${(product.discountPrice ?? product.price).toFixed(2)}</b>
                </li>
              ))}
            </ul>
          </div>
          <aside className="brutal-card h-fit p-5">
            <h2 className="font-semibold">Order summary</h2>
            <div className="mt-4 flex justify-between text-sm text-[var(--muted)]"><span>Subtotal</span><b className="text-[var(--text)]">${subtotal.toFixed(2)}</b></div>
            <div className="mt-5 flex gap-2">
              <label className="sr-only" htmlFor="checkout-coupon">Coupon code</label>
              <input id="checkout-coupon" value={couponCode} onChange={(event) => { setCouponCode(event.target.value); setCouponQuote(null); }} placeholder="Coupon code" maxLength={40} className="h-10 min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 text-sm" />
              <button type="button" disabled={checkingCoupon} onClick={applyCoupon} className="rounded-lg border border-[var(--border)] px-3 text-sm font-semibold disabled:opacity-50">{checkingCoupon ? "Checking..." : "Apply"}</button>
            </div>
            {couponQuote && quoteMatchesCart ? <div className="mt-3 flex justify-between text-sm text-[var(--success)]"><span>Discount ({couponQuote.couponCode})</span><b>−${couponQuote.discount.toFixed(2)}</b></div> : couponQuote ? <p className="mt-3 text-xs text-[var(--muted)]">Cart prices changed; the server will recalculate your discount at checkout.</p> : null}
            <div className="mt-4 flex justify-between border-t border-[var(--border)] pt-4"><b>Total</b><b className="text-[var(--accent)]">${quoteMatchesCart ? couponQuote.total.toFixed(2) : subtotal.toFixed(2)}</b></div>
            <button disabled={submitting} onClick={placeOrder} className="brutal-button mt-6 w-full rounded-lg py-3 disabled:opacity-60">
              {submitting ? "Opening secure checkout..." : "Continue to secure payment"}
            </button>
          </aside>
        </div>
      ) : <p className="mt-8 text-[var(--muted)]">Your cart is empty.</p>}
    </div>
  );
}
