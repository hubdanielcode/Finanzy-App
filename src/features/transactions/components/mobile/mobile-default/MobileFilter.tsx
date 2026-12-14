import { Funnel, X } from "lucide-react";
import type { Transaction } from "../../../model/transactionTypes";
import { ExpenseOptions, IncomeOptions, PeriodOptions, TransactionTypeOptions } from "../../../model/transactionOptions";
import { FaSearch } from "react-icons/fa";
import { useEffect, useRef, useState } from "react";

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
  isMobileTransactionListOpen: boolean;
  setIsMobileTransactionListOpen: (isMobileTransactionOpen: boolean) => void;
}

const MobileFilter: React.FC<FilterProps> = ({
  searchQuery,
  setSearchQuery,
  filteredTransactions,
  type,
  setType,
  setPeriod,
  setCategory,
  setIsMobileTransactionListOpen,
}) => {
  /* - Estados de filtro - */

  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);
  const [open, setOpen] = useState<"period" | "type" | "category" | null>(null);

  const [selectedPeriod, setSelectedPeriod] = useState<string>("");
  const [selectedType, setSelectedType] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  /* - Definições - */

  const filterRef = useRef<HTMLDivElement | null>(null);

  /* - Funções - */

  // 1.Fechando o erro ao clicar fora

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setOpen(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 2. Limpando os filtros

  const clearFilters = () => {
    setSearchQuery("");

    setSelectedPeriod("");
    setSelectedType("");
    setSelectedCategory("");

    setType(null);
    setPeriod(null);
    setCategory("");
  };

  return (
    <>
      <div className="flex items-center gap-3 mb-4 mt-6 bg-transparent w-full max-w-fit overflow-auto">
        <Funnel className="h-8 w-8 rounded-xl bg-linear-to-br from-slate-950 via-indigo-950 to-slate-900 shadow-lg shadow-indigo-500/25 text-white p-1.5 ml-4" />
        <h1 className="font-bold text-2xl text-slate-900 dark:text-slate-100 bg-transparent">Filtrar Transações</h1>
        <button
          className="absolute right-4 top-6 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10 hover:bg-slate-200 dark:hover:bg-slate-700 h-8 w-8 rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-300"
          type="button"
          onClick={() => setIsMobileTransactionListOpen(false)}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-col sm:mt-8 bg-transparent sm:rounded-xl mx-auto w-full max-w-5xl">
        {/* - Searchbar - */}

        <div className="flex items-center gap-3 h-20 px-4">
          <div className="flex items-center bg-slate-50 dark:bg-slate-800 h-12 w-full border border-slate-200 dark:border-white/10 rounded-xl px-4">
            <FaSearch
              className="text-slate-500 dark:text-slate-400"
              size={16}
            />
            <input
              className="w-full outline-none text-slate-800 dark:text-slate-100 ml-2 bg-transparent placeholder:text-slate-400 dark:placeholder:text-slate-500"
              type="text"
              placeholder="Buscar transação por título..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* - Botão de abrir os filtros (só existe no desktop) - */}

          <button
            className="hidden sm:flex items-center gap-2 bg-linear-to-br from-slate-950 via-indigo-950 to-slate-900 font-semibold shadow-lg shadow-indigo-500/25 hover:from-slate-800 hover:via-indigo-800 hover:to-slate-800 text-white h-11 px-4 rounded-lg transition-colors"
            onClick={() => setIsFilterOpen((prev) => !prev)}
          >
            <Funnel className="text-white h-8 w-8 rounded-xl p-1" />
            Filtros
          </button>
        </div>

        {/* - Inputs - */}

        <div
          ref={filterRef}
          className={`grid grid-cols-1 sm:grid-cols-3 gap-4 px-4 ${isFilterOpen ? "block" : "block sm:hidden"}`}
        >
          {/* - Período - */}

          <div className="relative">
            <label className="font-semibold text-slate-500 dark:text-slate-400 mb-1 block">Período</label>
            <input
              readOnly
              value={selectedPeriod}
              placeholder="Todos os períodos"
              className="w-full h-12 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl px-4 cursor-pointer text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
              onClick={() => setOpen(open === "period" ? null : "period")}
            />

            {open === "period" && (
              <ul className="absolute z-10 mt-2 w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl shadow-xl shadow-slate-900/10 dark:shadow-black/40 max-h-60 overflow-y-auto">
                {PeriodOptions.map((option) => (
                  <li
                    key={option}
                    className="px-4 py-2 cursor-pointer text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-white/10 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
                    onClick={() => {
                      setSelectedPeriod(option);
                      setPeriod(option);
                      setOpen(null);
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
            <label className="font-semibold text-slate-500 dark:text-slate-400 mb-1 block">Tipo</label>
            <input
              readOnly
              value={selectedType}
              placeholder="Todos os tipos"
              className="w-full h-12 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl px-4 cursor-pointer text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
              onClick={() => setOpen(open === "type" ? null : "type")}
            />

            {open === "type" && (
              <ul className="absolute z-10 mt-2 w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl shadow-xl shadow-slate-900/10 dark:shadow-black/40">
                {TransactionTypeOptions.map((option) => (
                  <li
                    key={option}
                    className="px-4 py-2 cursor-pointer text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-white/10 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
                    onClick={() => {
                      setSelectedType(option);
                      setType(option);
                      setSelectedCategory("");
                      setCategory("");
                      setOpen(null);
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
            <label className="font-semibold text-slate-500 dark:text-slate-400 mb-1 block">Categoria</label>
            <input
              readOnly
              value={selectedCategory}
              placeholder="Todas as categorias"
              className="w-full h-12 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl px-4 cursor-pointer text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
              onClick={() => setOpen(open === "category" ? null : "category")}
            />

            {open === "category" && (
              <ul className="absolute z-10 mt-2 w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl shadow-xl shadow-slate-900/10 dark:shadow-black/40 max-h-72 overflow-y-auto">
                {type !== "Saída" && (
                  <>
                    <li className="px-4 py-2 font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">Entrada</li>
                    {IncomeOptions.map((option) => (
                      <li
                        key={option}
                        className="px-4 py-2 cursor-pointer text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-white/10 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
                        onClick={() => {
                          setSelectedCategory(option);
                          setCategory(option);
                          setOpen(null);
                        }}
                      >
                        {option}
                      </li>
                    ))}
                  </>
                )}

                {type !== "Entrada" && (
                  <>
                    <li className="px-4 py-2 font-semibold bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300">Saída</li>
                    {ExpenseOptions.map((option) => (
                      <li
                        key={option}
                        className="px-4 py-2 cursor-pointer text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-white/10 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
                        onClick={() => {
                          setSelectedCategory(option);
                          setCategory(option);
                          setOpen(null);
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
        </div>

        {/* - Footer - */}

        <div className="flex p-4 border-b border-slate-200 dark:border-white/10">
          <button
            onClick={clearFilters}
            className="flex items-center gap-2 font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
          >
            <X />
            Limpar filtros
          </button>

          <p className="font-semibold text-slate-500 dark:text-slate-400 flex flex-1 justify-center items-center">
            <span className="text-indigo-600 dark:text-indigo-400 pr-2">{filteredTransactions.length}</span>
            {filteredTransactions.length === 1 ? "Transação encontrada" : "Transações encontradas"}
          </p>
        </div>
      </div>
    </>
  );
};

export { MobileFilter };
