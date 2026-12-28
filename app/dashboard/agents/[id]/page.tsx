import type { Metadata } from "next";
import { Suspense } from "react";
import { AgentDetailView } from "@/components/dashboard/agent-detail-view";

export const metadata: Metadata = { title: "Agent" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Suspense><AgentDetailView id={id} /></Suspense>;
}
