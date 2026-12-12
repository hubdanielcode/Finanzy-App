import { supabase } from "../../../../supabase/supabase";
import type { NewTransaction, Transaction } from "../model/transactionTypes";

export interface NewTransactionInsert extends NewTransaction {
  user_id: string;
}

/* - Retorna o usuário autenticado ou lança um erro padronizado - */

const getCurrentUserId = async (): Promise<string> => {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("Usuário não autenticado.");
  }

  return user.id;
};

/* - Normaliza a linha vinda do banco para o tipo da aplicação - */

const mapTransaction = (data: Transaction): Transaction => ({
  id: String(data.id),
  title: data.title,
  type: data.type,
  category: data.category,
  amount: Number(data.amount),
  date: data.date,
  period: data.period,
  user_id: data.user_id,
  external_id: data.external_id,
});

const getTransactions = async (): Promise<Transaction[]> => {
  const userId = await getCurrentUserId();

  const { data, error } = await supabase
    .from("transactions")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Erro ao carregar transações");
  }

  return data ?? [];
};

const createTransaction = async (
  transaction: NewTransaction,
): Promise<Transaction> => {
  const userId = await getCurrentUserId();

  const newTransaction: NewTransactionInsert = {
    title: transaction.title,
    type: transaction.type,
    category: transaction.category,
    amount: transaction.amount,
    date: transaction.date,
    period: transaction.period,
    user_id: userId,
  };

  const result = await supabase
    .from("transactions")
    .insert(newTransaction)
    .select()
    .single();

  if (result.error) {
    throw new Error("Erro ao criar transação");
  }

  if (!result.data) {
    throw new Error("Erro ao retornar a transação criada");
  }

  return mapTransaction(result.data);
};

const updateTransaction = async (
  transaction: Transaction,
): Promise<Transaction> => {
  if (!transaction.id) {
    throw new Error("ID obrigatório para atualizar transação");
  }

  const userId = await getCurrentUserId();

  const result = await supabase
    .from("transactions")
    .update({
      title: transaction.title,
      type: transaction.type,
      category: transaction.category,
      amount: transaction.amount,
      date: transaction.date,
      period: transaction.period,
    })
    /* - Escopo duplo: id + dono (defesa em profundidade além do RLS) - */
    .eq("id", transaction.id)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (result.error) {
    throw new Error("Erro ao atualizar transação");
  }

  if (!result.data) {
    throw new Error("Erro ao retornar a transação atualizada");
  }

  return mapTransaction(result.data);
};

const deleteTransaction = async (transactionId: string): Promise<void> => {
  if (!transactionId) {
    throw new Error("ID obrigatório para deletar transação");
  }

  const userId = await getCurrentUserId();

  const result = await supabase
    .from("transactions")
    .delete()
    .eq("id", transactionId)
    .eq("user_id", userId);

  if (result.error) {
    throw new Error("Erro ao deletar transação");
  }
};

export {
  createTransaction,
  getTransactions,
  updateTransaction,
  deleteTransaction,
};
