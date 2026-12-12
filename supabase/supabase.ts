import { createClient } from "@supabase/supabase-js";

/* - Variáveis públicas do Supabase (inlinadas em build pelo Next.js) - */

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/* - Falha cedo e com uma mensagem clara caso a configuração esteja ausente - */

if (!url || !key) {
  throw new Error(
    "Configuração do Supabase ausente: defina NEXT_PUBLIC_SUPABASE_URL e " +
      "NEXT_PUBLIC_SUPABASE_ANON_KEY no arquivo .env.local (ou nas variáveis " +
      "de ambiente do deploy).",
  );
}

const REMEMBER_ME_KEY = "finanzy_remember_me";

const isBrowser = typeof window !== "undefined";

const setRememberMePreference = (remember: boolean): void => {
  if (!isBrowser) return;
  window.localStorage.setItem(REMEMBER_ME_KEY, String(remember));
};

const getRememberMePreference = (): boolean | null => {
  if (!isBrowser) return null;
  const stored = window.localStorage.getItem(REMEMBER_ME_KEY);
  if (stored === null) return null;
  return stored === "true";
};

const getActiveStorage = (): Storage | null => {
  if (!isBrowser) return null;
  return getRememberMePreference() === false
    ? window.sessionStorage
    : window.localStorage;
};

/* - Storage dinâmico: localStorage com "Lembre-me", sessionStorage sem ele - */

const authStorage = {
  getItem: (storageKey: string): string | null => {
    if (!isBrowser) return null;

    const preference = getRememberMePreference();

    /* - Preferência definida: lê apenas do storage ativo - */

    if (preference !== null) {
      return getActiveStorage()!.getItem(storageKey);
    }

    /* - Sem preferência (ex.: link de recuperação): usa o que tiver sessão - */

    return (
      window.localStorage.getItem(storageKey) ??
      window.sessionStorage.getItem(storageKey)
    );
  },
  setItem: (storageKey: string, value: string): void => {
    if (!isBrowser) return;

    const active = getActiveStorage();
    if (!active) return;

    const inactive =
      active === window.localStorage
        ? window.sessionStorage
        : window.localStorage;

    /* - Nunca mantém a mesma sessão em dois storages ao mesmo tempo - */

    inactive.removeItem(storageKey);
    active.setItem(storageKey, value);
  },
  removeItem: (storageKey: string): void => {
    if (!isBrowser) return;
    window.localStorage.removeItem(storageKey);
    window.sessionStorage.removeItem(storageKey);
  },
};

const supabase = createClient(url, key, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    storage: authStorage,
  },
});

export { supabase, setRememberMePreference };
