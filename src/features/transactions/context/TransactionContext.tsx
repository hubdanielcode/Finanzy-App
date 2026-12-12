"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { NewTransaction, Transaction } from "../model/transactionTypes";
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from "../services/transactionService";
import { useToast } from "@/shared/context/ToastContext";

interface TransactionContextType {
  /* - Estados das transações - */

  transactions: Transaction[];
  handleAddTransaction: (transaction: NewTransaction) => Promise<void>;
  handleUpdateTransaction: (transaction: Transaction) => Promise<void>;
  handleDeleteTransaction: (transactionId: string) => Promise<void>;
  totalIncome: number;
  totalExpense: number;
  availableMoney: number;
  fetchTransactions: () => Promise<void>;
  isLoading: boolean;

  /* - Estados do pluggy - */

  isWidgetOpen: boolean;
  setIsWidgetOpen: (isWidgetOpen: boolean) => void;
}

const TransactionContext = createContext<TransactionContextType | null>(null);

const TransactionProvider = ({ children }: { children: ReactNode }) => {
  /* - Notificações - */

  const { success: toastSuccess, error: toastError } = useToast();

  /* - Estados das transações - */

  const [transactions, setTransactions] = useState<Transaction[]>([]);

  /* - Estados de carregamento - */

  const [isLoading, setIsLoading] = useState<boolean>(false);

  /* - Estados da pluggy - */

  const [isWidgetOpen, setIsWidgetOpen] = useState<boolean>(false);

  /* - Funções - */

  // 1. Busca as transações do Supabase

  const fetchTransactions = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getTransactions();
      setTransactions(data);
    } catch (error) {
      console.error("Erro ao carregar transações", error);
      toastError("Não foi possível carregar as transações.");
    } finally {
      setIsLoading(false);
    }
  }, [toastError]);

  // 2. Carrega as transações quando o componente monta

  useEffect(() => {
    void fetchTransactions();
  }, [fetchTransactions]);

  // 3. Adiciona uma nova transação

  const handleAddTransaction = useCallback(
    async (transaction: NewTransaction) => {
      try {
        await createTransaction(transaction);
        await fetchTransactions();
        toastSuccess("Transação adicionada com sucesso!");
      } catch (error) {
        console.error("Erro ao adicionar transação", error);
        toastError("Não foi possível adicionar a transação.");
      }
    },
    [fetchTransactions, toastSuccess, toastError],
  );

  // 4. Atualiza uma transação existente

  const handleUpdateTransaction = useCallback(
    async (transaction: Transaction) => {
      try {
        await updateTransaction(transaction);
        await fetchTransactions();
        toastSuccess("Transação atualizada com sucesso!");
      } catch (error) {
        console.error("Erro ao atualizar transação", error);
        toastError("Não foi possível atualizar a transação.");
      }
    },
    [fetchTransactions, toastSuccess, toastError],
  );

  // 5. Deleta uma transação

  const handleDeleteTransaction = useCallback(
    async (transactionId: string) => {
      try {
        await deleteTransaction(transactionId);
        await fetchTransactions();
        toastSuccess("Transação removida com sucesso!");
      } catch (error) {
        console.error("Erro ao deletar transação", error);
        toastError("Não foi possível remover a transação.");
      }
    },
    [fetchTransactions, toastSuccess, toastError],
  );

  // 6. Calcula o total de entradas, saídas e saldo disponível

  const totalIncome = useMemo(
    () =>
      transactions
        .filter((transaction) => transaction.type === "Entrada")
        .reduce(
          (accumulator, transaction) => accumulator + transaction.amount,
          0,
        ),
    [transactions],
  );

  const totalExpense = useMemo(
    () =>
      transactions
        .filter((transaction) => transaction.type === "Saída")
        .reduce(
          (accumulator, transaction) => accumulator + transaction.amount,
          0,
        ),
    [transactions],
  );

  const availableMoney = useMemo(
    () => totalIncome - totalExpense,
    [totalIncome, totalExpense],
  );

  const value = useMemo(
    () => ({
      transactions,
      handleAddTransaction,
      handleUpdateTransaction,
      handleDeleteTransaction,
      totalIncome,
      totalExpense,
      availableMoney,
      fetchTransactions,
      isLoading,
      isWidgetOpen,
      setIsWidgetOpen,
    }),
    [
      transactions,
      handleAddTransaction,
      handleUpdateTransaction,
      handleDeleteTransaction,
      totalIncome,
      totalExpense,
      availableMoney,
      fetchTransactions,
      isLoading,
      isWidgetOpen,
    ],
  );

  return (
    <TransactionContext.Provider value={value}>
      {children}
    </TransactionContext.Provider>
  );
};

export { TransactionContext, TransactionProvider };
