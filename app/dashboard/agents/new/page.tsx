import type { Metadata } from "next";
import { AgentBuilder } from "@/components/dashboard/agent-builder";

export const metadata: Metadata = { title: "Build an agent" };
export default function Page() { return <AgentBuilder />; }
