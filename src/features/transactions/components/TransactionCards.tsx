import { ArrowDownCircle, ArrowUpCircle, Wallet } from "lucide-react";
import { formatPrivateCurrency } from "../utils/formatPrivateCurrency";
import { useTransactionContext } from "../hooks/useTransactionContext";
import { motion } from "motion/react";
import { staggerContainer, staggerItem } from "@/shared/utils/motion";

const TransactionCards: React.FC<{ isPrivate: boolean }> = ({ isPrivate }) => {
  /* - Puxando do context - */

  const { totalIncome, totalExpense, availableMoney } = useTransactionContext();

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="flex flex-col sm:flex sm:flex-row md:flex md:flex-row gap-4 mt-3 py-2"
    >
      {/* - Entradas - */}

      <motion.div
        variants={staggerItem}
        whileHover={{ y: -3, scale: 1.02 }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
        className="group relative overflow-hidden bg-white/8 border border-white/15 backdrop-blur-2xl rounded-2xl w-full flex-1 h-25 md:h-35 flex px-4 md:px-6 shadow-lg shadow-black/20 hover:bg-white/12 transition-colors"
      >
        <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-emerald-400/80 to-teal-300/40" />

        <div className="text-green-300 bg-green-600/50 border border-green-300/30 rounded-xl h-8 w-11 md:h-12 md:w-15 mt-4 md:mt-6 md:p-2 flex justify-center items-center">
          <ArrowDownCircle className="h-6 w-6 md:h-9 md:w-9" />
        </div>

        <div className="flex flex-col w-full pl-4 min-w-0">
          <h1 className="text-white font-semibold text-lg md:text-2xl mt-4 md:mt-8 mb-2 md:mb-4">
            Entradas
          </h1>

          <p className="font-bold text-white text-[clamp(1rem,0.42vw,1.5rem)] whitespace-nowrap mb-4">
            {formatPrivateCurrency(totalIncome, isPrivate)}
          </p>
        </div>
      </motion.div>

      {/* - Saídas - */}

      <motion.div
        variants={staggerItem}
        whileHover={{ y: -3, scale: 1.02 }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
        className="group relative overflow-hidden bg-white/8 border border-white/15 backdrop-blur-2xl rounded-2xl w-full flex-1 h-25 md:h-35 flex px-4 md:px-6 shadow-lg shadow-black/20 hover:bg-white/12 transition-colors"
      >
        <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-rose-400/80 to-orange-300/40" />

        <div className="text-red-300 bg-red-600/50 border border-red-300/30 rounded-xl h-8 w-11 md:h-12 md:w-15 mt-4 md:mt-6 md:p-2 flex justify-center items-center">
          <ArrowUpCircle className="h-6 w-6 md:h-9 md:w-9" />
        </div>

        <div className="flex flex-col w-full pl-4 min-w-0">
          <h1 className="text-white font-semibold text-lg md:text-2xl mt-4 md:mt-8 mb-2 md:mb-4">
            Saídas
          </h1>

          <p className="font-bold text-white text-[clamp(1rem,0.42vw,1.5rem)] whitespace-nowrap mb-4">
            {formatPrivateCurrency(totalExpense, isPrivate)}
          </p>
        </div>
      </motion.div>

      {/* - Saldo - */}

      <motion.div
        variants={staggerItem}
        whileHover={{ y: -3, scale: 1.02 }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
        className="group relative overflow-hidden bg-white/8 border border-white/15 backdrop-blur-2xl rounded-2xl w-full flex-1 h-25 md:h-35 flex px-4 md:px-6 shadow-lg shadow-black/20 hover:bg-white/12 transition-colors"
      >
        <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-indigo-300/90 to-violet-300/40" />

        <div className="text-indigo-200 bg-indigo-500/40 border border-indigo-300/30 rounded-xl h-8 w-11 md:h-12 md:w-15 mt-4 md:mt-6 md:p-2 flex justify-center items-center">
          <Wallet className="h-6 w-6 md:h-9 md:w-9" />
        </div>

        <div className="flex flex-col w-full pl-4 min-w-0">
          <h1 className="text-white font-semibold text-lg md:text-2xl mt-4 md:mt-8 mb-2 md:mb-4">
            Saldo
          </h1>

          <p
            className={`font-bold text-[clamp(1rem,0.42vw,1.5rem)] whitespace-nowrap mb-4 ${
              availableMoney > 0
                ? "text-green-300"
                : availableMoney < 0
                  ? "text-red-300"
                  : "text-white"
            }`}
            data-testid="saldo"
          >
            {formatPrivateCurrency(availableMoney, isPrivate)}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};

export { TransactionCards };
