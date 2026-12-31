import { authClient } from "@/lib/auth-client";

type ApiFetchConfig = { authenticated?: boolean };

async function throwApiError(response: Response): Promise<never> {
  const result = (await response.json()) as { error?: string; message?: string };
  const message = result.error ?? result.message ?? `Request failed (${response.status}).`;
  if (response.status === 403 && message === "This account is not active.") {
    try {
      const signOutResult = await authClient.signOut();
      if (signOutResult.error) {
        throw new Error(signOutResult.error.message || "The session could not be cleared.");
      }
    } catch (error) {
      const details = error instanceof Error ? error.message : "The session could not be cleared.";
      throw new Error(`${message} Sign-out failed: ${details}`);
    }
  }
  throw new Error(message);
}

async function getApiHeaders(options: RequestInit, authenticated: boolean) {
  const headers = new Headers(options.headers);
  if (authenticated && !headers.has("Authorization")) {
    const tokenResult = await authClient.$fetch<{ token: string }>("/token", { method: "GET" });
    if (tokenResult.error) {
      if (tokenResult.error.status !== 401) {
        throw new Error(tokenResult.error.message ?? "Could not get an API access token.");
      }
    } else if (tokenResult.data?.token) {
      headers.set("Authorization", `Bearer ${tokenResult.data.token}`);
    }
  }
  if (options.body != null && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return headers;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  config: ApiFetchConfig = {},
): Promise<T> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const headers = await getApiHeaders(options, config.authenticated ?? true);
  const response = await fetch(new URL(path, apiUrl), {
    ...options,
    headers,
    credentials: "include",
  });
  if (!response.ok) {
    return throwApiError(response);
  }
  const result = (await response.json()) as { data?: T } & T;
  return result.data ?? result;
}

export async function apiDownload(path: string, filename: string) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const headers = await getApiHeaders({}, true);
  const response = await fetch(new URL(path, apiUrl), {
    headers,
    credentials: "include",
  });
  if (!response.ok) {
    return throwApiError(response);
  }

  const objectUrl = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}
