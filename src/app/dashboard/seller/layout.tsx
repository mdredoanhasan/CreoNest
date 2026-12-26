import { DashboardShell } from "@/components/dashboard/dashboard-shell";
export default function SellerLayout({ children }: { children: React.ReactNode }) { return <DashboardShell role="seller" title="Seller Studio">{children}</DashboardShell>; }
