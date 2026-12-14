"use client";

import { FaPenSquare, FaPlusSquare } from "react-icons/fa";
import { LogOut, Sun, Moon, Menu, ChartColumnDecreasing, Landmark } from "lucide-react";
import { useContext, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../../../../supabase/supabase";
import { useAuthenticationContext } from "@/features/authentication/hooks/useAuthenticationContext";
import { PluggyConnect } from "@/features/transactions/components/PluggyConnect";
import { TransactionContext } from "@/features/transactions/context/TransactionContext";
import { syncTransactionsFromBank } from "@/features/transactions/services/pluggyService";
import { useThemeContext } from "@/shared/hooks/useThemeContext";
import { dropdownPanel } from "@/shared/utils/motion";

interface MobileActionBarProps {
  OpenForm: () => void;
  OpenTransactionList: () => void;
  OpenChart: () => void;
  onConnectBank?: () => void;
}

const MobileActionBar: React.FC<MobileActionBarProps> = ({ OpenForm, OpenTransactionList, OpenChart }) => {
  /* - Puxando do context - */

  const { name } = useAuthenticationContext();
  const { theme, toggleTheme } = useThemeContext();
  const transactionContext = useContext(TransactionContext);

  /* - Estados do menu - */

  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);

  /* - Puxando da pluggy - */

  const [isWidgetOpen, setIsWidgetOpen] = useState<boolean>(false);

  /* - Definições - */

  const router = useRouter();

  /* - Funções - */

  // 1. Desconecta e volta pra página inicial quando o usuário clica no botão de sair

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace("/");
  };

  // 2. Define qual nome vai aparecer na saudação

  const formattedName = (name: string) => {
    const parts = name.trim().split(/\s+/);

    if (parts.length <= 2) {
      return name;
    } else {
      return `${parts[0]} ${parts[parts.length - 1]}`;
    }
  };

  const menuItemClass =
    "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors hover:bg-slate-100 dark:hover:bg-white/10";

  return (
    <>
      <div className="mt-6 flex flex-1 flex-col gap-4 px-4 sm:hidden md:hidden">
        {/* - Saudação + Menu - */}

        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-col">
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Bem-vindo de volta</span>

            <span className="truncate text-lg font-bold text-slate-900 dark:text-slate-100">Olá, {formattedName(name)} !</span>
          </div>

          <button
            type="button"
            aria-label="Abrir menu"
            aria-expanded={isMenuOpen}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 shadow-sm transition-colors hover:border-indigo-400/60 hover:text-indigo-600 dark:hover:text-indigo-300"
            onClick={() => setIsMenuOpen((prev) => !prev)}
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>

        {/* - Dropdown do menu - */}

        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              variants={dropdownPanel}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="flex flex-col rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 p-2 shadow-xl shadow-slate-900/10 dark:shadow-black/50"
            >
              <button
                type="button"
                className={menuItemClass}
                onClick={() => {
                  OpenChart();
                  setIsMenuOpen(false);
                }}
              >
                <ChartColumnDecreasing className="h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                Mostrar Gráficos
              </button>

              <button
                type="button"
                className={menuItemClass}
                onClick={() => {
                  setIsWidgetOpen(true);
                  setIsMenuOpen(false);
                }}
              >
                <Landmark className="h-5 w-5 shrink-0 text-violet-600 dark:text-violet-400" />
                Conectar Banco
              </button>

              <button
                type="button"
                className={menuItemClass}
                onClick={toggleTheme}
              >
                {theme === "Dark" ? (
                  <>
                    <Sun className="h-5 w-5 shrink-0 text-amber-500" />
                    Tema Claro
                  </>
                ) : (
                  <>
                    <Moon className="h-5 w-5 shrink-0 text-slate-500 dark:text-slate-400" />
                    Tema Escuro
                  </>
                )}
              </button>

              <button
                type="button"
                className={`${menuItemClass} text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10`}
                onClick={handleLogout}
              >
                <LogOut className="h-5 w-5 shrink-0" />
                Sair
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* - Botões de ação - */}

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-linear-to-br from-slate-950 via-indigo-950 to-slate-900 hover:from-slate-800 hover:via-indigo-800 hover:to-slate-800 px-3 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition-all active:scale-[0.98]"
            onClick={() => OpenForm()}
          >
            <FaPlusSquare className="h-5 w-5 shrink-0" />
            Nova Transação
          </button>

          <button
            type="button"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900 px-3 py-3 text-sm font-bold text-slate-700 dark:text-slate-200 shadow-sm transition-colors hover:border-indigo-400/60 hover:text-indigo-600 dark:hover:text-indigo-300"
            onClick={() => OpenTransactionList()}
          >
            <FaPenSquare className="h-5 w-5 shrink-0 text-indigo-500" />
            Exibir Transações
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isWidgetOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center"
          >
            <PluggyConnect
              onSuccess={async (accountId) => {
                setIsWidgetOpen(false);
                try {
                  await syncTransactionsFromBank(accountId);
                  await transactionContext?.fetchTransactions();
                } catch (error) {
                  console.error("Erro ao sincronizar transações:", error);
                }
              }}
              onError={() => setIsWidgetOpen(false)}
              onClose={() => setIsWidgetOpen(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export { MobileActionBar };
