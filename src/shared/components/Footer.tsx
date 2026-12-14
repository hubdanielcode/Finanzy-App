"use client";

import { useMobileContext } from "@/features/transactions/hooks/useMobileContext";
import { LuDot } from "react-icons/lu";
import Link from "next/link";
import { usePathname } from "next/navigation";

const appVersion = "v2.0.0";

const Footer = () => {
  /* - Puxando do context - */

  const { isMobileFormOpen, isMobileTransactionListOpen } = useMobileContext();

  /* - Definições - */
  const pathname = usePathname();

  if (!isMobileFormOpen && !isMobileTransactionListOpen) {
    return (
      <footer className="sticky bottom-0 z-2 mt-10 w-full border-t border-slate-200/80 bg-white/90 text-slate-500 shadow-[0_-8px_30px_-24px_rgba(15,23,42,0.35)] backdrop-blur-md transition-colors duration-300 dark:border-white/10 dark:bg-slate-900/90 dark:text-slate-400">
        <div className="w-full max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-2 text-xs sm:text-sm min-w-0">
          <span className="text-slate-500 dark:text-slate-400">
            © {new Date().getFullYear()}{" "}
            <strong className="text-slate-900 dark:text-slate-100">Finanzy</strong> Todos os
            direitos reservados.
          </span>

          <Link
            className="text-slate-500 transition-colors hover:text-indigo-600 hover:underline dark:text-slate-400 dark:hover:text-indigo-300"
            href={`/politica-de-privacidade?from=${encodeURIComponent(pathname)}`}
          >
            Política de Privacidade
          </Link>

          <Link
            className="text-slate-500 transition-colors hover:text-indigo-600 hover:underline dark:text-slate-400 dark:hover:text-indigo-300"
            href={`/termos-de-uso?from=${encodeURIComponent(pathname)}`}
          >
            Termos de Uso
          </Link>

          <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
            <span>App desenvolvido por</span>

            <strong className="text-slate-800 dark:text-slate-200">Daniel Lorenzo</strong>

            <LuDot className="h-4 w-4 md:h-5 md:w-5 text-slate-400 dark:text-slate-500" />

            <span>{appVersion}</span>
          </span>
        </div>
      </footer>
    );
  }
};

export { Footer, appVersion };
