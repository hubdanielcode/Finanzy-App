import { supabase } from "../../../../supabase/supabase";

/* - Sincroniza transações via Edge Function autenticada (apiKey nunca sai do servidor) - */

const syncTransactionsFromBank = async (accountId: string): Promise<void> => {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Usuário não autenticado.");
  }

  const { error } = await supabase.functions.invoke("pluggy-sync", {
    body: { action: "sync-transactions", accountId },
  });

  if (error) {
    throw new Error("Falha ao sincronizar transações com a Pluggy");
  }
};

export { syncTransactionsFromBank };
