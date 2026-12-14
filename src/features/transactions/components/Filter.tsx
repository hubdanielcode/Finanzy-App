import { Funnel, X, Search, ChevronDown } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import type { Transaction } from "../model/transactionTypes";
import { IncomeOptions, ExpenseOptions } from "../model/transactionOptions";
import { TransactionTypeOptions, PeriodOptions } from "../model/transactionOptions";
import { AnimatePresence, motion } from "motion/react";
import { dropdownPanel } from "@/shared/utils/motion";

interface FilterProps {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  filteredTransactions: Transaction[];
  type: "Entrada" | "Saída" | null;
  setType: (type: "Entrada" | "Saída" | null) => void;
  period: Transaction["period"] | null;
  setPeriod: (period: Transaction["period"] | null) => void;
  category: string;
  setCategory: (category: string) => void;
}

const selectClass =
  "w-full bg-slate-50 dark:bg-slate-800 h-11 border border-slate-200 dark:border-white/10 rounded-xl px-3.5 pr-9 cursor-pointer text-sm font-medium text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none transition-all duration-200 hover:border-slate-300 dark:hover:border-slate-600 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20";

const itemClass = "px-3 py-2 text-sm font-medium cursor-pointer transition-colors text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-white/10 hover:text-indigo-700 dark:hover:text-indigo-300";

