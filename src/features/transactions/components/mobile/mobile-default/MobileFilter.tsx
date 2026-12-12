import { Funnel, X } from "lucide-react";
import type { Transaction } from "../../../model/transactionTypes";
import {
  ExpenseOptions,
  IncomeOptions,
  PeriodOptions,
  TransactionTypeOptions,
} from "../../../model/transactionOptions";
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
        <Funnel className="h-8 w-8 rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 shadow-lg shadow-indigo-950/40 text-white p-1.5 ml-4" />
        <h1 className="font-bold text-2xl text-white bg-transparent">
          Filtrar Transações
        </h1>
        <button
          className="absolute right-4 top-6 bg-white/10 border border-white/15 hover:bg-white/20 h-8 w-8 rounded-xl flex items-center justify-center text-white"
          type="button"
          onClick={() => setIsMobileTransactionListOpen(false)}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-col sm:mt-8 bg-transparent sm:rounded-xl mx-auto w-full max-w-5xl">
        {/* - Searchbar - */}

        <div className="flex items-center gap-3 h-20 px-4">
          <div className="flex items-center bg-white/95 h-12 w-full border border-white/20 rounded-xl px-4">
            <FaSearch className="text-slate-500" size={16} />
            <input
              className="w-full outline-none text-slate-800 ml-2 bg-transparent placeholder:text-slate-400"
              type="text"
              placeholder="Buscar transação por título..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* - Botão de abrir os filtros (só existe no desktop) - */}

          <button
            className="hidden sm:flex items-center gap-2 bg-linear-to-r from-indigo-500 to-violet-600 font-semibold shadow-lg shadow-indigo-950/40 hover:from-indigo-400 hover:to-violet-500 text-white h-11 px-4 rounded-lg transition-colors"
            onClick={() => setIsFilterOpen((prev) => !prev)}
          >
            <Funnel className="text-white h-8 w-8 rounded-xl p-1" />
            Filtros
          </button>
        </div>

        {/* - Inputs - */}

        <div
          ref={filterRef}
          className={`grid grid-cols-1 sm:grid-cols-3 gap-4 px-4 ${
            isFilterOpen ? "block" : "block sm:hidden"
          }`}
        >
          {/* - Período - */}

          <div className="relative">
            <label className="font-semibold text-slate-300 mb-1 block">
              Período
            </label>
            <input
              readOnly
              value={selectedPeriod}
              placeholder="Todos os períodos"
              className="w-full h-12 bg-white/95 border border-white/20 rounded-xl px-4 cursor-pointer text-slate-800 placeholder:text-slate-400"
              onClick={() => setOpen(open === "period" ? null : "period")}
            />

            {open === "period" && (
              <ul className="absolute z-10 mt-2 w-full bg-slate-900/95 border border-white/15 rounded-xl shadow-2xl shadow-black/50 backdrop-blur-xl max-h-60 overflow-y-auto">
                {PeriodOptions.map((option) => (
                  <li
                    key={option}
                    className="px-4 py-2 cursor-pointer text-slate-300 hover:bg-white/10 hover:text-indigo-200 transition-colors"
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
            <label className="font-semibold text-slate-300 mb-1 block">
              Tipo
            </label>
            <input
              readOnly
              value={selectedType}
              placeholder="Todos os tipos"
              className="w-full h-12 bg-white/95 border border-white/20 rounded-xl px-4 cursor-pointer text-slate-800 placeholder:text-slate-400"
              onClick={() => setOpen(open === "type" ? null : "type")}
            />

            {open === "type" && (
              <ul className="absolute z-10 mt-2 w-full bg-slate-900/95 border border-white/15 rounded-xl shadow-2xl shadow-black/50 backdrop-blur-xl">
                {TransactionTypeOptions.map((option) => (
                  <li
                    key={option}
                    className="px-4 py-2 cursor-pointer text-slate-300 hover:bg-white/10 hover:text-indigo-200 transition-colors"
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
            <label className="font-semibold text-slate-300 mb-1 block">
              Categoria
            </label>
            <input
              readOnly
              value={selectedCategory}
              placeholder="Todas as categorias"
              className="w-full h-12 bg-white/95 border border-white/20 rounded-xl px-4 cursor-pointer text-slate-800 placeholder:text-slate-400"
              onClick={() => setOpen(open === "category" ? null : "category")}
            />

            {open === "category" && (
              <ul className="absolute z-10 mt-2 w-full bg-slate-900/95 border border-white/15 rounded-xl shadow-2xl shadow-black/50 backdrop-blur-xl max-h-72 overflow-y-auto">
                {type !== "Saída" && (
                  <>
                    <li className="px-4 py-2 font-semibold bg-indigo-500/20 text-indigo-200">
                      Entrada
                    </li>
                    {IncomeOptions.map((option) => (
                      <li
                        key={option}
                        className="px-4 py-2 cursor-pointer text-slate-300 hover:bg-white/10 hover:text-indigo-200 transition-colors"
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
                    <li className="px-4 py-2 font-semibold bg-rose-500/20 text-rose-200">
                      Saída
                    </li>
                    {ExpenseOptions.map((option) => (
                      <li
                        key={option}
                        className="px-4 py-2 cursor-pointer text-slate-300 hover:bg-white/10 hover:text-indigo-200 transition-colors"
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

        <div className="flex p-4 border-b w-screen border-white/10">
          <button
            onClick={clearFilters}
            className="flex items-center gap-2 font-semibold text-slate-300 hover:text-white transition-colors"
          >
            <X />
            Limpar filtros
          </button>

          <p className="font-semibold text-slate-300 flex flex-1 justify-center items-center">
            <span className="text-indigo-300 pr-2">
              {filteredTransactions.length}
            </span>
            {filteredTransactions.length === 1
              ? "Transação encontrada"
              : "Transações encontradas"}
          </p>
        </div>
      </div>
    </>
  );
};

export { MobileFilter };
