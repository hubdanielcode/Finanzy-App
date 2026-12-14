import { ChartsSection } from "@/features/transactions/components/charts/ChartsSection";
import { Header } from "@/shared/components/Header";

export default function ChartsPage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F5F5F5] dark:bg-slate-950 transition-colors duration-300">
      <Header />

      <ChartsSection />
    </div>
  );
}
