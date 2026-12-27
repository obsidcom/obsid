"use client";
import { MotionConfig } from "framer-motion";
import { Spotlight } from "@/components/spotlight";
import { ToastProvider } from "@/components/ui/toast";
import { StoreProvider, useStore } from "@/lib/store";

function Motion({ children }: { children: React.ReactNode }) {
  const { state } = useStore();
  return <MotionConfig reducedMotion={state.prefs.motion === "reduced" ? "always" : "user"}>{children}</MotionConfig>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <Motion>
        <ToastProvider>{children}</ToastProvider>
        <Spotlight />
      </Motion>
    </StoreProvider>
  );
}
