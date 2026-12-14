import { Plus, X, ChevronDown, Loader2, ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ExpenseOptions, IncomeOptions, TransactionTypeOptions } from "../model/transactionOptions";
import type { NewTransaction, TransactionType, Period } from "../model/transactionTypes";
import { calculatePeriod, formatTodayString } from "../../../shared/utils/date";
import { createTransaction } from "../services/transactionService";
import { supabase } from "../../../../supabase/supabase";
import { useTransactionContext } from "../hooks/useTransactionContext";
import { useToast } from "@/shared/context/ToastContext";
import { regex, masks } from "@/shared";
import { motion } from "motion/react";
import { transactionFormVariants } from "../model/variants";

type Variant = "desktop" | "landscape" | "mobile";

export interface TransactionFormProps {
  variant: Variant;
  title: string;
  setTitle: (title: string) => void;
  amount: string;
  setAmount: (amount: string) => void;
  date: string;
  setDate: (date: string) => void;
  isMobileFormOpen?: boolean;
  setIsMobileFormOpen?: (open: boolean) => void;
}

const inputBase =
  "w-full bg-slate-50 dark:bg-slate-800 px-4 h-12 border border-slate-200 dark:border-white/10 rounded-xl outline-none text-sm font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-all duration-200 hover:border-slate-300 dark:hover:border-slate-600 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20";

