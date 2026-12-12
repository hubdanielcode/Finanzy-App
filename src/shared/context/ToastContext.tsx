"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { easeOutExpo } from "@/shared/utils/motion";

export type ToastType = "success" | "error" | "info";

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
  duration: number;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType, duration?: number) => void;
  success: (message: string, duration?: number) => void;
  error: (message: string, duration?: number) => void;
  info: (message: string, duration?: number) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

/* - Fallback estável: evita recriar funções a cada render sem provider - */

const noopToast: ToastContextType = {
  showToast: () => {},
  success: () => {},
  error: () => {},
  info: () => {},
};

const toastStyles: Record<
  ToastType,
  {
    icon: typeof CheckCircle2;
    container: string;
    iconColor: string;
    barColor: string;
  }
> = {
  success: {
    icon: CheckCircle2,
    container:
      "bg-slate-900/95 backdrop-blur-xl border-emerald-400/30 text-slate-100",
    iconColor: "text-emerald-400",
    barColor: "bg-emerald-400",
  },
  error: {
    icon: AlertCircle,
    container:
      "bg-slate-900/95 backdrop-blur-xl border-rose-400/30 text-slate-100",
    iconColor: "text-rose-400",
    barColor: "bg-rose-400",
  },
  info: {
    icon: Info,
    container:
      "bg-slate-900/95 backdrop-blur-xl border-indigo-400/30 text-slate-100",
    iconColor: "text-indigo-300",
    barColor: "bg-indigo-400",
  },
};

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = "info", duration = 3600) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type, duration }]);
      setTimeout(() => {
        removeToast(id);
      }, duration);
    },
    [removeToast],
  );

  const success = useCallback(
    (message: string, duration?: number) =>
      showToast(message, "success", duration),
    [showToast],
  );

  const error = useCallback(
    (message: string, duration?: number) =>
      showToast(message, "error", duration),
    [showToast],
  );

  const info = useCallback(
    (message: string, duration?: number) =>
      showToast(message, "info", duration),
    [showToast],
  );

  return (
    <ToastContext.Provider value={{ showToast, success, error, info }}>
      {children}

      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 w-[calc(100vw-2.5rem)] max-w-sm"
      >
        <AnimatePresence mode="popLayout">
          {toasts.map((toast) => {
            const style = toastStyles[toast.type];
            const Icon = style.icon;
            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: 24, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, scale: 0.95 }}
                transition={{ duration: 0.28, ease: easeOutExpo }}
                className={`pointer-events-auto relative overflow-hidden flex items-start gap-3 px-4 py-3.5 rounded-2xl border backdrop-blur-xl shadow-xl shadow-black/40 ${style.container}`}
              >
                <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${style.iconColor}`} />
                <p className="text-sm font-medium leading-snug flex-1 pr-1">
                  {toast.message}
                </p>
                <button
                  type="button"
                  onClick={() => removeToast(toast.id)}
                  aria-label="Fechar notificação"
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer p-0.5 rounded-lg"
                >
                  <X className="h-4 w-4" />
                </button>

                <motion.div
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: 0 }}
                  transition={{
                    duration: toast.duration / 1000,
                    ease: "linear",
                  }}
                  style={{ transformOrigin: "left" }}
                  className={`absolute bottom-0 left-0 right-0 h-0.5 opacity-80 ${style.barColor}`}
                />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextType => {
  const ctx = useContext(ToastContext);
  return ctx ?? noopToast;
};