const Filter: React.FC<FilterProps> = ({ searchQuery, setSearchQuery, filteredTransactions, type, setType, setPeriod, setCategory }) => {
  /* - Estados de categoria - */

  const [isCategoryOpen, setIsCategoryOpen] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  /* - Estados de tipo - */

  const [isTypeOpen, setIsTypeOpen] = useState<boolean>(false);
  const [selectedType, setSelectedType] = useState<string>("");

  /* - Estados de período - */

  const [isPeriodOpen, setIsPeriodOpen] = useState<boolean>(false);
  const [selectedPeriod, setSelectedPeriod] = useState<string>("");

  /* - Estados de filtro - */

  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);

  /* - Definições - */

  const filterRef = useRef<HTMLDivElement | null>(null);

  const activeFilters = [selectedPeriod, selectedType, selectedCategory].filter(Boolean).length;

  /* - Funções - */

  // 1. Limpa os filtros

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedPeriod("");
    setSelectedType("");
    setSelectedCategory("");
    setType(null);
    setPeriod(null);
    setCategory("");
  };

  // 2. Fecha o erro ao clicar fora

  useEffect(() => {
    const handleClickAnywhere = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setIsCategoryOpen(false);
        setIsPeriodOpen(false);
        setIsTypeOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickAnywhere);
    return () => document.removeEventListener("mousedown", handleClickAnywhere);
  }, [isCategoryOpen, isPeriodOpen, isTypeOpen]);

  return (
    <div className="mt-8 mb-2 w-full rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-slate-900 text-base shadow-[0_18px_45px_-24px_rgba(15,23,42,0.35)] transition-colors">
      {/* - Searchbar - */}

      <div className="flex items-center gap-2.5 p-4">
        <div className="flex items-center h-11 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800 px-3.5 text-base transition-all duration-200 focus-within:border-indigo-500 focus-within:bg-white dark:focus-within:bg-slate-800 focus-within:ring-2 focus-within:ring-indigo-500/20">
          <Search className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" />

          <input
            className="ml-2.5 w-full bg-transparent outline-none text-sm font-medium text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
            type="text"
            placeholder="Buscar transação por título..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          {searchQuery && (
            <button
              type="button"
              aria-label="Limpar busca"
              onClick={() => setSearchQuery("")}
              className="shrink-0 rounded-lg p-1 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <motion.button
          className="relative flex items-center gap-2 h-11 px-4 shrink-0 rounded-xl bg-linear-to-br from-slate-950 via-indigo-950 to-slate-900 shadow-md shadow-indigo-500/25 hover:from-slate-800 hover:via-indigo-800 hover:to-slate-800 text-white text-sm font-semibold transition-all cursor-pointer"
          whileTap={{ scale: 0.97 }}
          onClick={() => setIsFilterOpen(!isFilterOpen)}
        >
          <Funnel size={14} />
          <span className="hidden sm:inline">Filtros</span>

          {activeFilters > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white/25 px-1 text-[11px] font-bold">{activeFilters}</span>
          )}
        </motion.button>
      </div>

      {/* - Inputs - */}

      <AnimatePresence initial={false}>
        {isFilterOpen && (
          <motion.div
            variants={dropdownPanel}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative grid grid-cols-1 sm:grid-cols-3 gap-3 px-4 pb-1"
            ref={filterRef}
          >
            {/* - Período - */}

            <div className="relative">
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Período</label>

              <div className="relative">
                <input
                  className={selectClass}
                  type="text"
                  placeholder="Todos os períodos"
                  value={selectedPeriod}
                  readOnly
                  onClick={() => {
                    setIsPeriodOpen((prev) => !prev);
                    setIsTypeOpen(false);
                    setIsCategoryOpen(false);
                  }}
                />
                <ChevronDown
                  className={`pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-transform duration-200 ${
                    isPeriodOpen ? "rotate-180" : ""
                  }`}
                />
              </div>

              {isPeriodOpen && (
                <ul className="absolute z-20 mt-2 max-h-60 w-full overflow-y-auto rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 p-1.5 shadow-xl shadow-slate-900/10 dark:shadow-black/40 no-scrollbar">
                  {PeriodOptions.map((option) => (
                    <li
                      className={itemClass}
                      key={option}
                      onClick={() => {
                        setSelectedPeriod(option);
                        setPeriod(option);
                        setIsPeriodOpen(false);
                      }}
                    >
                      {option}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* - Tipo - */}

            <div className="relative">
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Tipo</label>

              <div className="relative">
                <input
                  className={selectClass}
                  type="text"
                  placeholder="Todos os tipos"
                  value={selectedType}
                  readOnly
                  onClick={() => {
                    setIsTypeOpen((prev) => !prev);
                    setIsPeriodOpen(false);
                    setIsCategoryOpen(false);
                  }}
                />
                <ChevronDown
                  className={`pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-transform duration-200 ${
                    isTypeOpen ? "rotate-180" : ""
                  }`}
                />
              </div>

              {isTypeOpen && (
                <ul className="absolute z-20 mt-2 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 p-1.5 shadow-xl shadow-slate-900/10 dark:shadow-black/40">
                  {TransactionTypeOptions.map((option) => (
                    <li
                      className={itemClass}
                      key={option}
                      onClick={() => {
                        setSelectedType(option);
                        setType(option);
                        setIsTypeOpen(false);
                        setCategory("");
                        setSelectedCategory("");
                      }}
                    >
                      {option}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* - Categoria - */}

            <div className="relative">
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Categoria</label>

              <div className="relative">
                <input
                  className={selectClass}
                  type="text"
                  placeholder="Todas as categorias"
                  value={selectedCategory}
                  readOnly
                  onClick={() => {
                    setIsCategoryOpen((prev) => !prev);
                    setIsPeriodOpen(false);
                    setIsTypeOpen(false);
                  }}
                />
                <ChevronDown
                  className={`pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-transform duration-200 ${
                    isCategoryOpen ? "rotate-180" : ""
                  }`}
                />
              </div>

              {isCategoryOpen && (
                <ul className="absolute z-20 mt-2 max-h-72 w-full overflow-y-auto rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 p-1.5 shadow-xl shadow-slate-900/10 dark:shadow-black/40 no-scrollbar">
                  {type !== "Saída" && (
                    <>
                      <li className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wider text-emerald-600">Entrada</li>
                      {IncomeOptions.map((option) => (
                        <li
                          key={option}
                          className={itemClass}
                          onClick={() => {
                            setSelectedCategory(option);
                            setCategory(option);
                            setIsCategoryOpen(false);
                            setType("Entrada");
                            setSelectedType("Entrada");
                          }}
                        >
                          {option}
                        </li>
                      ))}
                    </>
                  )}

                  {type !== "Entrada" && (
                    <>
                      <li className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wider text-rose-600">Saída</li>
                      {ExpenseOptions.map((option) => (
                        <li
                          key={option}
                          className={itemClass}
                          onClick={() => {
                            setSelectedCategory(option);
                            setCategory(option);
                            setIsCategoryOpen(false);
                            setType("Saída");
                            setSelectedType("Saída");
                          }}
                        >
                          {option}
                        </li>
                      ))}
                    </>
                  )}
                </ul>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* - Footer - */}

      <div className="flex items-center justify-between gap-4 px-4 py-3.5">
        <motion.button
          className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer transition-colors disabled:opacity-40"
          whileTap={{ scale: 0.97 }}
          onClick={handleClearFilters}
        >
          <X className="h-4 w-4" />
          Limpar Filtros
        </motion.button>

        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          <span className="mr-1.5 font-bold text-indigo-600 dark:text-indigo-400">{filteredTransactions.length}</span>
          {filteredTransactions.length === 1 ? "Transação Encontrada" : "Transações Encontradas"}
        </p>
      </div>
    </div>
  );
};

export { Filter };
