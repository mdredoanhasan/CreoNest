"use client";

import { useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useApiQuery } from "@/lib/use-api-query";

type AdminUser = { _id: string; name: string; email: string; role: string; status: "active" | "blocked"; createdAt?: string };

export default function AdminUsersPage() {
  const { data, error, loading, refresh } = useApiQuery<{ items: AdminUser[] }>("/api/admin/users");
  const [savingId, setSavingId] = useState("");

  async function changeRole(userId: string, role: string) {
    setSavingId(userId);
    try {
      await apiFetch("/api/admin/users", { method: "PATCH", body: JSON.stringify({ id: userId, role }) });
      toast.success("User role updated.");
      refresh();
    } catch (requestError) {
      toast.error(requestError instanceof Error ? requestError.message : "Could not update user.");
    } finally {
      setSavingId("");
    }
  }

  async function changeStatus(user: AdminUser) {
    const status = user.status === "blocked" ? "active" : "blocked";
    if (status === "blocked" && !window.confirm(`Block ${user.name}'s account? They will be signed out on their next API request.`)) return;
    setSavingId(user._id);
    try {
      await apiFetch("/api/admin/users/status", { method: "PATCH", body: JSON.stringify({ id: user._id, status }) });
      toast.success(status === "blocked" ? "Account blocked." : "Account unblocked.");
      refresh();
    } catch (requestError) {
      toast.error(requestError instanceof Error ? requestError.message : "Could not update account status.");
    } finally {
      setSavingId("");
    }
  }

  return (
    <div>
      <h1 className="text-4xl font-black">Users</h1>
      {error ? <p role="alert" className="mt-4 text-[var(--accent)]">{error}</p> : null}
      <div className="brutal-card mt-6 overflow-x-auto">
        <table className="w-full text-left"><thead><tr className="border-b-2 border-[var(--ink)]"><th className="p-4">User</th><th>Email</th><th>Role</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead>
          <tbody>{data?.items.map((user) => <tr key={user._id} className="border-b border-[var(--ink)]"><td className="p-4 font-black">{user.name}</td><td>{user.email}</td><td className="capitalize">{user.role}</td><td className="capitalize">{user.status}</td><td>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}</td><td className="space-y-2 p-2"><select disabled={savingId === user._id || user.status === "blocked"} value={user.role} onChange={(event) => changeRole(user._id, event.target.value)} aria-label={`Set role for ${user.name}`} className="rounded border border-[var(--border)] bg-[var(--background)] px-2 py-1"><option value="buyer">Buyer</option><option value="seller">Seller</option><option value="admin">Admin</option></select><button type="button" disabled={savingId === user._id} onClick={() => changeStatus(user)} className="block rounded border border-[var(--border)] px-2 py-1 text-xs font-semibold disabled:opacity-50">{user.status === "blocked" ? "Unblock" : "Block"}</button></td></tr>)}
            {!loading && !data?.items.length ? <tr><td className="p-4 text-[var(--muted)]" colSpan={6}>No users found.</td></tr> : null}
            {loading ? <tr><td className="p-4 text-[var(--muted)]" colSpan={6}>Loading users...</td></tr> : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
