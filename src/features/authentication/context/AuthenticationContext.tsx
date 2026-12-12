"use client";

import {
  createContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../../../../supabase/supabase";

interface AuthenticationContextType {
  session: Session | null;
  isAuthLoading: boolean;
  name: string;
  setName: (name: string) => void;
}

const AuthenticationContext = createContext<AuthenticationContextType | null>(
  null,
);

const AuthenticationProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [name, setName] = useState<string>("");
  const router = useRouter();

  useEffect(() => {
    let active = true;

    const loadUserName = async (user: Session["user"] | undefined) => {
      if (!user) {
        if (active) setName("");
        return;
      }

      const { data, error } = await supabase
        .from("users")
        .select("name")
        .eq("user_id", user.id)
        .single();

      if (!active) return;

      if (!error && data?.name) {
        setName(data.name);
        return;
      }

      /* - Perfil ainda não existe (ex.: cadastro com confirmação de email) - */

      if (error && error.code !== "PGRST116") {
        setName("");
        return;
      }

      const metadataName =
        typeof user.user_metadata?.name === "string"
          ? user.user_metadata.name
          : "";

      if (!metadataName) {
        setName("");
        return;
      }

      const { error: insertError } = await supabase.from("users").insert([
        {
          user_id: user.id,
          email: user.email,
          name: metadataName,
          has_seen_welcome: false,
        },
      ]);

      if (!active) return;

      if (insertError) {
        console.warn("Erro ao criar perfil do usuário:", insertError.message);
      }

      setName(metadataName);
    };

    const init = async () => {
      const {
        data: { session: activeSession },
      } = await supabase.auth.getSession();

      if (!active) return;
      setSession(activeSession ?? null);
      setIsAuthLoading(false);
      await loadUserName(activeSession?.user);
    };

    init();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, currentSession) => {
        if (!active) return;
        setSession(currentSession);
        setIsAuthLoading(false);

        if (event === "SIGNED_OUT") {
          setName("");
          router.replace("/");
          return;
        }

        if (event === "PASSWORD_RECOVERY") {
          router.replace("/recuperar-senha");
        }

        loadUserName(currentSession?.user);
      },
    );

    return () => {
      active = false;
      authListener?.subscription.unsubscribe();
    };
  }, [router]);

  const value = useMemo(
    () => ({ session, isAuthLoading, name, setName }),
    [session, isAuthLoading, name],
  );

  return (
    <AuthenticationContext.Provider value={value}>
      {children}
    </AuthenticationContext.Provider>
  );
};

export { AuthenticationContext, AuthenticationProvider };
