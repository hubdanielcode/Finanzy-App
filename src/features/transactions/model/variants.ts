const transactionFormVariants = {
  wrapper: {
    desktop: "block w-full xl:w-[360px] shrink-0 self-stretch",
    landscape: "block max-w-90 self-stretch",
    mobile: "fixed inset-0 z-30 bg-[#F5F5F5] dark:bg-slate-950",
  },
  form: {
    desktop:
      "bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-[0_18px_45px_-24px_rgba(15,23,42,0.35)] rounded-2xl text-slate-900 dark:text-slate-100 mt-8 mb-7 py-5 w-full px-6 sticky top-6 transition-colors",
    landscape:
      "bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-[0_18px_45px_-24px_rgba(15,23,42,0.35)] rounded-2xl text-slate-900 dark:text-slate-100 mt-8 mb-7 py-5 w-full px-6 sticky top-6 transition-colors",
    mobile: "flex flex-col gap-4 h-full overflow-y-auto px-4 py-6 w-full",
  },
  fieldWrapper: {
    desktop: "mb-4",
    landscape: "mb-4",
    mobile: "",
  },
  label: {
    desktop:
      "text-slate-500 dark:text-slate-400 text-[11px] uppercase tracking-wider font-semibold mb-2 block",
    landscape:
      "text-slate-500 dark:text-slate-400 text-[11px] uppercase tracking-wider font-semibold mb-2 block",
    mobile:
      "text-slate-500 dark:text-slate-400 text-[11px] uppercase tracking-wider font-semibold mb-2 block",
  },
} as const;

const transactionListVariants = {
  wrapper: {
    desktop: "flex flex-col w-full",
    landscape: "flex flex-col w-105",
  },
} as const;

export { transactionFormVariants, transactionListVariants };
