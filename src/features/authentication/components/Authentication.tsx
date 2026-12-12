"use client";

import { useEffect, useRef, useState } from "react";
import { FaUser } from "react-icons/fa";
import { MdAlternateEmail } from "react-icons/md";
import { RiLockPasswordFill } from "react-icons/ri";
import { supabase } from "../../../../supabase/supabase";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Eye, EyeClosed } from "lucide-react";
import { regex, masks } from "@/shared";
import { useToast } from "@/shared/context/ToastContext";
import { errorBanner, fadeUp, springTransition } from "@/shared/utils/motion";

const Authentication = () => {
  /* - Notificações - */

  const toast = useToast();

  /* - Estados de cadastro - */

  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [hasAcceptedTerms, setHasAcceptedTerms] = useState<boolean>(false);

  /* - Estado de erro - */

  const [signUpError, setSignUpError] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  /* - Estado para esconder a senha - */

  const [isPasswordPrivate, setIsPasswordPrivate] = useState<boolean>(true);
  const [isConfirmPasswordPrivate, setIsConfirmPasswordPrivate] =
    useState<boolean>(true);

  /* - Definições - */

  const signUpRef = useRef<HTMLButtonElement | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  /* - Funções - */

  // 1. Criando a conta e limpando os inputs

  const createNewAccount = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!name || !email || !password || !confirmPassword) {
      setSignUpError("Preencha todos os campos.");
      return;
    }

    if (!regex.name.test(name)) {
      setSignUpError("Nome inválido.");
      return;
    }

    if (!regex.email.test(email)) {
      setSignUpError("Formato de email inválido.");
      return;
    }

    if (password !== confirmPassword) {
      setSignUpError("As senhas não coincidem.");
      return;
    }

    if (password.length <= 5) {
      setSignUpError("A senha deve conter, pelo menos, 6 caracteres.");
      return;
    }

    setIsSubmitting(true);
    try {
      const redirectUrl =
        process.env.NEXT_PUBLIC_REDIRECT_URL ?? window.location.origin;

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name,
          },
          emailRedirectTo: `${redirectUrl}/`,
        },
      });

      if (error) {
        setSignUpError(error.message);
        return;
      }

      /* - O perfil só pode ser criado quando já existe sessão (RLS) - */

      if (data.user && data.session) {
        const { error: profileError } = await supabase.from("users").insert([
          {
            user_id: data.user.id,
            email: data.user.email,
            name: name,
            has_seen_welcome: false,
          },
        ]);

        if (profileError) {
          console.error("Erro ao criar perfil do usuário:", profileError.message);
        }
      }

      if (!data.session) {
        toast.info(
          "Enviamos um email de confirmação. Verifique sua caixa de entrada.",
        );
      } else {
        toast.success("Conta criada com sucesso!");
      }

      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 2. Fechando o erro ao clicar fora

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!signUpRef.current) return;

      const clickedInsideButton = signUpRef.current.contains(e.target as Node);

      if (!clickedInsideButton) {
        setSignUpError("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center sm:justify-start bg-linear-to-br from-slate-950 via-indigo-950 to-slate-900 px-4 py-10 overflow-hidden overflow-y-auto">
      {/* - Ambient glow - */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-indigo-600/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-violet-600/20 blur-3xl" />

      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="relative w-full max-w-md rounded-3xl bg-white/8 backdrop-blur-2xl border border-white/15 shadow-2xl shadow-black/40 px-7 py-9 sm:py-6 m-4"
      >
        {/* - Logo - */}

        <motion.div
          initial={{ opacity: 0, scale: 0.75 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={springTransition}
          className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-[55%]"
        >
          <div className="w-16 h-16 sm:w-14 sm:h-14 rounded-2xl p-0.5 bg-linear-to-br from-indigo-400/70 to-violet-500/70 shadow-xl shadow-indigo-950/60">
            <img
              className="w-full h-full object-cover rounded-[14px]"
              src="/FinanzyLogo.png"
              alt="Logo"
            />
          </div>
        </motion.div>

        <h1 className="mt-7 mb-6 text-center text-2xl sm:text-3xl font-bold tracking-tight text-white">
          Cadastre-se
        </h1>

        {/* - Input de nome - */}

        <span className="text-slate-200 font-medium text-xs uppercase tracking-wider">
          Seu Nome
        </span>

        <div className="flex items-center gap-3 h-12 sm:h-11 px-4 rounded-xl bg-white/95 border border-white/20 focus-within:ring-2 focus-within:ring-indigo-400 focus-within:bg-white transition-all mt-1.5 mb-4 shadow-sm">
          <div className="flex items-center gap-2.5 w-full">
            <FaUser className="text-indigo-600 h-4 w-4 shrink-0" />

            <input
              className="w-full bg-transparent outline-none text-sm font-medium text-slate-800 placeholder:text-slate-400"
              placeholder="Nome Completo"
              type="text"
              value={name}
              onChange={(e) => setName(masks.name(e.target.value))}
            />
          </div>
        </div>

        {/* - Input de email - */}

        <span className="text-slate-200 font-medium text-xs uppercase tracking-wider">
          Seu Email
        </span>

        <div className="flex items-center gap-3 h-12 sm:h-11 px-4 rounded-xl bg-white/95 border border-white/20 focus-within:ring-2 focus-within:ring-indigo-400 focus-within:bg-white transition-all mt-1.5 mb-4 shadow-sm">
          <div className="flex items-center gap-2.5 w-full">
            <MdAlternateEmail className="text-indigo-600 text-lg shrink-0" />

            <input
              className="w-full bg-transparent outline-none text-sm font-medium text-slate-800 placeholder:text-slate-400"
              placeholder="seu@email.com"
              type="email"
              value={email}
              onChange={(e) => setEmail(masks.email(e.target.value))}
            />
          </div>
        </div>

        {/* - Input de senha - */}

        <span className="text-slate-200 font-medium text-xs uppercase tracking-wider">
          Sua Senha
        </span>

        <div className="flex items-center gap-3 h-12 sm:h-11 px-4 rounded-xl bg-white/95 border border-white/20 focus-within:ring-2 focus-within:ring-indigo-400 focus-within:bg-white transition-all mt-1.5 shadow-sm">
          <div className="flex items-center gap-2.5 w-full">
            <RiLockPasswordFill className="text-indigo-600 text-lg shrink-0" />

            <input
              className="w-full bg-transparent outline-none text-sm font-medium text-slate-800 placeholder:text-slate-400"
              placeholder="••••••"
              type={isPasswordPrivate ? "password" : "text"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button
              className="flex items-center bg-transparent rounded-lg p-1 text-slate-500 hover:text-slate-700 transition-colors outline-none cursor-pointer"
              aria-label="Toggle Password Visibility"
              type="button"
              onClick={() => setIsPasswordPrivate(!isPasswordPrivate)}
            >
              {isPasswordPrivate ? (
                <EyeClosed className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <p className="text-slate-400 text-xs mt-1.5 mb-4">
          Mínimo de 6 caracteres.
        </p>

        {/* - Input de confirmar Senha - */}

        <span className="text-slate-200 font-medium text-xs uppercase tracking-wider">
          Confirme Sua Senha
        </span>

        <div className="flex items-center gap-3 h-12 sm:h-11 px-4 rounded-xl bg-white/95 border border-white/20 focus-within:ring-2 focus-within:ring-indigo-400 focus-within:bg-white transition-all mt-1.5 shadow-sm">
          <div className="flex items-center gap-2.5 w-full">
            <RiLockPasswordFill className="text-indigo-600 text-lg shrink-0" />

            <input
              className="w-full bg-transparent outline-none text-sm font-medium text-slate-800 placeholder:text-slate-400"
              placeholder="••••••"
              type={isConfirmPasswordPrivate ? "password" : "text"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <button
              className="flex items-center bg-transparent rounded-lg p-1 text-slate-500 hover:text-slate-700 transition-colors outline-none cursor-pointer"
              aria-label="Toggle Confirm Password Visibility"
              type="button"
              onClick={() =>
                setIsConfirmPasswordPrivate(!isConfirmPasswordPrivate)
              }
            >
              {isConfirmPasswordPrivate ? (
                <EyeClosed className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <p className="text-slate-400 text-xs mt-1.5 mb-4">
          Mínimo de 6 caracteres.
        </p>

        {/* - Checkbox - */}

        <div className="flex items-start gap-2.5">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4 rounded accent-indigo-500 cursor-pointer"
            checked={hasAcceptedTerms}
            onChange={(e) => setHasAcceptedTerms(e.target.checked)}
          />

          <p className="text-slate-300 text-sm leading-snug">
            Concordo com os{" "}
            <span
              className="font-semibold text-indigo-300 hover:text-indigo-200 hover:underline cursor-pointer transition-colors"
              role="button"
              onClick={() => {
                router.push(
                  `/termos-de-uso?from=${encodeURIComponent(pathname)}`,
                );
              }}
            >
              Termos de Uso
            </span>{" "}
            e{" "}
            <span
              className="font-semibold text-indigo-300 hover:text-indigo-200 hover:underline cursor-pointer transition-colors"
              role="button"
              onClick={() => {
                router.push(
                  `/politica-de-privacidade?from=${encodeURIComponent(pathname)}`,
                );
              }}
            >
              Política de Privacidade
            </span>
          </p>
        </div>

        {/* - Botão - */}

        <motion.button
          className="mt-5 w-full h-12 sm:h-11 rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 text-white font-semibold shadow-lg shadow-indigo-950/50 hover:from-indigo-400 hover:to-violet-500 transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
          whileHover={{ scale: 1.02, y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={createNewAccount}
          disabled={!hasAcceptedTerms || isSubmitting}
          ref={signUpRef}
        >
          Cadastrar
        </motion.button>

        {/* - Erro - */}

        <div className="min-h-16 py-3">
          <AnimatePresence mode="wait">
            {signUpError && (
              <motion.p
                key={signUpError}
                variants={errorBanner}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="flex items-center justify-center min-h-11 rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-200 text-sm font-medium px-4 py-2 text-center backdrop-blur-sm"
              >
                {signUpError}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* - Login - */}

        <div className="flex flex-col text-slate-300 text-sm border-t border-white/10 pt-5">
          <p className="flex justify-center items-center gap-2">
            Já possui cadastro?
            <Link
              className="font-semibold text-indigo-300 hover:text-indigo-200 hover:underline transition-colors"
              href="/"
            >
              Faça Login!
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export { Authentication };
