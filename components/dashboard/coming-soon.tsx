import { ArrowRight, MessagesSquare } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

const EXAMPLES = ["What should I focus on this afternoon?", "Summarize my documents.", "What did my agents finish this week?"];
const ask = (q: string) => `/dashboard/assistant?new=1&workspace=1&prompt=${encodeURIComponent(q)}`;

/** Ask about your work: the Assistant answers from the visitor's own Workspace when "Use my workspace" is on. */
export function AskWorkCard() {
  return (
    <section aria-labelledby="next-h" className="card relative mb-10 overflow-hidden p-6 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-xl">
          <h2 id="next-h" className="flex items-center gap-2 font-semibold"><MessagesSquare className="size-4 text-lime" aria-hidden />Ask about your work</h2>
          <p className="mt-1 text-sm text-muted">Ask the Assistant about your own tasks, documents, projects, and agent results. With Use my workspace on, answers start from your work.</p>
        </div>
        <Badge tone="lime" dot>New</Badge>
      </div>
      <ul className="mt-5 flex flex-wrap gap-2" aria-label="Example questions">
        {EXAMPLES.map((q) => (
          <li key={q}><Link href={ask(q)} className="inline-flex rounded-full border border-line px-3 py-1.5 text-xs text-muted transition-colors hover:border-lime/40 hover:text-fg">{q}</Link></li>
        ))}
      </ul>
      <Link href="/dashboard/assistant?new=1&workspace=1" className="mt-5 inline-flex items-center gap-2 rounded-full bg-fg px-4 py-2 text-sm font-medium text-ink transition-opacity hover:opacity-90">
        Ask about my work <ArrowRight className="size-3.5" aria-hidden />
      </Link>
    </section>
  );
}
