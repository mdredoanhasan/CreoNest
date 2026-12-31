export function getDashboardPathByRole(role: string | null | undefined) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/buyer";
}

export function getSafeRedirectPath(redirect: string | null | undefined) {
  if (redirect?.startsWith("/") && !redirect.startsWith("//")) {
    const url = new URL(redirect, "https://creonest.invalid");
    const isAuthRoute = /^\/(login|register|auth\/redirect)(\/|$)/.test(url.pathname);
    if (url.origin === "https://creonest.invalid" && !isAuthRoute) {
      return `${url.pathname}${url.search}${url.hash}`;
    }
  }
  return null;
}
