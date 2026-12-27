import type { Metadata } from "next";
import { FinanceView } from "@/components/dashboard/finance-view";

export const metadata: Metadata = { title: "Finance Intelligence" };
export default function Page() { return <FinanceView />; }
