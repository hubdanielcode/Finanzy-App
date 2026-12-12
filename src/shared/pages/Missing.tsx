import Link from "next/link";

const Missing: React.FC = () => {
  return (
    <div className="relative flex flex-col items-center justify-center h-screen bg-linear-to-br from-slate-950 via-indigo-950 to-slate-900 text-slate-100 overflow-hidden">
      <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-indigo-600/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-violet-600/20 blur-3xl" />

      <div className="relative flex flex-col justify-center items-center bg-white/8 backdrop-blur-2xl border border-white/15 rounded-xl p-6 shadow-2xl shadow-black/40">
        {/* - Texto - */}

        <h1 className="text-5xl font-bold text-white">404</h1>
        <p className="text-2xl mt-8 text-white font-bold">
          Página não encontrada
        </p>

        {/* - Botão - */}

        <Link
          className="mt-8 px-4 py-2 bg-linear-to-r from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500 rounded-lg text-white font-semibold text-sm transition shadow-lg shadow-indigo-950/40"
          role="link"
          href="/"
        >
          Voltar para a tela de Login
        </Link>
      </div>
    </div>
  );
};

export { Missing };
