"use client";

import { useEffect, useMemo, useState } from "react";
import {
  TransactionForm,
  TransactionList,
  Filter,
  MobileTransactionList,
  MobileActionBar,
  ChartsSection,
  useTransactionContext,
} from "../../features/transactions";
import { useMobileContext } from "@/features/transactions/hooks/useMobileContext";
import { calculatePeriod } from "@/shared/utils/date";

export interface MainContentProps {
  isMobileFormOpen: boolean;
  setIsMobileFormOpen: (isMobileFormOpen: boolean) => void;
  isMobileTransactionListOpen: boolean;
  setIsMobileTransactionListOpen: (isMobileTransactionListOpen: boolean) => void;
  isMobileChartOpen: boolean;
  setIsMobileChartOpen: (isMobileChartOpen: boolean) => void;
}

const MainContent = () => {
  /* - Puxando do context - */

  const { isMobile, isLandscape } = useMobileContext();
  const { setIsWidgetOpen, transactions } = useTransactionContext();
  const { isMobileFormOpen, setIsMobileFormOpen, isMobileTransactionListOpen, setIsMobileTransactionListOpen, setIsMobileChartOpen } =
    useMobileContext();

  /* - Estados de transação - */

  const [title, setTitle] = useState<string>("");
  const [amount, setAmount] = useState<string>("");
  const [date, setDate] = useState<string>("");
  const [type, setType] = useState<"Entrada" | "Saída" | null>(null);
  const [category, setCategory] = useState<string>("");
  const [period, setPeriod] = useState<
    | "Hoje"
    | "Última Semana"
    | "Último Mês"
    | "Último Bimestre"
    | "Último Trimestre"
    | "Último Quadrimestre"
    | "Último Semestre"
    | "Último Ano"
    | "Mais de um ano"
    | null
  >(null);

  /* - Estados de busca - */

  const [searchQuery, setSearchQuery] = useState<string>("");

  /* - Definições - */

  const isMobileLandscape = isLandscape && !isMobile;
  const isDesktop = !isMobile && !isLandscape;
  const formProps = { title, setTitle, amount, setAmount, date, setDate };

  /* - Funções - */

  // 1. Filtrando as transações

  const filteredTransactions = useMemo(() => {
    let result = [...transactions];

    if (searchQuery.trim()) {
      result = result.filter((transaction) => transaction.title.toLowerCase().includes(searchQuery.toLowerCase()));
    }

    if (type) {
      result = result.filter((transaction) => transaction.type === type);
    }

    if (period) {
      /* - Deriva o período da data a cada render para nunca ficar obsoleto - */

      result = result.filter((transaction) => calculatePeriod(transaction.date) === period);
    }

    if (category) {
      result = result.filter((transaction) => transaction.category === category);
    }

    return result;
  }, [transactions, searchQuery, type, period, category]);

  // 2. Bloqueia scroll se for mobile

  useEffect(() => {
    const shouldBlockScroll = isMobileFormOpen || isMobileTransactionListOpen;

    /* - Remove a propriedade (em vez de "auto") para não quebrar o sticky - */

    if (shouldBlockScroll) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.removeProperty("overflow");
    }

    return () => {
      document.body.style.removeProperty("overflow");
    };
  }, [isMobileFormOpen, isMobileTransactionListOpen]);

  return (
    <div className="w-full flex flex-1 flex-col bg-[#F5F5F5] dark:bg-slate-950 transition-colors duration-300">
      <main className="relative isolate flex-1 w-full bg-[#F5F5F5] dark:bg-slate-950">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-96 bg-linear-to-b from-indigo-100/80 via-indigo-50/40 to-transparent dark:from-indigo-500/10 dark:via-indigo-500/5"
        />

        {isMobile && (
          <MobileActionBar
            OpenForm={() => setIsMobileFormOpen(true)}
            OpenTransactionList={() => setIsMobileTransactionListOpen(true)}
            OpenChart={() => setIsMobileChartOpen(true)}
            onConnectBank={() => setIsWidgetOpen(true)}
          />
        )}

        <div className="flex w-full flex-1 items-start gap-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-transparent transition-colors duration-300">
          {!isMobile && (
            <TransactionForm
              {...formProps}
              variant={isMobileLandscape ? "landscape" : "desktop"}
            />
          )}

          {(isMobileLandscape || isDesktop) && (
            <div className="flex flex-col flex-1 min-w-0 bg-transparent transition-colors duration-300">
              <Filter
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                filteredTransactions={filteredTransactions}
                type={type}
                setType={setType}
                period={period}
                setPeriod={setPeriod}
                category={category}
                setCategory={setCategory}
              />

              <TransactionList
                transactions={filteredTransactions}
                variant={isMobileLandscape ? "landscape" : "desktop"}
              />
            </div>
          )}
        </div>

        {isMobileFormOpen && (
          <TransactionForm
            {...formProps}
            variant="mobile"
            isMobileFormOpen={isMobileFormOpen}
            setIsMobileFormOpen={setIsMobileFormOpen}
          />
        )}

        {isMobileTransactionListOpen && (
          <MobileTransactionList
            transactions={filteredTransactions}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            filteredTransactions={filteredTransactions}
            type={type}
            setType={setType}
            period={period}
            setPeriod={setPeriod}
            category={category}
            setCategory={setCategory}
            isMobileTransactionListOpen={isMobileTransactionListOpen}
            setIsMobileTransactionListOpen={setIsMobileTransactionListOpen}
          />
        )}

        <ChartsSection />
      </main>
    </div>
  );
};

export { MainContent };
