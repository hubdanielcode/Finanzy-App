const transactionFormVariants = {
  wrapper: {
    desktop: "block w-full xl:w-[360px] shrink-0",
    landscape: "block max-w-90",
    mobile:
      "fixed inset-0 z-30 bg-linear-to-br from-slate-950 via-indigo-950 to-slate-900",
  },
  form: {
    desktop:
      "bg-white/8 backdrop-blur-2xl border border-white/15 shadow-2xl shadow-black/30 rounded-2xl text-white mt-8 mb-7 py-5 w-full px-6 sticky top-6 transition-colors",
    landscape:
      "bg-white/8 backdrop-blur-2xl border border-white/15 shadow-2xl shadow-black/30 rounded-2xl text-white mt-8 mb-7 py-5 w-full px-6 sticky top-6 transition-colors",
    mobile: "flex flex-col gap-4 h-full overflow-y-auto px-4 py-6 w-full",
  },
  fieldWrapper: {
    desktop: "mb-4",
    landscape: "mb-4",
    mobile: "",
  },
  label: {
    desktop:
      "text-slate-300 text-[11px] uppercase tracking-wider font-semibold mb-2 block",
    landscape:
      "text-slate-300 text-[11px] uppercase tracking-wider font-semibold mb-2 block",
    mobile:
      "text-slate-300 text-[11px] uppercase tracking-wider font-semibold mb-2 block",
  },
} as const;

const transactionListVariants = {
  wrapper: {
    desktop: "flex flex-col w-full",
    landscape: "flex flex-col w-105",
  },
} as const;

export { transactionFormVariants, transactionListVariants };
