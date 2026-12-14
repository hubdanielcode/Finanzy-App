import { UniqueTransaction } from "./UniqueTransaction";
import { LandscapeUniqueTransaction } from "./mobile/mobile-landscape/LandscapeUniqueTransactions";
import { ExpenseOptions, IncomeOptions } from "../model/transactionOptions";
import type { Transaction } from "../model/transactionTypes";
import { Pagination } from "../../../shared/components/Pagination";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { useTransactionContext } from "../hooks/useTransactionContext";
import { transactionListVariants } from "../model/variants";
import { staggerContainer, staggerItem } from "@/shared/utils/motion";

type Variant = "desktop" | "landscape";

interface TransactionListProps {
  transactions: Transaction[];
  variant: Variant;
}

const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  variant,
}) => {
  /* - Puxando do context - */

  const { isLoading } = useTransactionContext();

  /* - Definições - */

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // 1. Ordena as transações por data (mais recentes primeiro) e pagina

  const { paginatedTransactions, totalPages, pages, startIndex, endIndex } =
    useMemo(() => {
      const toTimestamp = (date: string) => {
        const [year, month, day] = date.split("-").map(Number);
        if (!year || !month || !day) return 0;
        return new Date(year, month - 1, day).getTime();
      };

      const sorted = [...transactions].sort(
        (a, b) => toTimestamp(b.date) - toTimestamp(a.date),
      );

      const total = Math.ceil(sorted.length / itemsPerPage);
      const start = (currentPage - 1) * itemsPerPage;
      const end = start + itemsPerPage;

      return {
        paginatedTransactions: sorted.slice(start, end),
        totalPages: total,
        pages: Array.from({ length: total }, (_, index) => index + 1),
        startIndex: start,
        endIndex: end,
      };
    }, [transactions, currentPage, itemsPerPage]);

  // 2. Agrupa visualmente por dia, exibindo o cabeçalho apenas uma vez

  const rows = paginatedTransactions.map((transaction, index) => ({
    transaction,
    showDateHeader:
      index === 0 ||
      paginatedTransactions[index - 1]?.date !== transaction.date,
  }));

  return (
    <div className={transactionListVariants.wrapper[variant]}>
      <div className="my-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Histórico de Transações
        </h1>

        <span className="hidden shrink-0 rounded-full border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-900 px-3 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300 sm:inline-flex">
          {transactions.length}{" "}
          {transactions.length === 1 ? "transação" : "transações"}
        </span>
      </div>

      {isLoading && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mx-auto py-8 font-medium text-base text-slate-500 dark:text-slate-400"
        >
          Carregando lista de transações...
        </motion.p>
      )}

      {transactions.length > 0 && !isLoading && (
        <div>
          <motion.ul
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="flex flex-col gap-3"
          >
            {rows
              .filter(
                ({ transaction }) =>
                  transaction.id !== null && transaction.id !== undefined,
              )
              .map(({ transaction, showDateHeader }) => (
                <motion.li
                  key={transaction.id}
                  variants={staggerItem}
                  layout
                  className="list-none"
                >
                  {variant === "landscape" ? (
                    <LandscapeUniqueTransaction
                      transaction={transaction}
                      ExpenseOptions={ExpenseOptions}
                      IncomeOptions={IncomeOptions}
                    />
                  ) : (
                    <UniqueTransaction
                      transaction={transaction}
                      ExpenseOptions={ExpenseOptions}
                      IncomeOptions={IncomeOptions}
                      showDateHeader={showDateHeader}
                    />
                  )}
                </motion.li>
              ))}
          </motion.ul>

          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              totalPages={totalPages}
              startIndex={startIndex}
              endIndex={endIndex}
              pages={pages}
              itemsPerPage={itemsPerPage}
              setItemsPerPage={setItemsPerPage}
            />
          )}
        </div>
      )}

      {!transactions.length && !isLoading && (
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto py-10 font-medium text-base text-slate-500 dark:text-slate-400"
        >
          Ainda não há transações na lista.
        </motion.p>
      )}
    </div>
  );
};

export { TransactionList };
