"use client";

import { useApiQuery } from "@/lib/use-api-query";

type ContactMessage = {
  _id: string;
  name: string;
  email: string;
  message: string;
  status: string;
  createdAt: string;
};

export default function AdminContactPage() {
  const { data, error, loading } = useApiQuery<{ items: ContactMessage[] }>("/api/admin/contact");

  return (
    <div>
      <h1 className="text-4xl font-black">Contact messages</h1>
      {loading ? <p className="mt-6 text-[var(--muted)]">Loading messages...</p> : error ? <p role="alert" className="mt-6 text-[var(--accent)]">{error}</p> : data?.items.length ? (
        <div className="mt-6 grid gap-4">
          {data.items.map((message) => (
            <article key={message._id} className="brutal-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold">{message.name}</h2>
                  <a href={`mailto:${message.email}`} className="text-sm text-[var(--accent)] hover:underline">{message.email}</a>
                </div>
                <time className="text-xs text-[var(--muted)]" dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleString()}</time>
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-6">{message.message}</p>
              <p className="mt-3 text-xs uppercase tracking-wide text-[var(--muted)]">Status: {message.status}</p>
            </article>
          ))}
        </div>
      ) : <p className="mt-6 text-[var(--muted)]">No contact messages yet.</p>}
    </div>
  );
}
