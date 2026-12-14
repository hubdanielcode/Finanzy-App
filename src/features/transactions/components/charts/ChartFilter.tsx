import { Funnel } from "lucide-react";
import { PeriodOptions } from "../../model/transactionOptions";
import type { Period } from "../../model/transactionTypes";
import { useRef } from "react";
import { motion } from "motion/react";

interface CategoryPieChartFilterProps {
  period: Period | undefined;
  setPeriod: (period: Period | undefined) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

interface MonthlyBarChartFilterProps {
  year: number | undefined;
  setYear: (year: number | undefined) => void;
  years: number[];
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export const CategoryPieChartFilter: React.FC<CategoryPieChartFilterProps> = ({
  period,
  setPeriod,
  isOpen,
  setIsOpen,
}) => {
  const filterRef = useRef<HTMLDivElement | null>(null);

  return (
    <div
      className="relative"
      ref={filterRef}
    >
      <motion.button
        className="flex items-center gap-2 bg-linear-to-br from-slate-950 via-indigo-950 to-slate-900 shadow-md shadow-indigo-500/25 hover:from-slate-800 hover:via-indigo-800 hover:to-slate-800 text-white text-sm h-8 sm:h-11 px-2 sm:px-4 rounded-xl font-semibold transition-all cursor-pointer"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <Funnel size={14} />
        Filtros
      </motion.button>

      {isOpen && (
        <div className="absolute right-0 top-12 z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-xl shadow-2xl shadow-slate-900/10 dark:shadow-black/40 overflow-hidden min-w-48">
          <motion.button
            className="w-full text-left px-4 py-2 text-sm cursor-pointer font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors border-b border-slate-100 dark:border-white/10"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setPeriod(undefined);
              setIsOpen(false);
            }}
          >
            Todos os períodos
          </motion.button>

          <ul>
            {PeriodOptions.map((option) => (
              <li
                key={option}
                className={`px-4 py-2 text-md cursor-pointer transition-colors hover:bg-slate-100 dark:hover:bg-white/10 hover:text-indigo-600 dark:hover:text-indigo-300 ${
                  period === option
                    ? "bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-semibold"
                    : "text-slate-600 dark:text-slate-300"
                }`}
                onClick={() => {
                  setPeriod(option);
                  setIsOpen(false);
                }}
              >
                {option}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

/* - Filtro que regula MonthlyBar e BalanceLine separadamente - */

const YearFilter: React.FC<MonthlyBarChartFilterProps> = ({
  year,
  setYear,
  years,
  isOpen,
  setIsOpen,
}) => {
  const filterRef = useRef<HTMLDivElement | null>(null);

  return (
    <div
      className="relative"
      ref={filterRef}
    >
      <motion.button
        className="flex items-center gap-2 bg-linear-to-br from-slate-950 via-indigo-950 to-slate-900 shadow-md shadow-indigo-500/25 hover:from-slate-800 hover:via-indigo-800 hover:to-slate-800 text-white text-sm h-8 sm:h-11 px-2 sm:px-4 rounded-xl font-semibold transition-all cursor-pointer"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <Funnel size={14} />
        Filtros
      </motion.button>

      {isOpen && (
        <div className="absolute right-0 top-12 z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-xl shadow-2xl shadow-slate-900/10 dark:shadow-black/40 overflow-hidden min-w-48">
          <motion.button
            className="w-full text-left px-4 py-2 text-sm cursor-pointer font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors border-b border-slate-100 dark:border-white/10"
            onClick={() => {
              setYear(undefined);
              setIsOpen(false);
            }}
          >
            Todos os anos
          </motion.button>

          <ul>
            {years.map((option) => (
              <li
                key={option}
                className={`px-4 py-2 text-md cursor-pointer transition-colors hover:bg-slate-100 dark:hover:bg-white/10 hover:text-indigo-600 dark:hover:text-indigo-300 ${
                  year === option
                    ? "bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-semibold"
                    : "text-slate-600 dark:text-slate-300"
                }`}
                onClick={() => {
                  setYear(option);
                  setIsOpen(false);
                }}
              >
                {option}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export const MonthlyBarChartFilter = YearFilter;
export const BalanceLineChartFilter = YearFilter;
