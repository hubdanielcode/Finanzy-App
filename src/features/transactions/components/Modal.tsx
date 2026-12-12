import { X, ChevronDown, RotateCcw, Check } from "lucide-react";
import { useState } from "react";
import type { Transaction } from "../model/transactionTypes";
import { motion } from "motion/react";
import { regex, masks } from "@/shared";
import { useToast } from "@/shared/context/ToastContext";
import { modalBackdrop, modalPanel } from "@/shared/utils/motion";

interface ModalProps {
  transaction: Transaction;
  onClose: () => void;
  onSubmit: (updatedTransaction: Transaction) => void;
  ExpenseOptions: string[];
  IncomeOptions: string[];
}

const fieldClass =
  "w-full bg-white/95 px-4 h-12 border border-white/20 rounded-xl text-sm font-medium outline-none text-slate-800 placeholder:text-slate-400 transition-all duration-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/50";

const Modal: React.FC<ModalProps> = ({
  transaction,
  onClose,
  onSubmit,
  ExpenseOptions,
  IncomeOptions,
}) => {
  /* - Puxando do context - */

  const toast = useToast();

  /* - Estados da transação a ser editada - */

  const [title, setTitle] = useState(transaction.title);
  const [amount, setAmount] = useState(transaction.amount);
  const [amountInput, setAmountInput] = useState(
    transaction.amount.toFixed(2).replace(".", ","),
  );
  const [category, setCategory] = useState(transaction.category);
  const [type, setType] = useState(transaction.type);
  const [date, setDate] = useState(transaction.date);
  const [isOpen, setIsOpen] = useState<boolean>(false);

  /* - Definições - */

  const today = new Date().toISOString().split("T")[0];

  const handleReset = () => {
    setTitle(transaction.title);
    setAmount(transaction.amount);
    setAmountInput(transaction.amount.toFixed(2).replace(".", ","));
    setCategory(transaction.category);
    setType(transaction.type);
    setDate(transaction.date);
    toast.info("Campos restaurados.");
  };

  return (
    <motion.div
      variants={modalBackdrop}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        variants={modalPanel}
        initial="hidden"
        animate="visible"
        exit="exit"
        onClick={(e) => e.stopPropagation()}
        className="flex flex-col bg-slate-900/90 backdrop-blur-2xl w-full max-w-lg max-h-[92vh] rounded-2xl border border-white/15 shadow-2xl shadow-black/60 overflow-hidden"
        role="dialog"
      >
        {/* - Cabeçalho - */}

        <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-white/10">
          <div>
            <h1 className="font-bold text-white text-lg tracking-tight">
              Atualize a sua transação
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Edite os detalhes e salve as alterações.
            </p>
          </div>

          <motion.button
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            aria-label="close-modal"
            onClick={onClose}
          >
            <X size={18} />
          </motion.button>
        </div>

        {/* - Corpo - */}

        <div className="flex flex-col gap-4 px-6 py-5 overflow-y-auto">
          {/* - Título - */}

          <div>
            <label className="block mb-2 text-[11px] uppercase tracking-wider font-semibold text-slate-300">
              Título
            </label>

            <input
              className={fieldClass}
              type="text"
              value={title}
              onChange={(e) => setTitle(masks.title(e.target.value))}
              maxLength={30}
            />
          </div>

          {/* - Valor - */}

          <div>
            <label className="block mb-2 text-[11px] uppercase tracking-wider font-semibold text-slate-300">
              Valor
            </label>

            <div className="flex items-center h-12 bg-white/95 px-4 border border-white/20 rounded-xl transition-all duration-200 focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-400/50">
              <span className="text-sm font-semibold text-slate-500">R$</span>
              <input
                className="h-full pl-2 outline-none w-full bg-transparent text-sm font-medium text-slate-800 placeholder:text-slate-400"
                type="text"
                pattern="[0-9]*[.,]?[0-9]{0,2}"
                inputMode="decimal"
                value={amountInput}
                onChange={(e) => {
                  const value = e.target.value;

                  if (!regex.amount.test(value)) return;
                  if (value.includes("-")) return;

                  setAmountInput(value);

                  const raw = value.replace(",", ".");
                  const parsed = parseFloat(raw);
                  setAmount(isNaN(parsed) ? 0 : parsed);
                }}
                placeholder="0,00"
                required
              />
            </div>
          </div>

          {/* - Categoria - */}

          <div className="relative">
            <label className="block mb-2 text-[11px] uppercase tracking-wider font-semibold text-slate-300">
              Categoria
            </label>

            <div className="relative">
              <input
                className={`${fieldClass} cursor-pointer pr-10`}
                type="text"
                value={category}
                placeholder="Selecione uma Categoria..."
                readOnly
                onClick={() => setIsOpen(!isOpen)}
              />

              <ChevronDown
                className={`pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </div>

            {isOpen && (
              <ul className="absolute left-0 right-0 z-50 mt-2 max-h-44 overflow-y-auto rounded-xl border border-white/15 bg-slate-900/95 backdrop-blur-xl p-1.5 shadow-2xl shadow-black/50 no-scrollbar">
                {(type === "Entrada" ? IncomeOptions : ExpenseOptions).map(
                  (option) => (
                    <li
                      key={option}
                      className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium cursor-pointer transition-colors ${
                        category === option
                          ? "bg-indigo-500/20 text-indigo-300"
                          : "text-slate-300 hover:bg-white/10"
                      }`}
                      onClick={() => {
                        setCategory(option);
                        setIsOpen(false);
                      }}
                    >
                      {option}
                    </li>
                  ),
                )}
              </ul>
            )}
          </div>

          {/* - Data - */}

          <div>
            <label className="block mb-2 text-[11px] uppercase tracking-wider font-semibold text-slate-300">
              Data
            </label>

            <input
              className={fieldClass}
              type="date"
              value={date}
              max={today}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>

        {/* - Rodapé - */}

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-white/10 bg-white/[0.02]">
          <motion.button
            className="flex items-center gap-2 bg-transparent hover:bg-white/10 font-semibold text-slate-200 border border-white/15 h-11 px-4 rounded-xl cursor-pointer transition-colors"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleReset}
          >
            <RotateCcw className="h-4 w-4" />
            Resetar
          </motion.button>

          <motion.button
            className="flex items-center gap-2 bg-linear-to-r from-indigo-500 to-violet-600 font-semibold text-white shadow-lg shadow-indigo-950/40 hover:from-indigo-400 hover:to-violet-500 h-11 px-5 rounded-xl cursor-pointer transition-all"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              if (!title.trim()) {
                toast.error("O título não pode ser vazio.");
                return;
              }
              onSubmit({ ...transaction, title, amount, category, type, date });
            }}
          >
            <Check className="h-4 w-4" />
            Salvar
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export { Modal };
