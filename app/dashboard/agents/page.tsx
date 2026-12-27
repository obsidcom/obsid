import type { Metadata } from "next";
import { Suspense } from "react";
import { AgentsView } from "@/components/dashboard/agents-view";

export const metadata: Metadata = { title: "AI Agents" };
export default function Page() { return <Suspense><AgentsView /></Suspense>; }
