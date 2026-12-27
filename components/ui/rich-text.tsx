import { cn } from "@/lib/utils";

type Block =
  | { kind: "p"; text: string }
  | { kind: "h"; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "ol"; items: string[] }
  | { kind: "code"; text: string };

const bullet = /^\s*[•\-*]\s+/;
const numbered = /^\s*\d+[.)]\s+/;
const codey = /^(\s{2,}|interface |type |POST |GET |PUT |DELETE |\}|\{)/;

/** Turns plain response text into paragraphs, lists, short headings and code blocks. No HTML is interpreted. */
function parse(text: string): Block[] {
  const blocks: Block[] = [];
  const chunks = text.replace(/\r/g, "").split(/\n{2,}/);
  for (const chunk of chunks) {
    const lines = chunk.split("\n").filter((l) => l.trim().length);
    if (!lines.length) continue;
    if (lines.some((l) => codey.test(l)) && lines.filter((l) => codey.test(l) || /[{};]$/.test(l.trim())).length >= Math.ceil(lines.length / 2)) {
      blocks.push({ kind: "code", text: lines.join("\n") });
      continue;
    }
    let i = 0;
    // A short first line followed by a list or more lines reads as a heading
    if (lines.length > 1 && lines[0].length <= 44 && !/[.:!?,]$/.test(lines[0].trim()) && !bullet.test(lines[0]) && !numbered.test(lines[0])) {
      blocks.push({ kind: "h", text: lines[0].trim() });
      i = 1;
    }
    let para: string[] = [];
    const flush = () => { if (para.length) { blocks.push({ kind: "p", text: para.join(" ") }); para = []; } };
    while (i < lines.length) {
      const l = lines[i];
      if (bullet.test(l) || numbered.test(l)) {
        flush();
        const isNum = numbered.test(l);
        const items: string[] = [];
        while (i < lines.length && (isNum ? numbered.test(lines[i]) : bullet.test(lines[i]))) {
          items.push(lines[i].replace(isNum ? numbered : bullet, ""));
          i++;
        }
        blocks.push({ kind: isNum ? "ol" : "ul", items });
        continue;
      }
      para.push(l.trim());
      i++;
    }
    flush();
  }
  return blocks;
}

export function RichText({ text, className }: { text: string; className?: string }) {
  return (
    <div className={cn("space-y-3 break-words", className)}>
      {parse(text).map((b, i) => {
        if (b.kind === "h") return <p key={i} className="text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-muted">{b.text}</p>;
        if (b.kind === "code") return <pre key={i} className="overflow-x-auto rounded-xl border border-line bg-ink px-4 py-3 font-mono text-[0.8rem] leading-relaxed text-fg/90">{b.text}</pre>;
        if (b.kind === "ul") return <ul key={i} className="space-y-1.5">{b.items.map((it, k) => <li key={k} className="flex gap-2.5"><span className="mt-[0.6em] size-1 shrink-0 rounded-full bg-lime" aria-hidden />{it}</li>)}</ul>;
        if (b.kind === "ol") return <ol key={i} className="space-y-1.5">{b.items.map((it, k) => <li key={k} className="flex gap-2.5"><span className="mt-[0.1em] grid size-5 shrink-0 place-items-center rounded-full border border-line-strong text-[0.65rem] text-muted">{k + 1}</span>{it}</li>)}</ol>;
        return <p key={i}>{b.text}</p>;
      })}
    </div>
  );
}
