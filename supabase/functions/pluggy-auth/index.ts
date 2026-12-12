import { createClient } from "jsr:@supabase/supabase-js@2";
import { corsHeaders } from "../shared/cors.ts";
import { requireEnv } from "../shared/env.ts";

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

    const clientId = Deno.env.get("PLUGGY_CLIENT_ID");
    const clientSecret = Deno.env.get("PLUGGY_CLIENT_SECRET");

    if (!clientId || !clientSecret) {
      return new Response(
        JSON.stringify({ error: "Credenciais da Pluggy não configuradas" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    /* - Autentica e pega a apiKey apenas no servidor - */
    const authResponse = await fetch("https://api.pluggy.ai/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientId, clientSecret }),
    });

    if (!authResponse.ok) {
      throw new Error(`Pluggy auth failed: ${authResponse.status}`);
    }

    const authData = await authResponse.json();
    const apiKey = authData.apiKey;

    if (!apiKey) {
      throw new Error("Pluggy auth did not return apiKey");
    }

    /* - Gera o connectToken para o widget (nunca retorna a apiKey ao frontend) - */
    const tokenResponse = await fetch("https://api.pluggy.ai/connect_token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-KEY": apiKey,
      },
      /* - Vincula o item da Pluggy ao usuário autenticado - */
      body: JSON.stringify({ clientUserId: user.id }),
    });

    if (!tokenResponse.ok) {
      throw new Error(`Pluggy connect_token failed: ${tokenResponse.status}`);
    }

    const tokenData = await tokenResponse.json();

    if (!tokenData.accessToken) {
      throw new Error("Pluggy connect_token did not return accessToken");
    }

    return new Response(
      JSON.stringify({
        connectToken: tokenData.accessToken,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  } catch (_error) {
    return new Response(
      JSON.stringify({ error: "Falha ao autenticar com a Pluggy" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
