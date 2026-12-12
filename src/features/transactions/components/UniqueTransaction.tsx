import { LuDot } from "react-icons/lu";
import type { Transaction } from "../model/transactionTypes";
import { FaPenAlt, FaTrashAlt } from "react-icons/fa";
import { parseTransactionDate } from "@/shared/utils/date";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useState } from "react";
import { Modal } from "./Modal";
import { ExpenseIcons, IncomeIcons } from "../model/categoryIcons";
import { useTransactionContext } from "../hooks/useTransactionContext";
import { motion } from "motion/react";

interface UniqueTransactionProps {
  transaction: Transaction;
  ExpenseOptions: string[];
  IncomeOptions: string[];
  /** Permite esconder o cabeçalho de data quando a lista já o agrupa */
  showDateHeader?: boolean;
}

const UniqueTransaction: React.FC<UniqueTransactionProps> = ({
  transaction,
  ExpenseOptions,
  IncomeOptions,
  showDateHeader = true,
}) => {
  /* - Puxando do context - */

  const { handleDeleteTransaction, handleUpdateTransaction } =
    useTransactionContext();

  /* - Estados do modal - */

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  /* - Funções - */

  // 1. Atualiza os dados da transação escolhida

  const handleUpdate = (updated: Transaction) => {
    handleUpdateTransaction(updated);
    setIsModalOpen(false);
  };

  /* - Definições - */

  const transactionDate = parseTransactionDate(transaction.date);

  const formattedDate = transactionDate
    ? format(transactionDate, "EEEE, dd 'de' MMMM 'de' yyyy", {
        locale: ptBR,
      }).toUpperCase()
    : "DATA INVÁLIDA";

  const anotherFormattedDate = transactionDate
    ? format(transactionDate, "dd/MM/yyyy")
    : "--/--/----";

  const isIncome = transaction.type === "Entrada";

  const categoryIcon = isIncome
    ? IncomeIcons[transaction.category as keyof typeof IncomeIcons]?.icon
    : ExpenseIcons[transaction.category as keyof typeof ExpenseIcons]?.icon;

  const formattedAmount = transaction.amount.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <div>
      {showDateHeader && (
        <h2 className="mb-1 pl-1 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400 sm:text-xs">
          {formattedDate}
        </h2>
      )}

      <motion.div
        className="group relative flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-3 py-3 shadow-lg shadow-black/10 backdrop-blur-xl transition-colors hover:border-indigo-400/40 hover:bg-white/10 sm:gap-4 sm:px-4 sm:py-4"
        whileHover={{ y: -2 }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
      >
        {/* - Ícone de categoria - */}

        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-lg text-indigo-300 sm:h-12 sm:w-12 sm:text-xl"
          data-testid="category-icon"
        >
          <span className="flex items-center justify-center leading-none">
            {categoryIcon}
          </span>
        </div>

        {/* - Título e categoria - */}

        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p
            className="truncate text-sm font-semibold text-white sm:text-base"
            title={transaction.title}
          >
            {transaction.title}
          </p>

          <div className="flex min-w-0 items-center gap-1 text-xs font-medium text-slate-400 sm:text-sm">
            <span className="truncate">{transaction.category}</span>

            <LuDot className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />

            <span className="shrink-0 tabular-nums">
              {anotherFormattedDate}
            </span>
          </div>
        </div>

        {/* - Valor e badge - */}

        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <div
            className={`text-sm font-bold tabular-nums sm:text-base ${
              isIncome ? "text-emerald-400" : "text-rose-400"
            }`}
          >
            R$ {isIncome ? "+ " : "- "}
            {formattedAmount}
          </div>

          <span
            className={`w-fit rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide transition-colors sm:text-xs ${
              isIncome
                ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                : "border-rose-400/40 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
            }`}
          >
            {transaction.type}
          </span>
        </div>

        {/* - Botões de ação - */}

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <FaPenAlt
            className="h-8 w-8 cursor-pointer rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-indigo-300"
            aria-label="edit-button"
            data-testid="FaPenAlt"
            onClick={() => setIsModalOpen(true)}
          />

          <FaTrashAlt
            className="h-8 w-8 cursor-pointer rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-rose-300"
            aria-label="delete-button"
            data-testid="FaTrashAlt"
            onClick={() => handleDeleteTransaction(transaction.id!)}
          />
        </div>
      </motion.div>

      {isModalOpen && (
        <Modal
          transaction={transaction}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleUpdate}
          ExpenseOptions={ExpenseOptions}
          IncomeOptions={IncomeOptions}
        />
      )}
    </div>
  );
};

export { UniqueTransaction };
