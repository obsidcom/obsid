"use client";
import { SocialIcon } from "@/components/site/social-icon";
import { useToast } from "@/components/ui/toast";
import { socials } from "@/lib/site";

export function CommunityLinks() {
  const toast = useToast();
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {socials.map((s) => {
        const inner = (
          <>
            <span className="grid size-10 place-items-center rounded-xl border border-line bg-ink text-fg"><SocialIcon name={s.key} className="size-5" /></span>
            <span>
              <span className="block font-medium">{s.label}</span>
              <span className="text-xs text-subtle">{s.href ? s.handle : "Coming soon"}</span>
            </span>
          </>
        );
        return s.href ? (
          <a key={s.key} href={s.href} target="_blank" rel="noopener noreferrer" className="card card-hover flex flex-col items-start gap-6 p-5 text-left">{inner}</a>
        ) : (
          <button key={s.key} className="card card-hover flex flex-col items-start gap-6 p-5 text-left"
            onClick={() => toast({ tone: "info", title: `${s.label} community is coming soon`, text: "We'll publish the official link here once the channel opens." })}>{inner}</button>
        );
      })}
    </div>
  );
}
