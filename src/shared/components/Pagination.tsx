import { useEffect, useRef, useState } from "react";
import { pageLimitOptions } from "@/features/transactions/utils/paginationDropdownOptions";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";

interface PaginationProps {
  currentPage: number;
  setCurrentPage: (page: number) => void;
  totalPages: number;
  startIndex: number;
  endIndex: number;
  pages: number[];
  itemsPerPage: number;
  setItemsPerPage: (itemsPerPage: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({ currentPage, setCurrentPage, totalPages, pages, itemsPerPage, setItemsPerPage }) => {
  /* - Estados de dropdown de page limit - */

  const [isPageLimitDropdownOpen, setIsPageLimitDropdownOpen] = useState<boolean>(false);

  /* - Definições - */

  const PageLimitDropdownRef = useRef<HTMLDivElement>(null);

  /* - Funções - */

  // 1. Passa para a próxima página ao clicar no botão

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  // 2. Volta para a página anterior página ao clicar no botão

  const handlePreviousPage = () => {
    if (currentPage !== 1) setCurrentPage(currentPage - 1);
  };

  // 3. Muda a página para a página equivalente ao número clicado

  const handleSetPage = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  // 4. Fecha o dropdown de itens por página ao clicar fora

  useEffect(() => {
    const handleClickAnywhere = (event: MouseEvent) => {
      if (PageLimitDropdownRef.current && !PageLimitDropdownRef.current.contains(event.target as Node)) {
        setIsPageLimitDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickAnywhere);

    return () => {
      document.removeEventListener("mousedown", handleClickAnywhere);
    };
  }, [isPageLimitDropdownOpen]);

  const navButtonClass =
    "flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300 disabled:cursor-not-allowed disabled:opacity-35";

  return (
    <div className="relative my-6 flex w-full flex-col gap-4 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-slate-900 px-4 py-4 shadow-[0_18px_45px_-24px_rgba(15,23,42,0.35)] transition-colors sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="flex flex-col gap-3 sm:gap-4">
        <p className="text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
          Mostrando Página <strong className="font-semibold text-slate-900 dark:text-slate-100">{currentPage}</strong> de{" "}
          <strong className="font-semibold text-slate-900 dark:text-slate-100">{totalPages}</strong>
        </p>

        <div className="flex items-center gap-2">
          <p className="whitespace-nowrap text-xs font-semibold text-slate-500 dark:text-slate-400 sm:text-sm">Itens por página:</p>

          {/* - Dropdown - */}

          <div
            className="relative h-9 w-12"
            ref={PageLimitDropdownRef}
          >
            <div
              className={`absolute left-0 top-0 flex items-center overflow-x-hidden rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 transition-all duration-300 ease-in-out ${
                isPageLimitDropdownOpen ? "z-20 shadow-xl shadow-slate-900/10" : "shadow-sm"
              }`}
              onClick={() => setIsPageLimitDropdownOpen((prev) => !prev)}
            >
              {pageLimitOptions
                .filter((option) => isPageLimitDropdownOpen || option === itemsPerPage)
                .map((option) => (
                  <div
                    className="flex h-9 w-12 cursor-pointer items-center justify-center border-r border-slate-100 dark:border-white/10 text-sm font-medium transition-colors last:border-none hover:bg-indigo-50 hover:text-indigo-700 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300"
                    key={option}
                    onClick={(e) => {
                      if (!isPageLimitDropdownOpen) return;
                      e.stopPropagation();
                      setItemsPerPage(option);
                      setIsPageLimitDropdownOpen(false);
                      setCurrentPage(1);
                    }}
                  >
                    {option}
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>

      {/* - Botões - */}

      <div className="flex items-center justify-center gap-1.5">
        <button
          type="button"
          className={navButtonClass}
          onClick={handlePreviousPage}
          disabled={currentPage === 1}
          aria-label="Página anterior"
        >
          <FaArrowLeft className="h-3.5 w-3.5" />
        </button>

        {pages.map((page) => (
          <button
            type="button"
            className={`flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-lg px-2 text-sm font-semibold transition-all ${
              currentPage === page
                ? "bg-linear-to-br from-slate-950 via-indigo-950 to-slate-900 text-white shadow-sm shadow-indigo-500/30"
                : "border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300"
            }`}
            key={page}
            onClick={() => handleSetPage(page)}
            aria-current={currentPage === page ? "page" : undefined}
          >
            {page}
          </button>
        ))}

        <button
          type="button"
          className={navButtonClass}
          onClick={handleNextPage}
          disabled={currentPage === totalPages}
          aria-label="Próxima página"
        >
          <FaArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

export { Pagination };
