import { DashboardShell } from "@/components/dashboard/dashboard-shell";
export default function BuyerLayout({ children }: { children: React.ReactNode }) { return <DashboardShell role="buyer" title="Buyer Dashboard">{children}</DashboardShell>; }
