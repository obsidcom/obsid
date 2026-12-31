import type { Metadata } from "next";
import { TeamView } from "@/components/dashboard/team-view";

export const metadata: Metadata = { title: "Agent teams" };
export default function Page() { return <TeamView />; }
