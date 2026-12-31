import { Fragment } from "react";
import { cn } from "@/lib/utils";

/** A list item and any items nested (indented) under it */
type Item = { text: string; sub: string[]; n?: number };

type Block =
  | { kind: "p"; text: string }
  | { kind: "h"; text: string; level: number }
  | { kind: "ul"; items: Item[] }
  | { kind: "ol"; items: Item[] }
  | { kind: "code"; text: string };

const bullet = /^\s*[•\-*]\s+/;
const numbered = /^\s*\d+[.)]\s+/;
const heading = /^\s*(#{1,6})\s+(.+?)\s*#*\s*$/;
const rule = /^\s*([-*_])\1{2,}\s*$/;
const fence = /^\s*```/;
const codey = /^(\s{2,}|interface |type |POST |GET |PUT |DELETE |\}|\{)/;

/**
 * Turns Markdown-ish model output into paragraphs, headings, lists and code blocks.
 * Inline **bold**, *italic* and `code` are rendered as React elements. No HTML is ever
 * interpreted and links are shown as text, so model output can't inject markup.
 */
function parse(text: string): Block[] {
  const blocks: Block[] = [];
  // fenced code blocks first, so their contents aren't parsed as Markdown
  const parts = text.replace(/\r/g, "").split(/^\s*```[^\n]*\n?/m);
  parts.forEach((part, idx) => {
    if (idx % 2 === 1) { if (part.trim()) blocks.push({ kind: "code", text: part.replace(/\n$/, "") }); return; }
    for (const chunk of part.split(/\n{2,}/)) {
      const lines = chunk.split("\n").filter((l) => l.trim().length && !rule.test(l) && !fence.test(l));
      if (!lines.length) continue;
      if (lines.some((l) => codey.test(l)) && !lines.some((l) => bullet.test(l) || numbered.test(l) || heading.test(l)) &&
        lines.filter((l) => codey.test(l) || /[{};]$/.test(l.trim())).length >= Math.ceil(lines.length / 2)) {
        blocks.push({ kind: "code", text: lines.join("\n") });
        continue;
      }
      let i = 0;
      // Plain-text replies (simulated mode) use a short first line followed by more lines as a heading
      if (lines.length > 1 && lines[0].length <= 44 && !/[.:!?,]$/.test(lines[0].trim()) && !/[*#`_]/.test(lines[0]) &&
        !bullet.test(lines[0]) && !numbered.test(lines[0])) {
        blocks.push({ kind: "h", text: lines[0].trim(), level: 3 });
        i = 1;
      }
      let para: string[] = [];
      const flush = () => { if (para.length) { blocks.push({ kind: "p", text: para.join(" ") }); para = []; } };
      while (i < lines.length) {
        const l = lines[i];
        const h = l.match(heading);
        if (h) { flush(); blocks.push({ kind: "h", text: h[2], level: h[1].length }); i++; continue; }
        if (bullet.test(l) || numbered.test(l)) {
          flush();
          const isNum = numbered.test(l);
          const items: Item[] = [];
          const indentOf = (x: string) => (x.match(/^\s*/)?.[0] ?? "").replace(/\t/g, "    ").length;
          const base = indentOf(l);
          while (i < lines.length && (bullet.test(lines[i]) || numbered.test(lines[i]) || /^\s{2,}\S/.test(lines[i]))) {
            const li = lines[i];
            const marker = bullet.test(li) ? bullet : numbered.test(li) ? numbered : null;
            const text = marker ? li.replace(marker, "") : li.trim();
            const last = items[items.length - 1];
            if (marker && (indentOf(li) <= base || !last)) items.push({ text, sub: [], n: marker === numbered ? parseInt(li, 10) : undefined }); // a top-level item; keeps its written number, so a list split by blank lines keeps counting
            else if (marker) last.sub.push(text);                                         // nested under the previous item
            else if (last) {                                                              // continuation line
              if (last.sub.length) last.sub[last.sub.length - 1] += ` ${text}`;
              else last.text += ` ${text}`;
            }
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
  });
  return blocks;
}

/** Inline Markdown: **bold**, __bold__, *italic*, `code`, and [label](url) shown as its label. */
function inline(text: string) {
  const out: React.ReactNode[] = [];
  const re = /(\*\*([^*]+?)\*\*|__([^_]+?)__|`([^`]+?)`|\*([^*\s][^*]*?)\*|\[([^\]]+)\]\([^)]+\))/g;
  let last = 0, m: RegExpExecArray | null, k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[2] ?? m[3]) out.push(<strong key={k++} className="font-semibold text-fg">{m[2] ?? m[3]}</strong>);
    else if (m[4]) out.push(<code key={k++} className="rounded-md border border-line bg-ink px-1.5 py-0.5 font-mono text-[0.85em]">{m[4]}</code>);
    else if (m[5]) out.push(<em key={k++}>{m[5]}</em>);
    else if (m[6]) out.push(<span key={k++} className="underline decoration-line-strong underline-offset-2">{m[6]}</span>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out.map((n, i) => <Fragment key={i}>{n}</Fragment>);
}

/** Items nested under a list item, shown as a quieter indented list. */
function SubList({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <ul className="mt-1.5 space-y-1">
      {items.map((t, k) => (
        <li key={k} className="flex gap-2.5 text-muted"><span className="mt-[0.7em] h-px w-2.5 shrink-0 bg-line-strong" aria-hidden /><span className="min-w-0">{inline(t)}</span></li>
      ))}
    </ul>
  );
}

export function RichText({ text, className }: { text: string; className?: string }) {
  return (
    <div className={cn("space-y-3 break-words", className)}>
      {parse(text).map((b, i) => {
        if (b.kind === "h")
          return b.level <= 2
            ? <p key={i} className="pt-1 font-display text-[1.05em] font-medium tracking-tight text-fg">{inline(b.text)}</p>
            : <p key={i} className="pt-1 text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-muted">{inline(b.text)}</p>;
        if (b.kind === "code") return <pre key={i} className="overflow-x-auto rounded-xl border border-line bg-ink px-4 py-3 font-mono text-[0.8rem] leading-relaxed text-fg/90">{b.text}</pre>;
        if (b.kind === "ul") return <ul key={i} className="space-y-1.5">{b.items.map((it, k) => <li key={k} className="flex gap-2.5"><span className="mt-[0.6em] size-1 shrink-0 rounded-full bg-lime" aria-hidden /><span className="min-w-0">{inline(it.text)}<SubList items={it.sub} /></span></li>)}</ul>;
        if (b.kind === "ol") return <ol key={i} className="space-y-2">{b.items.map((it, k) => <li key={k} className="flex gap-2.5"><span className="mt-[0.1em] grid size-5 shrink-0 place-items-center rounded-full border border-line-strong text-[0.65rem] text-muted">{it.n ?? k + 1}</span><span className="min-w-0">{inline(it.text)}<SubList items={it.sub} /></span></li>)}</ol>;
        return <p key={i}>{inline(b.text)}</p>;
      })}
    </div>
  );
}
