"use client";

import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useApiQuery } from "@/lib/use-api-query";

type SellerApplication = {
  _id: string;
  applicantName: string;
  email: string;
  storeName: string;
  category: string;
  description: string;
  status: string;
};

export default function SellerApprovalsPage() {
  const { data, error, loading, refresh } = useApiQuery<{ items: SellerApplication[] }>("/api/admin/sellers");

  async function setStatus(application: SellerApplication, status: string) {
    try {
      await apiFetch("/api/admin/sellers", { method: "PATCH", body: JSON.stringify({ id: application._id, status }) });
      toast.success(`Seller application ${status}.`);
      refresh();
    } catch (requestError) {
      toast.error(requestError instanceof Error ? requestError.message : "Application could not be updated.");
    }
  }

  return (
    <div>
      <h1 className="text-4xl font-black">Seller applications</h1>
      {error ? <p role="alert" className="mt-4 text-[var(--accent)]">{error}</p> : null}
      {data?.items.map((application) => (
        <article key={application._id} className="brutal-card mt-5 flex flex-wrap items-start justify-between gap-5 p-5">
          <div><b>{application.storeName}</b><p className="mt-1 text-sm text-[var(--muted)]">{application.applicantName} · {application.email} · {application.category}</p><p className="mt-3 max-w-2xl text-sm">{application.description}</p></div>
          <div className="flex items-center gap-4"><span className="capitalize">{application.status}</span>{application.status === "pending" ? <><button onClick={() => setStatus(application, "approved")} className="underline">Approve</button><button onClick={() => setStatus(application, "rejected")} className="underline">Reject</button></> : null}</div>
        </article>
      ))}
      {!loading && !data?.items.length ? <p className="mt-6 text-[var(--muted)]">No seller applications yet.</p> : null}
      {loading ? <p className="mt-6 text-[var(--muted)]">Loading applications...</p> : null}
    </div>
  );
}
