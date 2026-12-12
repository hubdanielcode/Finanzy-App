import { createClient } from "jsr:@supabase/supabase-js@2";
import { corsHeaders } from "../shared/cors.ts";
import { requireEnv } from "../shared/env.ts";

interface PluggyTransaction {
  id: string;
  description: string;
  amount: number;
  type: "DEBIT" | "CREDIT";
  date: string;
  category?: string;
}

const mapPluggyCategory = (pluggyCategory?: string): string => {
  const map: Record<string, string> = {
    Salary: "Salário",
    Retirement: "Rendimentos",
    "Entrepreneurial activities": "Freelance",
    "Non-recurring income": "Rendimentos",
    "Proceeds interests and dividends": "Rendimentos",
    Investments: "Rendimentos",
    "Fixed income": "Rendimentos",
    "Variable income": "Rendimentos",
    Transfers: "Depósitos",
    "Same person transfer": "Depósitos",
    "Third party transfers": "Depósitos",
    "Credit card payment": "Depósitos",
    Groceries: "Mercado",
    "Food and drinks": "Alimentação",
    "Eating out": "Alimentação",
    "Food delivery": "Alimentação",
    Housing: "Moradia",
    Rent: "Moradia",
    Utilities: "Moradia",
    Healthcare: "Saúde",
    Dentist: "Saúde",
    Pharmacy: "Saúde",
    "Hospital clinics and labs": "Saúde",
    Transportation: "Transporte",
    "Taxi and ride-hailing": "Transporte",
    "Public transportation": "Transporte",
    Automotive: "Transporte",
    "Gas stations": "Transporte",
    Education: "Educação",
    "Online Courses": "Educação",
    University: "Educação",
    "Pet supplies and vet": "Animais de Estimação",
    Taxes: "Impostos e Taxas",
    "Bank fees": "Impostos e Taxas",
    "Legal obligations": "Impostos e Taxas",
    Leisure: "Lazer",
    Gaming: "Lazer",
    "Video streaming": "Lazer",
    "Music streaming": "Lazer",
    Tickets: "Lazer",
    Travel: "Lazer",
    Services: "Outros",
  };

  return map[pluggyCategory ?? ""] ?? "Outros";
};

const calculatePeriodFromIso = (isoDate: string): string => {
  const normalized = isoDate.slice(0, 10);
  const [year, month, day] = normalized.split("-").map(Number);
  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const txUtc = Date.UTC(year, month - 1, day);
  const diffDays = Math.max(0, Math.round((todayUtc - txUtc) / 86_400_000));

  if (diffDays === 0) return "Hoje";
  if (diffDays <= 7) return "Última Semana";
  if (diffDays <= 30) return "Último Mês";
  if (diffDays <= 60) return "Último Bimestre";
  if (diffDays <= 90) return "Último Trimestre";
  if (diffDays <= 120) return "Último Quadrimestre";
  if (diffDays <= 180) return "Último Semestre";
  if (diffDays <= 365) return "Último Ano";
  return "Mais de um ano";
};

