"use client";

import type { ReactNode } from "react";
import { Header } from "@/shared/components/Header";
import { Footer } from "@/shared/components/Footer";
import { NewUserModal } from "@/shared/components/NewUserModal";
import { useAuthenticationContext } from "@/features/authentication/hooks/useAuthenticationContext";

export default function MainAppLayout({ children }: { children: ReactNode }) {
  const { session } = useAuthenticationContext();

  return (
    <div className="relative flex max-w-full flex-col min-w-fit min-h-screen bg-linear-to-br from-slate-950 via-indigo-950 to-slate-900 text-slate-100 overflow-hidden transition-colors duration-300">
      <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-indigo-600/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-violet-600/20 blur-3xl" />

      <div className="relative flex min-h-screen flex-col">
        <Header />
        {session && <NewUserModal session={session} />}
        {children}
        <Footer />
      </div>
    </div>
  );
}
