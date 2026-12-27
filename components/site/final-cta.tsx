import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { NeuralField } from "./neural-field";
import { Reveal } from "./reveal";

export function FinalCta() {
  return (
    <section className="py-20 md:py-28">
      <div className="container-x">
        <Reveal>
          <div className="relative overflow-hidden rounded-[1.75rem] border border-line bg-surface/80 px-6 py-20 shadow-[0_40px_120px_-60px_rgba(245,245,245,0.35)] text-center md:px-12 md:py-28">
            <NeuralField className="absolute inset-0 size-full opacity-50" density={0.5} />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_10%,var(--color-surface)_75%)]" aria-hidden />
            <div className="relative">
              <h2 className="display-lg">The Future Is <span className="text-gradient">Connected.</span></h2>
              <p className="lede mx-auto mt-6 max-w-lg">Explore a new world of intelligent possibilities with OBSID.</p>
              <ButtonLink href="/ecosystem" size="lg" className="mt-9">Explore OBSID <ArrowRight className="size-4" /></ButtonLink>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
