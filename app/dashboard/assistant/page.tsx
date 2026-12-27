import type { Metadata } from "next";
import { Suspense } from "react";
import { AssistantView } from "@/components/dashboard/assistant-view";

export const metadata: Metadata = { title: "AI Assistant" };
export default function Page() { return <Suspense><AssistantView /></Suspense>; }
