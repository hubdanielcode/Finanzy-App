"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../supabase/supabase";
import type { Session } from "@supabase/supabase-js";
import { motion } from "motion/react";
import { modalBackdrop, modalPanel } from "@/shared/utils/motion";
import Mascote from "../../assets/images/mascote.png";

interface NewUserModalProps {
  session: Session | null;
}

const NewUserModal: React.FC<NewUserModalProps> = ({ session }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [name, setName] = useState<string>("");

  useEffect(() => {
    if (!session?.user?.id) return;

    const loadUser = async () => {
      const { data, error } = await supabase
        .from("users")
        .select("first_name, has_seen_welcome")
        .eq("user_id", session.user.id)
        .single();

      if (error) {
        console.error("Erro ao buscar usuário:", error.message);
        return;
      }

      setName(data.first_name ?? "");

      if (data.has_seen_welcome === false) {
        setIsOpen(true);
      }
    };

    loadUser();
  }, [session]);

  const handleClose = async () => {
    setIsOpen(false);

    await supabase
      .from("users")
      .update({ has_seen_welcome: true })
      .eq("user_id", session?.user.id);
  };

  if (!isOpen) return null;

  return (
    <motion.div
      variants={modalBackdrop}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-md"
    >
      <motion.div
        variants={modalPanel}
        initial="hidden"
        animate="visible"
        exit="exit"
        className="relative max-w-[85%] sm:max-w-[34%] min-h-[30%] sm:min-h-[42%] rounded-3xl bg-white/8 backdrop-blur-2xl border border-white/15 p-6 sm:p-8 shadow-2xl shadow-black/40"
      >
        {/* - Logo - */}

        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-[60%]">
          <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-full border border-white/20 shadow-xl shadow-indigo-950/30">
            <img
              src="/FinanzyLogo.png"
              alt="Logo"
              className="w-full h-full rounded-full object-cover"
            />
          </div>
        </div>

        <h2 className="text-center text-lg sm:text-3xl font-bold text-white mt-10 mb-10">
          Bem-vindo(a){name ? `, ${name}` : ""} 🎉
        </h2>

        <div className="grid grid-cols-[1fr_2fr] items-center gap-6 mb-6">
          <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-full bg-white/10 border border-white/15 shadow-xl shadow-black/20 flex items-center justify-center">
            <img
              className="w-20 h-20 object-contain"
              src={typeof Mascote === "string" ? Mascote : Mascote.src}
              alt="Mascote"
            />
          </div>

          <p className="text-sm sm:text-lg text-slate-300 font-semibold leading-relaxed">
            Estamos felizes em te receber! Explore o app e aproveite todos os
            recursos.
          </p>
        </div>

        <motion.button
          className="w-full rounded-xl bg-linear-to-r from-indigo-500 to-violet-600 py-3 font-semibold text-white shadow-lg shadow-indigo-950/40 hover:from-indigo-400 hover:to-violet-500 transition cursor-pointer"
          whileHover={{ scale: 1.02, y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleClose}
        >
          Vamos lá!
        </motion.button>
      </motion.div>
    </motion.div>
  );
};

export { NewUserModal };
