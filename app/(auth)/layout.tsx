import { Logo } from "@/components/site/logo";
import { NeuralField } from "@/components/site/neural-field";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main id="main" className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col px-5 py-8 sm:px-10">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-sm">{children}</div>
        </div>
      </div>
      <div className="relative hidden overflow-hidden border-l border-line bg-surface lg:block">
        <NeuralField className="absolute inset-0 size-full" density={0.8} />
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent" aria-hidden />
        <div className="absolute bottom-12 left-12 right-12">
          <p className="font-display text-4xl font-semibold leading-tight">Intelligence <span className="text-gradient">Without Boundaries.</span></p>
          <p className="mt-3 text-muted">One Network. Infinite Intelligence.</p>
        </div>
      </div>
    </main>
  );
}
