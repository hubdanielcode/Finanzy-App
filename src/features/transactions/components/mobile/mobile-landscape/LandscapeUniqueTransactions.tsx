import type { Transaction } from "../../../model/transactionTypes";
import { FaPenAlt, FaTrashAlt } from "react-icons/fa";
import { parseTransactionDate } from "@/shared/utils/date";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useState } from "react";
import { Modal } from "../../Modal";
import { ExpenseIcons, IncomeIcons } from "../../../model/categoryIcons";
import { LuDot } from "react-icons/lu";
import { useTransactionContext } from "@/features/transactions/hooks/useTransactionContext";

interface UniqueTransactionProps {
  transaction: Transaction;
  ExpenseOptions: string[];
  IncomeOptions: string[];
}

const LandscapeUniqueTransaction: React.FC<UniqueTransactionProps> = ({
  transaction,
  ExpenseOptions,
  IncomeOptions,
}) => {
  /* - Puxando do context - */

  const { handleDeleteTransaction, handleUpdateTransaction } =
    useTransactionContext();

  /* - Estados do modal - */

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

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

  const categoryIcon =
    transaction.type === "Entrada"
      ? IncomeIcons[transaction.category as keyof typeof IncomeIcons]?.icon
      : ExpenseIcons[transaction.category as keyof typeof ExpenseIcons]?.icon;

  /* - Funções - */

  // 1. Atualiza a transação e fecha o modal

  const handleUpdate = (updated: Transaction) => {
    handleUpdateTransaction(updated);
    setIsModalOpen(false);
  };

  return (
    <div>
      <h1 className="text-slate-500 dark:text-slate-400 font-bold text-[clamp(0.8rem,1.1vw,1rem)] pl-4">
        {formattedDate}
      </h1>

      <div className="relative bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 flex items-center border border-slate-200 dark:border-white/10 rounded-xl h-25 px-4 py-3 mb-6 w-full max-w-3xl shadow-[0_12px_30px_-22px_rgba(15,23,42,0.35)]">
        <div
          className="flex items-center justify-center bg-indigo-50 dark:bg-indigo-500/15 rounded-full w-12 h-12 p-3 border border-indigo-100 dark:border-indigo-500/30 text-indigo-600 dark:text-indigo-300"
          data-testid="category-icon"
        >
          {categoryIcon}
        </div>

        <div className="flex flex-col text-slate-900 dark:text-slate-100 font-bold text-[clamp(0.8rem,1.1vw,1rem)] ml-2 px-2 py-1">
          {transaction.title}

          <div className="flex text-sm text-slate-500 dark:text-slate-400 font-semibold mt-2">
            <span>{transaction.category} </span>

            <LuDot className="inline h-5 w-5" />

            <span> {anotherFormattedDate} </span>
          </div>
        </div>

        <div className="flex flex-col ml-auto px-4 mr-2 items-end">
          <div
            className={`text-[clamp(0.8rem,1.1vw,1rem)] font-bold mb-3 mr-15 max-w-40 truncate ${
              transaction.type === "Entrada" ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
            }`}
          >
            R$ {transaction.type === "Entrada" ? "+ " : "- "}
            {transaction.amount.toLocaleString("pt-BR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>

          <span
            className={`text-xs border rounded-full px-2 font-bold w-fit mr-15 ${
              transaction.type === "Entrada"
                ? "border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                : "border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
            }`}
          >
            {transaction.type}
          </span>
        </div>

        <div className="absolute top-2 right-3 flex flex-col gap-1">
          <FaPenAlt
            className="h-10 w-10 mr-3 p-2 hover:p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-indigo-600 dark:hover:text-indigo-300 hover:border hover:border-slate-200 dark:hover:border-white/10 rounded-lg cursor-pointer transition-colors"
            aria-label="edit-button"
            data-testid="FaPenAlt"
            onClick={() => setIsModalOpen(true)}
          />
          <FaTrashAlt
            className="h-10 w-10 mr-3 p-2 hover:p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-rose-600 dark:hover:text-rose-300 hover:border hover:border-slate-200 dark:hover:border-white/10 rounded-lg cursor-pointer transition-colors"
            aria-label="delete-button"
            data-testid="FaTrashAlt"
            onClick={() => handleDeleteTransaction(transaction.id!)}
          />
        </div>
      </div>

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

export { LandscapeUniqueTransaction };
