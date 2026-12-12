"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { useAuthenticationContext } from "../hooks/useAuthenticationContext";

const ProtectedRoute: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { session, isAuthLoading } = useAuthenticationContext();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthLoading && !session) {
      router.replace("/");
    }
  }, [isAuthLoading, session, router]);

  if (isAuthLoading) {
    return (
      <div className="flex flex-col gap-4 justify-center items-center h-screen w-full bg-linear-to-br from-slate-950 via-indigo-950 to-slate-900">
        <motion.div
          className="h-12 w-12 rounded-2xl border-4 border-white/30 border-t-white"
          animate={{ rotate: 360 }}
          transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
        />
        <motion.p
          className="text-lg tracking-wide text-white/90 font-semibold"
          initial={{ opacity: 0.5 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, repeat: Infinity, repeatType: "reverse" }}
        >
          Carregando...
        </motion.p>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return <>{children}</>;
};

export { ProtectedRoute };
