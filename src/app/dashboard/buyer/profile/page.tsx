"use client";

import { useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { getMediaUrl } from "@/lib/media";
import { MarketplaceImage } from "@/components/shared/marketplace-image";
import { useApiQuery } from "@/lib/use-api-query";

export default function BuyerProfilePage() {
  const { data: session, isPending } = authClient.useSession();
  const { data: profileData, error: profileError, refresh } = useApiQuery<{ profile: { phone: string; bio: string } }>("/api/profile");
  const user = session?.user;
  const [saving, setSaving] = useState(false);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    const form = new FormData(event.currentTarget);
    try {
      await apiFetch("/api/profile", { method: "PUT", body: form });
      await authClient.getSession();
      refresh();
      toast.success("Profile saved.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Profile could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <h1 className="text-4xl font-black">Profile</h1>
      {isPending ? (
        <p className="mt-6 text-sm text-[var(--muted)]">Loading profile...</p>
      ) : user ? (
        <>
          <div className="brutal-card mt-6 flex max-w-2xl items-center gap-4 p-6">
            {user.image ? (
              <MarketplaceImage src={getMediaUrl(user.image)} alt="" width={72} height={72} className="size-[72px] rounded-full object-cover" />
            ) : (
              <div className="grid size-[72px] place-items-center rounded-full bg-[var(--surface-2)] text-2xl font-bold">
                {user.name.trim().charAt(0).toUpperCase() || "U"}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold">{user.name}</p>
              <p className="truncate text-sm text-[var(--muted)]">{user.email}</p>
            </div>
          </div>
          <form key={profileData ? "profile-loaded" : "profile-loading"} onSubmit={saveProfile} className="brutal-card mt-4 grid max-w-2xl gap-4 p-6 sm:grid-cols-2">
            <label>Name<input name="name" required maxLength={120} defaultValue={user.name} className="mt-2 h-11 w-full border-2 border-[var(--ink)] px-3" /></label>
            <label>Email<input value={user.email} readOnly className="mt-2 h-11 w-full border-2 border-[var(--ink)] px-3" /></label>
            <label>Phone<input name="phone" type="tel" maxLength={30} defaultValue={profileData?.profile.phone ?? ""} className="mt-2 h-11 w-full border-2 border-[var(--ink)] px-3" /></label>
            <label className="sm:col-span-2">About you<textarea name="bio" maxLength={1000} defaultValue={profileData?.profile.bio ?? ""} className="mt-2 min-h-24 w-full border-2 border-[var(--ink)] p-3" /></label>
            {profileError ? <p role="alert" className="text-sm text-[var(--accent)] sm:col-span-2">{profileError}</p> : null}
            <label className="sm:col-span-2">Profile image (max 5 MB)<input name="image" type="file" accept="image/*" className="mt-2 block" /></label>
            <label className="sm:col-span-2 flex items-center gap-2"><input name="removeImage" value="true" type="checkbox" />Remove profile image</label>
            <button disabled={saving} className="brutal-button py-3 disabled:opacity-60 sm:col-span-2">{saving ? "Saving..." : "Save profile"}</button>
          </form>
        </>
      ) : (
        <p className="mt-6 text-sm text-[var(--muted)]">No signed-in profile was found.</p>
      )}
    </div>
  );
}
