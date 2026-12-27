import type { Metadata } from "next";
import { Suspense } from "react";
import { WorkspaceView } from "@/components/dashboard/workspace-view";

export const metadata: Metadata = { title: "Workspace" };
export default function Page() { return <Suspense><WorkspaceView /></Suspense>; }
