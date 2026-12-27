"use client";
import { AnimatePresence, motion } from "framer-motion";
import { CircleCheck, Info, TriangleAlert, X } from "lucide-react";
import { createContext, useCallback, useContext, useState } from "react";
import { uid } from "@/lib/utils";

type ToastTone = "success" | "info" | "error";
interface Toast { id: string; title: string; text?: string; tone: ToastTone }

const ToastCtx = createContext<((t: Omit<Toast, "id" | "tone"> & { tone?: ToastTone }) => void) | null>(null);

const icons = { success: CircleCheck, info: Info, error: TriangleAlert };
const colors = { success: "text-lime", info: "text-info", error: "text-danger" };

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const dismiss = useCallback((id: string) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const push = useCallback((t: Omit<Toast, "id" | "tone"> & { tone?: ToastTone }) => {
    const id = uid("t");
    setToasts((all) => [...all.slice(-3), { id, tone: "success", ...t }]);
    setTimeout(() => dismiss(id), 4200);
  }, [dismiss]);

  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[90] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:right-6 sm:left-auto sm:items-end">
        <AnimatePresence initial={false}>
          {toasts.map((t) => {
            const Icon = icons[t.tone];
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                className="card pointer-events-auto flex w-full max-w-sm items-start gap-3 p-4 shadow-2xl shadow-black/40"
              >
                <Icon className={`mt-0.5 size-4 shrink-0 ${colors[t.tone]}`} aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{t.title}</p>
                  {t.text && <p className="mt-0.5 text-sm text-muted">{t.text}</p>}
                </div>
                <button onClick={() => dismiss(t.id)} aria-label="Dismiss notification" className="text-subtle hover:text-fg">
                  <X className="size-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}
