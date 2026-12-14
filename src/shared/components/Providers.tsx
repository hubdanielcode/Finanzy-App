"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { ErrorBoundary } from "./ErrorBoundary";
import { AuthenticationProvider } from "@/features/authentication/context/AuthenticationContext";
import { MobileProvider } from "@/features/transactions/context/MobileContext";
import { ThemeProvider } from "@/shared/context/ThemeContext";
import { ToastProvider } from "@/shared/context/ToastContext";

const Providers = ({ children }: { children: ReactNode }) => {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AuthenticationProvider>
          <MobileProvider>
            <ThemeProvider>
              <ToastProvider>
                <div className="bg-[#F5F5F5] dark:bg-slate-950 min-h-screen w-full flex flex-col select-none scroll-smooth transition-colors duration-300">
                  {children}
                </div>
              </ToastProvider>
            </ThemeProvider>
          </MobileProvider>
        </AuthenticationProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
};

export { Providers };
