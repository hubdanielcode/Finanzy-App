"use client";

import type { ReactNode } from "react";
import { ProtectedRoute } from "@/features/authentication/components/ProtectedRoute";
import { TransactionProvider } from "@/features/transactions/context/TransactionContext";

export default function ProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <ProtectedRoute>
      <TransactionProvider>{children}</TransactionProvider>
    </ProtectedRoute>
  );
}