const getPluggyApiKey = async (): Promise<string> => {
  const clientId = Deno.env.get("PLUGGY_CLIENT_ID");
  const clientSecret = Deno.env.get("PLUGGY_CLIENT_SECRET");

  if (!clientId || !clientSecret) {
    throw new Error("Credenciais da Pluggy não configuradas");
  }

  const authResponse = await fetch("https://api.pluggy.ai/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ clientId, clientSecret }),
  });

  if (!authResponse.ok) {
    throw new Error(`Pluggy auth failed: ${authResponse.status}`);
  }

  const authData = await authResponse.json();
  if (!authData.apiKey) {
    throw new Error("Pluggy auth did not return apiKey");
  }

  return authData.apiKey;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Não autenticado" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      requireEnv("SUPABASE_URL"),
      requireEnv("SUPABASE_ANON_KEY"),
      { global: { headers: { Authorization: authHeader } } },
    );

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Sessão inválida" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const apiKey = await getPluggyApiKey();

    if (body.action === "resolve-account" && typeof body.itemId === "string") {
      /* - Confere que o item da Pluggy pertence ao usuário autenticado - */

      const itemResponse = await fetch(
        `https://api.pluggy.ai/items/${encodeURIComponent(body.itemId)}`,
        { headers: { "X-API-KEY": apiKey } },
      );

      if (!itemResponse.ok) {
        throw new Error(`Falha ao validar item na Pluggy: ${itemResponse.status}`);
      }

      const item = await itemResponse.json();

      /* - Itens antigos podem não ter clientUserId; bloqueia apenas divergência - */

      if (item.clientUserId && item.clientUserId !== user.id) {
        return new Response(JSON.stringify({ error: "Item não pertence ao usuário" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const response = await fetch(
        `https://api.pluggy.ai/accounts?itemId=${encodeURIComponent(body.itemId)}`,
        { headers: { "X-API-KEY": apiKey } },
      );

      if (!response.ok) {
        throw new Error(`Falha ao buscar contas na Pluggy: ${response.status}`);
      }

      const accountsData = await response.json();
      const accounts: Array<{ id: string; subtype?: string }> =
        accountsData.results ?? [];

      if (accounts.length === 0) {
        return new Response(
          JSON.stringify({ error: "Nenhuma conta encontrada na Pluggy" }),
          {
            status: 404,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          },
        );
      }

      const checking = accounts.find(
        (account) => account.subtype === "CHECKING_ACCOUNT",
      );
      const accountId = checking ? checking.id : accounts[0].id;

      const { error: updateError } = await supabase
        .from("users")
        .update({ pluggy_account_id: accountId })
        .eq("user_id", user.id);

      if (updateError) {
        throw new Error("Falha ao salvar conta Pluggy no perfil do usuário");
      }

      return new Response(JSON.stringify({ accountId }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (
      body.action === "sync-transactions" &&
      typeof body.accountId === "string"
    ) {
      /* - Só sincroniza a conta que o próprio usuário resolveu anteriormente - */

      const { data: profile, error: profileError } = await supabase
        .from("users")
        .select("pluggy_account_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (profileError) {
        throw new Error("Falha ao validar a conta Pluggy do usuário");
      }

      if (!profile?.pluggy_account_id || profile.pluggy_account_id !== body.accountId) {
        return new Response(
          JSON.stringify({ error: "Conta Pluggy não vinculada ao usuário" }),
          {
            status: 403,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          },
        );
      }

      const response = await fetch(
        `https://api.pluggy.ai/transactions?accountId=${encodeURIComponent(body.accountId)}`,
        { headers: { "X-API-KEY": apiKey } },
      );

      if (!response.ok) {
        throw new Error(
          `Falha ao buscar transações na Pluggy: ${response.status}`,
        );
      }

      const data = await response.json();
      const pluggyTransactions: PluggyTransaction[] = data.results ?? [];

      if (pluggyTransactions.length > 0) {
        const mapped = pluggyTransactions.map((tx) => {
          const normalizedDate = tx.date.slice(0, 10);
          return {
            user_id: user.id,
            title: tx.description,
            amount: Math.abs(tx.amount),
            type: tx.type === "DEBIT" ? "Saída" : "Entrada",
            period: calculatePeriodFromIso(normalizedDate),
            category: mapPluggyCategory(tx.category),
            date: normalizedDate,
            external_id: tx.id,
          };
        });

        const { error: upsertError } = await supabase
          .from("transactions")
          .upsert(mapped, { onConflict: "user_id,external_id" });

        if (upsertError) {
          throw new Error("Falha ao salvar transações sincronizadas");
        }
      }

      return new Response(
        JSON.stringify({ syncedCount: pluggyTransactions.length }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    return new Response(JSON.stringify({ error: "Ação inválida" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (_error) {
    return new Response(
      JSON.stringify({ error: "Falha ao sincronizar com a Pluggy" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
