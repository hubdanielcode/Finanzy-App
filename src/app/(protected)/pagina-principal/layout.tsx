"use client";

import type { ReactNode } from "react";
import { Header } from "@/shared/components/Header";
import { Footer } from "@/shared/components/Footer";
import { NewUserModal } from "@/shared/components/NewUserModal";
import { useAuthenticationContext } from "@/features/authentication/hooks/useAuthenticationContext";

export default function MainAppLayout({ children }: { children: ReactNode }) {
  const { session } = useAuthenticationContext();

  return (
    <div className="relative flex max-w-full flex-col min-w-fit min-h-screen bg-[#F5F5F5] text-slate-900 overflow-x-clip transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">
      <div className="relative flex min-h-screen flex-col">
        <Header />
        {session && <NewUserModal session={session} />}
        {children}
        <Footer />
      </div>
    </div>
  );
}
