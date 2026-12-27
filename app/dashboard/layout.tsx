import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/shell";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s · OBSID Dashboard" }, robots: { index: false } };

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="atmosphere" aria-hidden />
      <DashboardShell>{children}</DashboardShell>
    </>
  );
}
