"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

export default function PaymentSuccessPage() {
  const [verification, setVerification] = useState<"checking" | "confirmed" | "pending" | "error">("checking");
  const [message, setMessage] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    const orderId = new URLSearchParams(window.location.search).get("orderId") ?? "";
    apiFetch<{ confirmed: boolean }>(`/api/orders/${encodeURIComponent(orderId)}/verify-payment`, {
      method: "POST",
    })
      .then(({ confirmed }) => {
        if (active) setVerification(confirmed ? "confirmed" : "pending");
      })
      .catch((error: unknown) => {
        if (active) {
          setVerification("error");
          setMessage(error instanceof Error ? error.message : "Payment could not be verified.");
        }
      });

    return () => {
      active = false;
    };
  }, [retry]);

  return (
    <div className="grid min-h-[70vh] place-items-center px-4">
      <div className="brutal-card max-w-lg p-8 text-center">
        <h1 className="text-4xl font-black">
          {verification === "confirmed"
            ? "Payment confirmed"
            : verification === "checking"
              ? "Verifying payment"
              : verification === "error"
                ? "Payment confirmation failed"
                : "Payment confirmation pending"}
        </h1>
        <p role={verification === "error" ? "alert" : undefined} className="mt-4 text-[var(--muted)]">
          {verification === "confirmed"
            ? "Your payment was verified with Stripe and your order is ready."
            : verification === "checking"
              ? "We are checking your payment directly with Stripe."
              : verification === "pending"
                ? "Stripe has not confirmed this payment yet. You can check again shortly."
                : message}
        </p>
        {verification === "pending" || verification === "error" ? (
          <button onClick={() => { setVerification("checking"); setRetry((value) => value + 1); }} className="mt-6 rounded-lg border border-[var(--border)] px-5 py-3 font-semibold">
            Check payment again
          </button>
        ) : null}
        <Link href="/dashboard/buyer/purchases" className="brutal-button mt-6 inline-block px-5 py-3">View orders</Link>
      </div>
    </div>
  );
}
