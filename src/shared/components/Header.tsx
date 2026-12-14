"use client";

import { TransactionCards } from "../../features/transactions";
import { Eye, EyeClosed, ChartColumnDecreasing, Menu, Landmark, Sun, LogOut, Moon, ChevronDown } from "lucide-react";
import { useContext, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useRouter } from "next/navigation";
import { syncTransactionsFromBank } from "@/features/transactions/services/pluggyService";
import { PluggyConnect } from "@/features/transactions/components/PluggyConnect";
import { TransactionContext } from "@/features/transactions/context/TransactionContext";
import { useAuthenticationContext } from "@/features/authentication/hooks/useAuthenticationContext";
import { supabase } from "../../../supabase/supabase";
import { useMobileContext } from "@/features/transactions/hooks/useMobileContext";
import { useThemeContext } from "../hooks/useThemeContext";

const menuItemClass =
  "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer";

const Header: React.FC = () => {
  /* - Puxando do context - */

  const { name } = useAuthenticationContext();
  const { isMobile, isLandscape } = useMobileContext();
  const { theme, toggleTheme } = useThemeContext();
  const transactionContext = useContext(TransactionContext);

  /* - Estados de esconder os valores - */

  const [isPrivate, setIsPrivate] = useState<boolean>(false);

  /* - Estados do menu dropdown - */

  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);

  /* - Estados da pluggy - */

  const [isWidgetOpen, setIsWidgetOpen] = useState<boolean>(false);

  /* - Definições - */

  const isMobileLandscape = isMobile && isLandscape;
  const isDesktop = !isMobile;
  const router = useRouter();

  /* - Funções - */

  // 1. Desconecta o usuário ao clicar no botão e redireciona-o para a página de login

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace("/");
  };

  // 2. Define qual nome vai retornar para aparecer na saudação

  const formattedName = (name: string) => {
    const parts = name.trim().split(/\s+/);

    if (parts.length <= 2) {
      return name;
    } else {
      return `${parts[0]} ${parts[parts.length - 1]}`;
    }
  };

  return (
    <header className="relative w-full bg-linear-to-br from-slate-950 via-indigo-950 to-slate-900 border-b border-white/10 shadow-xl shadow-indigo-900/20 transition-colors duration-30">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-blue-300/25 blur-3xl" />
      </div>

      <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        {/* - Topo: Logo + Ações - */}

        <div className="flex items-center justify-between gap-4">
          {/* - Logo + título - */}

          <div className="flex items-center gap-3 min-w-0">
            <div className="shrink-0 rounded-2xl p-0.5 bg-white/15 ring-1 ring-white/20 backdrop-blur-sm">
              <img
                className="h-10 w-10 md:h-12 md:w-12 rounded-xl object-cover"
                src="/FinanzyLogo.png"
                alt="Logo"
              />
            </div>

            <div className="min-w-0">
              <h1 className="font-bold truncate text-lg md:text-2xl text-white tracking-tight">Controle Financeiro</h1>

              <p className="text-[11.5px] md:text-sm truncate text-white/75">Gerencie suas finanças pessoais</p>
            </div>
          </div>

          {/* - Ações - */}

          <div className="flex items-center gap-2 sm:gap-3">
            <motion.button
              className="flex items-center gap-2 px-3 sm:px-4 h-10 bg-white/15 hover:bg-white/25 border border-white/20 backdrop-blur-sm rounded-xl text-sm font-semibold whitespace-nowrap cursor-pointer text-white transition-colors"
              whileTap={{ scale: 0.95 }}
              aria-label={isPrivate ? "Mostrar" : "Ocultar"}
              onClick={() => setIsPrivate(!isPrivate)}
            >
              {isPrivate ? (
                <EyeClosed className={isMobileLandscape ? "h-4 w-4" : "h-5 w-5"} />
              ) : (
                <Eye className={isMobileLandscape ? "h-4 w-4" : "h-5 w-5"} />
              )}
              {(isDesktop || isMobileLandscape) && <span>{isPrivate ? "Mostrar" : "Ocultar"}</span>}
            </motion.button>

            {/* - Nome + Menu (desktop) - */}

            <div className="relative hidden min-[640px]:block">
              <button
                type="button"
                onClick={() => setIsMenuOpen((prev) => !prev)}
                className="flex items-center gap-2.5 rounded-xl pl-1 pr-2 h-10 bg-white/15 hover:bg-white/25 border border-white/20 backdrop-blur-sm transition-colors cursor-pointer"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/25 text-sm font-bold text-white">
                  {formattedName(name).charAt(0).toUpperCase()}
                </span>

                <span className="hidden md:block max-w-40 truncate text-sm font-semibold text-white">Olá, {formattedName(name)}</span>

                <ChevronDown className={`h-4 w-4 text-white/80 transition-transform duration-200 ${isMenuOpen ? "rotate-180" : ""}`} />

                <Menu className="sr-only" />
              </button>

              {/* - Menu - */}

              <AnimatePresence>
                {isMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setIsMenuOpen(false)}
                    />

                    <motion.div
                      className="absolute right-0 top-full z-50 mt-2 w-60 origin-top-right rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 p-2 shadow-2xl shadow-slate-900/15 dark:shadow-black/50"
                      initial={{ opacity: 0, y: -8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.96 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <div className="px-3 pb-2 pt-1 md:hidden">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Olá, {formattedName(name)}</p>
                      </div>

                      <button
                        className={menuItemClass}
                        onClick={() => {
                          setIsWidgetOpen(true);
                          setIsMenuOpen(false);
                        }}
                      >
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 dark:bg-violet-500/15 text-violet-600 dark:text-violet-300">
                          <Landmark className="h-4 w-4" />
                        </span>
                        Conectar Banco
                      </button>

                      <button
                        className={menuItemClass}
                        onClick={() => {
                          router.push("/graficos");
                          setIsMenuOpen(false);
                        }}
                      >
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
                          <ChartColumnDecreasing className="h-4 w-4" />
                        </span>
                        Gráficos
                      </button>

                      <button
                        className={menuItemClass}
                        onClick={toggleTheme}
                      >
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-300">
                          {theme === "Dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                        </span>
                        {theme === "Dark" ? "Tema Claro" : "Tema Escuro"}
                      </button>

                      <div className="my-1.5 h-px bg-slate-100 dark:bg-white/10" />

                      <button
                        className={`${menuItemClass} text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10`}
                        onClick={handleLogout}
                      >
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300">
                          <LogOut className="h-4 w-4" />
                        </span>
                        Sair
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* - Cards - */}

        <TransactionCards isPrivate={isPrivate} />
      </div>

      {/* - Pluggy Connect Widget - */}

      {isWidgetOpen && (
        <div className="flex items-center justify-center fixed inset-0 z-50">
          <div>
            <PluggyConnect
              onSuccess={async (accountId) => {
                setIsWidgetOpen(false);
                try {
                  await syncTransactionsFromBank(accountId);
                  transactionContext?.fetchTransactions();
                } catch (error) {
                  console.error("Erro ao sincronizar transações:", error);
                }
              }}
              onError={() => setIsWidgetOpen(false)}
              onClose={() => setIsWidgetOpen(false)}
            />
          </div>
        </div>
      )}
    </header>
  );
};

export { Header };