const TransactionForm: React.FC<TransactionFormProps> = ({
  variant,
  title,
  setTitle,
  amount,
  setAmount,
  date,
  setDate,
  isMobileFormOpen,
  setIsMobileFormOpen,
}) => {
  /* - Puxando do context - */

  const { fetchTransactions } = useTransactionContext();
  const toast = useToast();

  /* - Estados do form - */

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [formType, setFormType] = useState<"Entrada" | "Saída" | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  /* - Definições - */

  const DropDownRef = useRef<HTMLDivElement | null>(null);
  const TypeRef = useRef<HTMLFormElement | null>(null);
  const todayString = formatTodayString();
  const isMobile = variant === "mobile";

  /* - Funções - */

  // 1. Abre o form limpo no mobile

  useEffect(() => {
    if (isMobile && isMobileFormOpen) {
      setFormType(null);
      setSelectedCategory("");
      setIsOpen(false);
    }
  }, [isMobile, isMobileFormOpen]);

  // 2. Fecha o erro ao clicar fora

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (DropDownRef.current && !DropDownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }

      if (!isMobile && TypeRef.current && !TypeRef.current.contains(event.target as Node)) {
        setFormType(null);
        setSelectedCategory("");
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMobile]);

  // 3. Insere o valor

  const handleAmountChange = (value: string) => {
    if (isMobile) {
      setAmount(value);
    } else if (regex.amount.test(value)) {
      setAmount(masks.amount(value));
    }
  };

  // 4. Marca a transação como "Entrada" ou "Saída", limpa o campo de categoria e fecha o dropdown

  const handleSelectType = (type: "Entrada" | "Saída") => {
    setFormType(type);
    setSelectedCategory("");
    setIsOpen(false);
  };

  // 5. Abre ou fecha a lista de categorias a depender do tipo escolhido

  const handleToggleDropDown = () => {
    if (!formType) return;
    setIsOpen((prev) => !prev);
  };

  // 6. Envia o formulário e adiciona a transação desejada

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!formType || !selectedCategory) {
      toast.error("Selecione o tipo e a categoria da transação.");
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      toast.error("Sessão expirada. Faça login novamente.");
      return;
    }

    const newTransaction: NewTransaction = {
      title: title.trim(),
      amount: Number(amount.replace(",", ".")),
      type: formType.trim() as TransactionType,
      category: selectedCategory.trim(),
      date,
      period: calculatePeriod(date).trim() as Period,
    };

    setIsSubmitting(true);
    try {
      await createTransaction(newTransaction);
      await fetchTransactions();

      setTitle("");
      setAmount("");
      setDate("");
      setFormType(null);
      setSelectedCategory("");
      setIsOpen(false);
      toast.success("Transação adicionada com sucesso!");
      if (isMobile) setIsMobileFormOpen?.(false);
    } catch (error) {
      console.log("Erro ao criar transação:", error);
      toast.error("Não foi possível adicionar a transação. Verifique os valores e tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const TransactionFrormVariant = {
    wrapper: transactionFormVariants.wrapper[variant],
    form: transactionFormVariants.form[variant],
    fieldWrapper: transactionFormVariants.fieldWrapper[variant],
    label: transactionFormVariants.label[variant],
  };

  /* - Botões de tipo - */

  const TypeButtons = isMobile ? (
    <div className="grid grid-cols-2 gap-3">
      {TransactionTypeOptions.map((type) => {
        const active = formType === type;
        const isIncome = type === "Entrada";
        return (
          <button
            key={type}
            type="button"
            onClick={() => handleSelectType(type)}
            className={`flex items-center justify-center gap-2 h-12 rounded-xl border text-sm font-semibold transition-all duration-200 outline-none active:scale-[0.98] ${
              active
                ? isIncome
                  ? "bg-emerald-500/20 border-emerald-400/60 text-green-600 dark:text-emerald-300"
                  : "bg-rose-500/20 border-rose-400/60 text-red-600 dark:text-rose-300"
                : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300"
            }`}
          >
            {isIncome ? <ArrowDownCircle className="h-4 w-4" /> : <ArrowUpCircle className="h-4 w-4" />}
            {type}
          </button>
        );
      })}
    </div>
  ) : (
    <div className="grid grid-cols-2 gap-3 mb-4">
      <motion.button
        className={`flex items-center justify-center gap-2 font-semibold h-12 rounded-xl border cursor-pointer transition-all duration-200 ${
          formType === "Entrada"
            ? "bg-emerald-500/20 text-green-600 dark:text-emerald-300 border-emerald-400/60"
            : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-300 hover:border-emerald-300 dark:hover:border-emerald-400/40"
        }`}
        whileTap={{ scale: 0.97 }}
        type="button"
        onClick={() => handleSelectType("Entrada")}
      >
        <ArrowDownCircle className="h-4 w-4" />
        Entrada
      </motion.button>

      <motion.button
        className={`flex items-center justify-center gap-2 font-semibold h-12 rounded-xl border cursor-pointer transition-all duration-200 ${
          formType === "Saída"
            ? "bg-rose-500/20 text-red-600 dark:text-rose-300 border-rose-400/60"
            : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:bg-rose-50 dark:hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-300 hover:border-rose-300 dark:hover:border-rose-400/40"
        }`}
        whileTap={{ scale: 0.97 }}
        type="button"
        onClick={() => handleSelectType("Saída")}
      >
        <ArrowUpCircle className="h-4 w-4" />
        Saída
      </motion.button>
    </div>
  );

  return (
    <div className={TransactionFrormVariant.wrapper}>
      <form
        className={TransactionFrormVariant.form}
        ref={TypeRef}
        onSubmit={handleSubmit}
      >
        {/* - Cabeçalho - */}

        <div className={`flex items-center gap-3 ${isMobile ? "pb-4" : "w-full pb-4 mb-5 border-b border-slate-100 dark:border-white/10"}`}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-slate-950 via-indigo-950 to-slate-900 hover:from-slate-800 hover:via-indigo-800 hover:to-slate-800 text-white shadow-lg shadow-indigo-500/25">
            <Plus className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <h1 className="font-bold text-slate-900 dark:text-slate-100 text-lg tracking-tight">Nova Transação</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Registre uma entrada ou saída</p>
          </div>

          {isMobile && (
            <button
              className="ml-auto flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-300 transition-colors hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              type="button"
              onClick={() => setIsMobileFormOpen?.(false)}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* - Título - */}

        <div className={TransactionFrormVariant.fieldWrapper}>
          <label className={TransactionFrormVariant.label}>Título</label>

          <input
            className={inputBase}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: Salário, Aluguel, Supermercado..."
            maxLength={isMobile ? 20 : 30}
            required
          />
        </div>

        {/* - Valor - */}

        <div className={TransactionFrormVariant.fieldWrapper}>
          <label className={TransactionFrormVariant.label}>Valor</label>

          <div className="flex items-center h-12 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl px-4 transition-all duration-200 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20">
            <span className="font-semibold text-slate-500 dark:text-slate-400 text-sm">R$</span>

            <input
              className="h-full pl-2 outline-none w-full bg-transparent text-sm font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
              type="text"
              inputMode={isMobile ? "decimal" : undefined}
              pattern={isMobile ? "[0-9]*[.,]?[0-9]{0,2}" : undefined}
              value={amount}
              onChange={(e) => handleAmountChange(e.target.value)}
              placeholder="0,00"
              required
            />
          </div>
        </div>

        {/* - Tipo - */}

        <div className={TransactionFrormVariant.fieldWrapper}>
          <label className={TransactionFrormVariant.label}>Tipo</label>
          {TypeButtons}
        </div>

        {/* - Categoria - */}

        <div
          className={`${TransactionFrormVariant.fieldWrapper} relative`}
          ref={DropDownRef}
        >
          <label className={TransactionFrormVariant.label}>Categoria</label>

          <div className="relative">
            <input
              className={`${inputBase} cursor-pointer pr-10 disabled:opacity-60 disabled:cursor-not-allowed`}
              type="text"
              value={selectedCategory}
              readOnly
              disabled={!formType}
              onClick={handleToggleDropDown}
              placeholder={formType ? "Selecione uma categoria" : "Selecione o tipo primeiro"}
              required
            />

            <ChevronDown
              className={`pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-transform duration-200 ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          </div>

          {isOpen && formType && (
            <motion.ul
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-0 right-0 z-20 mt-2 max-h-56 overflow-y-auto rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 p-1.5 shadow-xl shadow-slate-900/10 no-scrollbar"
            >
              {(formType === "Saída" ? ExpenseOptions : IncomeOptions).map((option) => (
                <li
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium cursor-pointer transition-colors ${
                    selectedCategory === option ? "bg-indigo-500/20 text-indigo-700 dark:text-indigo-300" : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
                  }`}
                  key={option}
                  onClick={() => {
                    setSelectedCategory(option);
                    setIsOpen(false);
                  }}
                >
                  {option}
                </li>
              ))}
            </motion.ul>
          )}
        </div>

        {/* - Data - */}

        <div className={isMobile ? "" : "mb-6"}>
          <label className={TransactionFrormVariant.label}>Data</label>

          <input
            className={inputBase}
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            max={todayString}
            min="2020-01-01"
            required
          />
        </div>

        {/* - Botão Enviar - */}

        <motion.button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 h-12 bg-linear-to-br from-slate-950 via-indigo-950 to-slate-900 font-semibold text-white rounded-xl shadow-lg shadow-indigo-500/30 hover:from-slate-800 hover:via-indigo-800 hover:to-slate-800 transition-all duration-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-70"
          whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Enviando...
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              Enviar
            </>
          )}
        </motion.button>
      </form>
    </div>
  );
};

export { TransactionForm };
