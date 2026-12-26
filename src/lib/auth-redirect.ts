export function getDashboardPath(role: string | null | undefined) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/buyer";
}

export function getPostAuthPath(
  role: string | null | undefined,
  redirect: string | null | undefined,
) {
  if (redirect?.startsWith("/") && !redirect.startsWith("//")) {
    const url = new URL(redirect, "https://pixelmart.invalid");
    const isAuthRoute = /^\/(login|register|auth\/redirect)(\/|$)/.test(url.pathname);
    if (url.origin === "https://pixelmart.invalid" && !isAuthRoute) {
      return `${url.pathname}${url.search}${url.hash}`;
    }
  }
  return getDashboardPath(role);
}
