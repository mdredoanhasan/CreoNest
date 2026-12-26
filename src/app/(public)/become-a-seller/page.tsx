"use client";

import { useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useApiQuery } from "@/lib/use-api-query";

type ApplicationData = { application: { status: string; storeName: string } | null };

export default function BecomeSellerPage() {
  const { data, error, loading, refresh } = useApiQuery<ApplicationData>("/api/seller/apply");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFormError("");
    const form = new FormData(event.currentTarget);
    try {
      await apiFetch("/api/seller/apply", {
        method: "POST",
        body: JSON.stringify({
          storeName: form.get("storeName"),
          phone: form.get("phone"),
          category: form.get("category"),
          portfolio: form.get("portfolio"),
          description: form.get("description"),
        }),
      });
      toast.success("Seller application submitted.");
      refresh();
    } catch (requestError) {
      setFormError(requestError instanceof Error ? requestError.message : "Application could not be submitted.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-5xl font-black">Become a seller</h1>
      <p className="mt-3 text-[var(--muted)]">Open a storefront for your digital goods.</p>
      {loading ? <p className="mt-6 text-sm text-[var(--muted)]">Checking application status...</p> : null}
      {error ? <p role="alert" className="mt-4 text-sm text-[var(--muted)]">Sign in to apply or check your application status.</p> : null}
      {data?.application ? <div className="mt-6 border-2 border-[var(--ink)] p-4 font-black">Application for {data.application.storeName}: <span className="capitalize">{data.application.status}</span></div> : null}
      {!data?.application || data.application.status === "rejected" ? (
        <form onSubmit={submit} className="brutal-card mt-8 grid gap-4 p-6 sm:grid-cols-2">
          <input name="storeName" required placeholder="Store name" className="h-12 border-2 border-[var(--ink)] px-3" />
          <input name="phone" required placeholder="Phone" className="h-12 border-2 border-[var(--ink)] px-3" />
          <select name="category" required defaultValue="" className="h-12 border-2 border-[var(--ink)] px-3"><option value="">Category</option><option>Templates</option><option>UI Kits</option><option>Illustrations</option></select>
          <input name="portfolio" placeholder="Portfolio link" type="url" className="h-12 border-2 border-[var(--ink)] px-3" />
          <textarea name="description" required maxLength={2000} placeholder="Store description" className="min-h-28 border-2 border-[var(--ink)] p-3 sm:col-span-2" />
          {formError ? <p role="alert" className="text-sm text-[var(--accent)] sm:col-span-2">{formError}</p> : null}
          <button disabled={submitting} className="brutal-button py-3 disabled:opacity-60 sm:col-span-2">{submitting ? "Submitting..." : "Submit application"}</button>
        </form>
      ) : null}
    </div>
  );
}
