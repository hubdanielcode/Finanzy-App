"use client";

import { useEffect, useRef, useState } from "react";
import { MdAlternateEmail } from "react-icons/md";
import { RiLockPasswordFill } from "react-icons/ri";
import { supabase, setRememberMePreference } from "../../../../supabase/supabase";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Eye, EyeClosed } from "lucide-react";
import { regex, masks } from "@/shared";
import { errorBanner, fadeUp, springTransition } from "@/shared/utils/motion";

const Login = () => {
  /* - Estados de login - */

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [rememberMe, setRememberMe] = useState<boolean>(false);

  /* - Estado de erro - */

  const [signInError, setSignInError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  /* - Estado para esconder a senha - */

  const [isPasswordPrivate, setIsPasswordPrivate] = useState(true);

  /* - Definições - */

  const router = useRouter();
  const signInRef = useRef<HTMLButtonElement | null>(null);

  /* - Funções - */

  // 1. Fazendo login

  const loginWithAccount = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!email || !password) {
      setSignInError("Preencha todos os campos.");
      return;
    }

    if (!regex.email.test(email)) {
      setSignInError("Formato de email inválido.");
      return;
    }

    setIsSubmitting(true);
    try {
      setRememberMePreference(rememberMe);

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setSignInError("Email ou senha inválidos.");
        return;
      }

      if (rememberMe) {
        localStorage.setItem("rememberedEmail", email);
      } else {
        localStorage.removeItem("rememberedEmail");
      }

      router.replace("/pagina-principal");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 2. Carregando a página com o email salvo

  useEffect(() => {
    const savedEmail = localStorage.getItem("rememberedEmail");
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  // 3. Fechando o erro ao clicar fora

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!signInRef.current) return;

      const clickedInsideButton = signInRef.current.contains(e.target as Node);
      if (!clickedInsideButton) {
        setSignInError("");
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

        <h1 className="mt-7 mb-6 text-center text-2xl sm:text-3xl font-bold tracking-tight text-white">Entrar</h1>

        {/* - Email input - */}

        <span className="text-slate-200 font-medium text-xs uppercase tracking-wider">Seu Email</span>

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

        {/* - Senha input - */}

        <span className="text-slate-200 font-medium text-xs uppercase tracking-wider">Sua Senha</span>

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
              className="flex items-center gap-2 bg-transparent rounded-lg py-1 px-1.5 text-slate-500 hover:text-slate-700 transition-colors outline-none cursor-pointer"
              type="button"
              aria-label="Toggle Password Visibility Login"
              onClick={() => setIsPasswordPrivate(!isPasswordPrivate)}
            >
              {isPasswordPrivate ? <EyeClosed className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <p className="text-slate-400 text-xs mt-1.5 mb-4">Mínimo de 6 caracteres.</p>

        {/* - Checkbox - */}

        <div className="flex gap-2.5 justify-center items-center my-4">
          <input
            type="checkbox"
            className="h-4 w-4 rounded accent-indigo-500 cursor-pointer"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
          />

          <p className="text-slate-300 text-sm">Lembre-me</p>

          {/* - Recupere sua senha - */}

          <Link
            className="text-sm font-medium text-indigo-300 hover:text-indigo-200 hover:underline ml-auto transition-colors"
            href="/recuperar-senha"
          >
            Esqueci minha senha
          </Link>
        </div>

        {/* - Botão - */}

        <motion.button
          className="mt-2 w-full h-12 sm:h-11 rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 text-white font-semibold shadow-lg shadow-indigo-950/50 hover:from-indigo-400 hover:to-violet-500 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          whileHover={{ scale: 1.02, y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={loginWithAccount}
          disabled={isSubmitting}
          ref={signInRef}
        >
          Entrar
        </motion.button>

        {/* - Erro - */}

        <div className="min-h-16 py-3">
          <AnimatePresence mode="wait">
            {signInError && (
              <motion.p
                key={signInError}
                variants={errorBanner}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="flex items-center justify-center min-h-11 rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-200 text-sm font-medium px-4 py-2 text-center backdrop-blur-sm"
              >
                {signInError}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* - Cadastro - */}

        <div className="flex flex-col text-slate-300 text-sm border-t border-white/10 pt-5">
          <p className="flex justify-center items-center gap-2">
            Não possui cadastro?
            <Link
              className="font-semibold text-indigo-300 hover:text-indigo-200 hover:underline transition-colors"
              href="/cadastro"
            >
              Cadastre-se
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export { Login };
