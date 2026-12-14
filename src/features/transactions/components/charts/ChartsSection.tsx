"use client";

import { X, ChartColumnDecreasing } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState, useMemo } from "react";
import { CategoryPieChart, BalanceLineChart, MonthlyBarChart } from "../..";
import { useBalanceChartData } from "../../hooks/useBalanceChartData";
import { useYearlyChartData } from "../../hooks/useYearlyChartData";
import { useCategoryChartData } from "../../hooks/useCategoryChartData";
import {
  MonthlyBarChartFilter,
  CategoryPieChartFilter,
  BalanceLineChartFilter,
} from "./ChartFilter";
import type { Period } from "../../model/transactionTypes";
import { useTransactionContext } from "../../hooks/useTransactionContext";
import { motion } from "motion/react";
import { useMobileContext } from "../../hooks/useMobileContext";
import { staggerContainer, staggerItem } from "@/shared/utils/motion";

const ChartsSection = () => {
  /* - Puxando do context - */

  const { transactions } = useTransactionContext();
  const { isMobileChartOpen, setIsMobileChartOpen } = useMobileContext();

  /* - Estados do BalanceLineChart - */

  const [lineYear, setLineYear] = useState<number | undefined>(undefined);
  const [isBalanceFilterOpen, setIsBalanceFilterOpen] = useState(false);

  /* - Estados do CategoryPieChart - */

  const [expensePeriod, setExpensePeriod] = useState<Period | undefined>(
    undefined,
  );
  const [isExpenseFilterOpen, setIsExpenseFilterOpen] = useState(false);

  const [incomePeriod, setIncomePeriod] = useState<Period | undefined>(
    undefined,
  );
  const [isIncomeFilterOpen, setIsIncomeFilterOpen] = useState(false);

  /* - Estados do MonthlyBarChart - */

  const [year, setYear] = useState<number | undefined>(undefined);
  const [isMonthlyFilterOpen, setIsMonthlyFilterOpen] = useState(false);

  /* - Definições - */

  const yearlyData = useYearlyChartData({ year });
  const balanceData = useBalanceChartData(lineYear);
  const expenseData = useCategoryChartData("Saída", expensePeriod);
  const incomeData = useCategoryChartData("Entrada", incomePeriod);

  const pathname = usePathname();
  const isChartsPage = pathname === "/graficos";
  const router = useRouter();

  const wrapperClass = isChartsPage
    ? "min-h-screen bg-[#F5F5F5] dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300"
    : `fixed inset-0 z-40 sm:hidden overflow-y-auto bg-[#F5F5F5] dark:bg-slate-950 text-slate-900 dark:text-slate-100 ${
        isMobileChartOpen ? "block" : "hidden"
      }`;

  /* - Funções - */

  // 1. Separa as transações de cada ano

  const years = useMemo(
    () =>
      [
        ...new Set(
          transactions.map((transaction) =>
            new Date(transaction.date + "T00:00:00").getFullYear(),
          ),
        ),
      ].sort((a, b) => b - a),
    [transactions],
  );
  // 2. Volta para a página principal ao clicar no botão "X"

  const handleClose = () =>
    isChartsPage
      ? router.push("/pagina-principal")
      : setIsMobileChartOpen(false);

  return (
    <div className={wrapperClass}>
      {/* - Header - */}

      <div className="sticky top-0 z-10 flex items-center gap-3 px-4 sm:px-8 py-4 w-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-b border-slate-200/80 dark:border-white/10 shadow-[0_10px_30px_-24px_rgba(15,23,42,0.45)]">
        <ChartColumnDecreasing className="bg-linear-to-br from-blue-600 via-indigo-600 to-violet-600 text-white h-10 w-10 rounded-xl p-2 shrink-0 shadow-lg shadow-indigo-500/25" />

        <h1 className="font-bold text-lg sm:text-2xl tracking-tight text-slate-900 dark:text-slate-100 truncate">
          Resumo Mensal
        </h1>

        <motion.button
          className="ml-auto bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-white/10 h-10 w-10 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer shrink-0 transition-colors"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          type="button"
          aria-label="close-charts"
          onClick={handleClose}
        >
          <X className="h-5 w-5" />
        </motion.button>
      </div>

      {/* - Gráficos de barras e linha - */}

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="flex flex-col sm:grid sm:grid-cols-[1fr_1fr] md:grid md:grid-cols-[1fr_1fr] gap-5 px-4 sm:px-6 pt-6 max-w-7xl mx-auto"
      >
        {/* - Entradas e Saídas por Mês - */}

        <motion.div
          variants={staggerItem}
          className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200/80 dark:border-white/10 shadow-[0_18px_45px_-24px_rgba(15,23,42,0.35)] hover:border-indigo-200 dark:hover:border-indigo-500/40 transition-colors"
        >
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-white/10 gap-2">
            <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm font-bold uppercase tracking-wider leading-tight whitespace-nowrap">
              Entradas e Saídas por Mês
              {year && (
                <span className="ml-2 text-xs font-semibold normal-case text-indigo-600 dark:text-indigo-300">
                  {year}
                </span>
              )}
            </p>

            <MonthlyBarChartFilter
              year={year}
              setYear={setYear}
              years={years}
              isOpen={isMonthlyFilterOpen}
              setIsOpen={setIsMonthlyFilterOpen}
            />
          </div>

          <MonthlyBarChart data={yearlyData} />
        </motion.div>

        {/* - Saldo por Mês - */}

        <motion.div
          variants={staggerItem}
          className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200/80 dark:border-white/10 shadow-[0_18px_45px_-24px_rgba(15,23,42,0.35)] hover:border-indigo-200 dark:hover:border-indigo-500/40 transition-colors"
        >
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-white/10 gap-2">
            <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm font-bold uppercase tracking-wider leading-tight">
              Saldo por mês
              {lineYear && (
                <span className="ml-2 text-xs font-semibold normal-case text-indigo-600 dark:text-indigo-300">
                  {lineYear}
                </span>
              )}
            </p>

            <BalanceLineChartFilter
              year={lineYear}
              setYear={setLineYear}
              years={years}
              isOpen={isBalanceFilterOpen}
              setIsOpen={setIsBalanceFilterOpen}
            />
          </div>

          <BalanceLineChart data={balanceData} />
        </motion.div>
      </motion.div>

      {/* - Gráficos de pizza - */}

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="flex flex-col sm:grid sm:grid-cols-[1fr_1fr] md:grid md:grid-cols-[1fr_1fr] gap-5 px-4 sm:px-6 py-5 sm:py-6 max-w-7xl mx-auto"
      >
        {/* - Categorias de Saída - */}

        <motion.div
          variants={staggerItem}
          className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200/80 dark:border-white/10 shadow-[0_18px_45px_-24px_rgba(15,23,42,0.35)] hover:border-indigo-200 dark:hover:border-indigo-500/40 transition-colors"
        >
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-white/10 gap-2">
            <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm font-bold uppercase tracking-wider leading-tight">
              Categorias de Saída
              {expensePeriod && (
                <span className="ml-2 text-xs font-semibold normal-case text-indigo-600 dark:text-indigo-300">
                  {expensePeriod}
                </span>
              )}
            </p>

            <CategoryPieChartFilter
              period={expensePeriod}
              setPeriod={setExpensePeriod}
              isOpen={isExpenseFilterOpen}
              setIsOpen={setIsExpenseFilterOpen}
            />
          </div>

          <CategoryPieChart data={expenseData} />
        </motion.div>

        {/* - Categorias de Entrada - */}

        <motion.div
          variants={staggerItem}
          className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200/80 dark:border-white/10 shadow-[0_18px_45px_-24px_rgba(15,23,42,0.35)] hover:border-indigo-200 dark:hover:border-indigo-500/40 transition-colors"
        >
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-white/10 gap-2">
            <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm font-bold uppercase tracking-wider leading-tight">
              Categorias de Entrada
              {incomePeriod && (
                <span className="ml-2 text-xs font-semibold normal-case text-indigo-600 dark:text-indigo-300">
                  {incomePeriod}
                </span>
              )}
            </p>

            <CategoryPieChartFilter
              period={incomePeriod}
              setPeriod={setIncomePeriod}
              isOpen={isIncomeFilterOpen}
              setIsOpen={setIsIncomeFilterOpen}
            />
          </div>

          <CategoryPieChart data={incomeData} />
        </motion.div>
      </motion.div>
    </div>
  );
};

export { ChartsSection };
