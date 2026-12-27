/** Three soft dots, used while a reply is being prepared. */
export function TypingDots({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-3" role="status">
      <span className="flex gap-1" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className="typing-dot size-1.5 rounded-full bg-lime" style={{ animationDelay: `${i * 0.16}s` }} />
        ))}
      </span>
      <span className="text-sm text-muted">{label}</span>
    </span>
  );
}
