/* - Origem permitida: nunca cai para "*" silenciosamente em produção - */

const allowedOrigin =
  Deno.env.get("ALLOWED_ORIGIN") ?? "http://localhost:3000";

export const corsHeaders = {
  "Access-Control-Allow-Origin": allowedOrigin,
  Vary: "Origin",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
