import type { PeriodType } from "../../features/transactions/model/transactionTypes";

const formatTodayString = (): string => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const parseTransactionDate = (dateStr: string): Date | null => {
  if (!dateStr) return null;

  const datePart = dateStr.slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datePart);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const date = new Date(year, month - 1, day);
  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
};

const calculatePeriod = (transactionDate: string): PeriodType => {
  const parsed = parseTransactionDate(transactionDate);
  if (!parsed) return "Hoje";

  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const txUtc = Date.UTC(
    parsed.getFullYear(),
    parsed.getMonth(),
    parsed.getDate(),
  );

  const diffDays = Math.max(0, Math.round((todayUtc - txUtc) / 86_400_000));

  if (diffDays === 0) return "Hoje";
  if (diffDays <= 7) return "Última Semana";
  if (diffDays <= 30) return "Último Mês";
  if (diffDays <= 60) return "Último Bimestre";
  if (diffDays <= 90) return "Último Trimestre";
  if (diffDays <= 120) return "Último Quadrimestre";
  if (diffDays <= 180) return "Último Semestre";
  if (diffDays <= 365) return "Último Ano";
  return "Mais de um ano";
};

export { formatTodayString, parseTransactionDate, calculatePeriod };
