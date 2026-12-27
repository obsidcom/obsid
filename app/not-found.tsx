import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/site/logo";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main id="main" className="grid min-h-dvh place-items-center px-5">
      <div className="text-center">
        <Logo className="justify-center" />
        <h1 className="mt-10 text-4xl font-semibold">This page isn’t connected.</h1>
        <p className="mt-3 text-muted">The link may be broken, or the page may have moved.</p>
        <ButtonLink href="/" className="mt-8"><ArrowLeft className="size-4" /> Back home</ButtonLink>
      </div>
    </main>
  );
}
