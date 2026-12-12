"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "../../../../supabase/supabase";
import { MdAlternateEmail } from "react-icons/md";
import { RiLockPasswordFill } from "react-icons/ri";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { regex, masks } from "@/shared";
import { useToast } from "@/shared/context/ToastContext";
import { errorBanner, fadeUp, springTransition } from "@/shared/utils/motion";

const isRecoveryHash = (): boolean => {
  return (
    typeof window !== "undefined" &&
    window.location.hash.includes("type=recovery")
  );
};

const RecoverPassword = () => {
  /* - Notificações - */

  const toast = useToast();

  /* - Estados de recuperação de senha - */

  const [recoverEmail, setRecoverEmail] = useState("");
  const [isRecoveryMode, setIsRecoveryMode] = useState<boolean>(isRecoveryHash);
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  /* - Estados de erro e envio - */

  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  /* - Definições - */

  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const redirectUrl =
    process.env.NEXT_PUBLIC_REDIRECT_URL ??
    (typeof window !== "undefined" ? window.location.origin : "");
  const router = useRouter();

  /* - Escuta evento PASSWORD_RECOVERY do Supabase - */

  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setIsRecoveryMode(true);
      }
    });

    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, []);

  /* - Funções - */

  const handleResetPassword = async (
    e: React.MouseEvent<HTMLButtonElement>,
  ) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!recoverEmail || !regex.email.test(recoverEmail)) {
      setErrorMessage("Digite um endereço de email válido.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        recoverEmail,
        {
          redirectTo: `${redirectUrl}/recuperar-senha`,
        },
      );

      if (error) {
        setErrorMessage("Erro ao tentar enviar email.");
        return;
      }

      toast.info(
        "Se o email estiver cadastrado, você receberá um link de redefinição de senha.",
      );

      setRecoverEmail("");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdatePassword = async (
    e: React.MouseEvent<HTMLButtonElement>,
  ) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!newPassword || !confirmNewPassword) {
      setErrorMessage("Preencha todos os campos.");
      return;
    }

    if (newPassword.length < 6) {
      setErrorMessage("A senha deve conter, pelo menos, 6 caracteres.");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setErrorMessage("As senhas não coincidem.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        setErrorMessage("Erro ao redefinir a senha. Tente novamente.");
        return;
      }

      toast.success("Senha redefinida com sucesso!");
      setNewPassword("");
      setConfirmNewPassword("");
      setIsRecoveryMode(false);
      router.replace("/");
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!buttonRef.current) return;
      if (!buttonRef.current.contains(e.target as Node)) {
        setErrorMessage("");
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

        {isRecoveryMode ? (
          <>
            <h1 className="mt-7 mb-3 text-center text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Defina sua nova senha
            </h1>

            <p className="mb-6 text-sm text-slate-300 text-center">
              Digite sua nova senha abaixo (mínimo de 6 caracteres)
            </p>

            <div className="flex items-center gap-3 h-12 px-4 rounded-xl bg-white/95 border border-white/20 focus-within:ring-2 focus-within:ring-indigo-400 focus-within:bg-white transition-all mb-4 shadow-sm">
              <RiLockPasswordFill className="text-indigo-600 text-lg shrink-0" />

              <input
                className="w-full bg-transparent outline-none text-sm font-medium text-slate-800 placeholder:text-slate-400"
                placeholder="Nova senha"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-3 h-12 px-4 rounded-xl bg-white/95 border border-white/20 focus-within:ring-2 focus-within:ring-indigo-400 focus-within:bg-white transition-all mb-4 shadow-sm">
              <RiLockPasswordFill className="text-indigo-600 text-lg shrink-0" />

              <input
                className="w-full bg-transparent outline-none text-sm font-medium text-slate-800 placeholder:text-slate-400"
                placeholder="Confirme a nova senha"
                type="password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
              />
            </div>

            <motion.button
              className="mt-3 w-full h-12 sm:h-11 rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 text-white font-semibold shadow-lg shadow-indigo-950/50 hover:from-indigo-400 hover:to-violet-500 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.98 }}
              ref={buttonRef}
              disabled={isSubmitting}
              onClick={handleUpdatePassword}
            >
              Redefinir Senha
            </motion.button>
          </>
        ) : (
          <>
            <h1 className="mt-7 mb-3 text-center text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Recupere sua senha
            </h1>

            <p className="mb-6 text-sm text-slate-300 text-center leading-relaxed">
              Informe seu endereço de email para receber um link de redefinição
              de senha
            </p>

            {/* - Email input - */}

            <div className="flex items-center gap-3 h-12 px-4 rounded-xl bg-white/95 border border-white/20 focus-within:ring-2 focus-within:ring-indigo-400 focus-within:bg-white transition-all mb-4 shadow-sm">
              <MdAlternateEmail className="text-indigo-600 text-lg shrink-0" />

              <input
                className="w-full bg-transparent outline-none text-sm font-medium text-slate-800 placeholder:text-slate-400"
                placeholder="seu@email.com"
                type="email"
                value={recoverEmail}
                onChange={(e) => setRecoverEmail(masks.email(e.target.value))}
              />
            </div>

            <motion.button
              className="mt-3 w-full h-12 sm:h-11 rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 text-white font-semibold shadow-lg shadow-indigo-950/50 hover:from-indigo-400 hover:to-violet-500 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.98 }}
              ref={buttonRef}
              disabled={isSubmitting}
              onClick={handleResetPassword}
            >
              Enviar Email
            </motion.button>
          </>
        )}

        <div className="min-h-16 py-3">
          <AnimatePresence mode="wait">
            {errorMessage && (
              <motion.p
                key={errorMessage}
                variants={errorBanner}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="flex items-center justify-center min-h-11 rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-200 text-sm font-medium px-4 py-2 text-center backdrop-blur-sm"
              >
                {errorMessage}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-2 pt-5 border-t border-white/10 text-center text-sm font-medium text-slate-300">
          <Link
            className="text-indigo-300 hover:text-indigo-200 hover:underline transition-colors"
            href="/"
          >
            Voltar para a tela de Login
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export { RecoverPassword };
