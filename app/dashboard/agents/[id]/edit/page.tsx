import type { Metadata } from "next";
import { AgentEditView } from "@/components/dashboard/agent-edit-view";

export const metadata: Metadata = { title: "Edit agent" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AgentEditView id={id} />;
}
