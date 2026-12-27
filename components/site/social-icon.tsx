import { CodeXml, MessageCircle, Send } from "lucide-react";

export function SocialIcon({ name, className = "size-4" }: { name: string; className?: string }) {
  if (name === "x")
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
        <path d="M4 4h4.2l4.1 5.6L17.2 4H20l-6.4 7.3L20.5 20h-4.2l-4.5-6.1L6.5 20H3.7l6.8-7.8L4 4z" />
      </svg>
    );
  if (name === "discord") return <MessageCircle className={className} aria-hidden />;
  if (name === "telegram") return <Send className={className} aria-hidden />;
  return <CodeXml className={className} aria-hidden />;
}
