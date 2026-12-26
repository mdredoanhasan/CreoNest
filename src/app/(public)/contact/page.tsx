"use client";

import { useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

export default function ContactPage() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      await apiFetch("/api/contact", {
        method: "POST",
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          message: form.get("message"),
        }),
      });
      event.currentTarget.reset();
      toast.success("Your message has been saved. We’ll be in touch.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Message could not be sent.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="text-5xl font-black">Contact PixelMart</h1>
      <form onSubmit={submit} className="brutal-card mt-8 grid gap-4 p-6">
        <label className="sr-only" htmlFor="contact-name">Name</label>
        <input id="contact-name" name="name" required maxLength={120} placeholder="Name" className="h-12 border-2 border-[var(--ink)] px-3" />
        <label className="sr-only" htmlFor="contact-email">Email</label>
        <input id="contact-email" name="email" required type="email" maxLength={254} placeholder="Email" className="h-12 border-2 border-[var(--ink)] px-3" />
        <label className="sr-only" htmlFor="contact-message">How can we help?</label>
        <textarea id="contact-message" name="message" required maxLength={5000} placeholder="How can we help?" className="min-h-32 border-2 border-[var(--ink)] p-3" />
        {error ? <p role="alert" className="text-sm text-[var(--accent)]">{error}</p> : null}
        <button disabled={submitting} className="brutal-button py-3 disabled:opacity-60">{submitting ? "Sending..." : "Send message"}</button>
      </form>
    </div>
  );
}
