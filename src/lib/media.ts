export function getMediaUrl(source: string) {
  if (!source.startsWith("/api/files/")) return source;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  return apiUrl ? new URL(source, apiUrl).toString() : source;
}

export function isImgbbImage(source: string) {
  try {
    const hostname = new URL(source).hostname;
    return hostname === "ibb.co" || hostname.endsWith(".ibb.co");
  } catch {
    return false;
  }
}

export function isSupportedMarketplaceImage(source: string) {
  if (source.startsWith("/") && !source.startsWith("//")) return true;

  try {
    const url = new URL(source);
    const hostname = url.hostname;
    const supportedHost =
      hostname === "images.unsplash.com" ||
      hostname === "images.pexels.com" ||
      hostname === "ibb.co" ||
      hostname === "i.ibb.co" ||
      hostname.endsWith(".ibb.co") ||
      hostname.endsWith(".googleusercontent.com");

    if (supportedHost && url.protocol === "https:") return true;

    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (apiUrl) {
      const apiOrigin = new URL(apiUrl).origin;
      return url.origin === apiOrigin && url.pathname.startsWith("/api/files/");
    }
  } catch {
    return false;
  }

  return false;
}
