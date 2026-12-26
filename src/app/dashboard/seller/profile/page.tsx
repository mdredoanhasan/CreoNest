"use client";

import { useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { getMediaUrl } from "@/lib/media";
import { useApiQuery } from "@/lib/use-api-query";
import { MarketplaceImage } from "@/components/shared/marketplace-image";

type SellerProfileData = {
  profile: { storeName: string; portfolio: string; description: string } | null;
};

export default function SellerProfilePage() {
  const { data: session, isPending } = authClient.useSession();
  const { data, error, loading } = useApiQuery<SellerProfileData>("/api/seller/profile");
  const [saving, setSaving] = useState(false);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    const form = new FormData(event.currentTarget);
    try {
      await apiFetch("/api/seller/profile", {
        method: "PUT",
        body: JSON.stringify({
          storeName: form.get("storeName"),
          portfolio: form.get("portfolio"),
          description: form.get("description"),
        }),
      });
      toast.success("Seller profile saved.");
    } catch (requestError) {
      toast.error(requestError instanceof Error ? requestError.message : "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  const user = session?.user;
  return (
    <div>
      <h1 className="text-4xl font-black">Seller profile</h1>
      {isPending ? <p className="mt-6 text-[var(--muted)]">Loading profile...</p> : user ? (
        <>
          <div className="brutal-card mt-6 flex max-w-2xl items-center gap-4 p-6">
            {user.image ? <MarketplaceImage src={getMediaUrl(user.image)} alt="" width={72} height={72} className="size-[72px] rounded-full object-cover" /> : <div className="grid size-[72px] place-items-center rounded-full bg-[var(--surface-2)] text-2xl font-bold">{user.name.trim().charAt(0).toUpperCase() || "U"}</div>}
            <div className="min-w-0"><p className="truncate text-lg font-semibold">{user.name}</p><p className="truncate text-sm text-[var(--muted)]">{user.email}</p></div>
          </div>
          {error ? <p role="alert" className="mt-4 text-sm text-[var(--accent)]">{error}</p> : null}
          <form onSubmit={saveProfile} className="brutal-card mt-4 grid max-w-2xl gap-4 p-6 sm:grid-cols-2">
            <input name="storeName" required maxLength={120} defaultValue={data?.profile?.storeName ?? ""} placeholder="Store name" className="h-12 border-2 border-[var(--ink)] px-3" />
            <input name="portfolio" defaultValue={data?.profile?.portfolio ?? ""} placeholder="Portfolio URL" type="url" className="h-12 border-2 border-[var(--ink)] px-3" />
            <textarea name="description" defaultValue={data?.profile?.description ?? ""} placeholder="Store description" className="h-24 border-2 border-[var(--ink)] p-3 sm:col-span-2" />
            <button disabled={saving || loading} className="brutal-button py-3 disabled:opacity-60 sm:col-span-2">{saving ? "Saving..." : "Save profile"}</button>
          </form>
        </>
      ) : <p className="mt-6 text-sm text-[var(--muted)]">No signed-in profile was found.</p>}
    </div>
  );
}
