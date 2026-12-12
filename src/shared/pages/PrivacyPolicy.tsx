"use client";

import {
  Shield,
  Lock,
  Eye,
  Database,
  Mail,
  ArrowLeft,
  ChevronRight,
} from "lucide-react";
import { appVersion } from "../components/Footer";
import { useRouter } from "next/navigation";

const sections = [
  {
    icon: <Database size={20} />,
    title: "Dados que Coletamos",
    content: [
      "Informações de cadastro: nome, e-mail e senha (criptografada) fornecidos no momento do registro.",
      "Dados financeiros: transações inseridas por você, incluindo título, valor, categoria, tipo e data.",
      "Dados de uso: informações sobre como você interage com o aplicativo para melhorarmos a experiência.",
      "Dados de sessão: tokens de autenticação gerados pelo Supabase para manter sua sessão ativa com segurança.",
    ],
  },

  {
    icon: <Lock size={20} />,
    title: "Como Protegemos seus Dados",
    content: [
      "Suas senhas são armazenadas usando algoritmos de hash seguros — nunca em texto puro.",
      "Toda comunicação entre o aplicativo e nossos servidores é feita via HTTPS/TLS.",
      "Utilizamos o Supabase como provedor de banco de dados, que segue padrões internacionais de segurança (SOC 2 Type II).",
      "O acesso aos dados é restrito por políticas de Row Level Security (RLS), garantindo que cada usuário acesse apenas suas próprias informações.",
    ],
  },

  {
    icon: <Eye size={20} />,
    title: "Como Usamos seus Dados",
    content: [
      "Para exibir seu histórico de transações, gráficos e resumos financeiros dentro do aplicativo.",
      "Para autenticar sua identidade e manter sua sessão segura.",
      "Para calcular saldos, entradas, saídas e métricas financeiras personalizadas.",
      "Não vendemos, alugamos ou compartilhamos seus dados financeiros com terceiros para fins comerciais.",
    ],
  },

  {
    icon: <Shield size={20} />,
    title: "Seus Direitos",
    content: [
      "Você pode acessar, corrigir ou excluir seus dados a qualquer momento por meio das configurações da conta.",
      "Você tem o direito de solicitar a exportação de todos os seus dados pessoais.",
      "Você pode encerrar sua conta e solicitar a exclusão permanente de todos os seus dados.",
      "Em conformidade com a LGPD (Lei Geral de Proteção de Dados — Lei nº 13.709/2018), garantimos transparência no tratamento de suas informações.",
    ],
  },
];

const PrivacyPolicy = () => {
  /* - Definições - */

  const router = useRouter();

  const handleBack = () => {
    const from =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("from")
        : null;
    router.push(from || "/cadastro");
  };

  return (
    <div className="relative min-h-screen bg-linear-to-br from-slate-950 via-indigo-950 to-slate-900 text-slate-100 font-sans overflow-hidden">
      <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-violet-600/15 blur-3xl" />

      {/* - Header - */}

      <div className="relative w-full px-6 py-10 sm:py-14 border-b border-white/10 bg-slate-950/40 backdrop-blur-xl">
        <div className="max-w-3xl mx-auto">
          <button
            className="inline-flex items-center gap-2 text-slate-300
          hover:text-indigo-300 hover:underline text-sm
          font-semibold mb-6 transition-colors cursor-pointer"
            onClick={handleBack}
          >
            <ArrowLeft size={16} />
            Voltar
          </button>

          <div className="flex items-center gap-4 mb-4">
            <div className="bg-white/10 border border-white/15 backdrop-blur-sm rounded-2xl p-3">
              <Shield className="text-indigo-300 h-8 w-8" />
            </div>

            <div>
              <p className="text-slate-400 text-sm font-semibold tracking-widest">
                Finanzy
              </p>

              <h1 className="text-white font-bold text-3xl sm:text-4xl leading-tight">
                Política de Privacidade
              </h1>
            </div>
          </div>
          <p className="text-slate-400 text-sm mt-3">
            Última atualização: <strong> 03 de Maio de 2026</strong>{" "}
            &nbsp;·&nbsp; {appVersion}
          </p>
        </div>
      </div>

      {/* - Introdução - */}

      <div className="relative max-w-3xl mx-auto px-6 py-8">
        <div className="bg-white/8 backdrop-blur-2xl border border-white/15 rounded-xl px-6 py-5 mb-6 shadow-2xl shadow-black/20">
          <p className="text-slate-300 leading-relaxed text-base">
            Sua privacidade é fundamental para o{" "}
            <strong className="text-indigo-300">Finanzy</strong>. Esta política
            descreve de forma clara e transparente quais informações coletamos,
            como as utilizamos e quais são os seus direitos como titular dos
            dados. Ao usar nosso aplicativo, você concorda com as práticas
            descritas aqui.
          </p>
        </div>

        {/* - Seções - */}

        <div className="flex flex-col gap-5">
          {sections.map((section, index) => (
            <div
              className="bg-white/8 backdrop-blur-2xl border border-white/15 rounded-xl shadow-2xl shadow-black/20 overflow-hidden"
              key={index}
            >
              <div className="flex items-center gap-3 px-6 py-4 border-b border-white/10 bg-white/5">
                <div className="text-indigo-300 rounded-lg p-2">
                  {section.icon}
                </div>

                <h2 className="font-bold text-white text-lg">
                  {section.title}
                </h2>
              </div>

              <ul className="px-6 py-4 flex flex-col gap-3">
                {section.content.map((content, contentIndex) => (
                  <li
                    key={contentIndex}
                    className="flex items-start gap-3 text-slate-300 text-sm font-semibold leading-relaxed"
                  >
                    <ChevronRight
                      size={20}
                      className="text-indigo-400 mt-0.5 shrink-0"
                    />
                    {content}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* - Cookies - */}

        <div className="bg-white/8 backdrop-blur-2xl border border-white/15 rounded-xl px-6 py-5 mt-5 shadow-2xl shadow-black/20">
          <h2 className="font-bold text-white text-lg mb-3">
            Cookies e Armazenamento Local
          </h2>

          <p className="text-slate-300 text-sm leading-relaxed">
            O Finanzy utiliza cookies de sessão e armazenamento local apenas
            para manter você autenticado e salvar preferências de interface. Não
            utilizamos cookies de rastreamento publicitário ou terceiros. Você
            pode limpar esses dados a qualquer momento pelo navegador.
          </p>
        </div>

        {/* - Contato - */}

        <div className="rounded-xl px-6 py-5 mt-5 flex items-start gap-4 bg-linear-to-r from-indigo-500 to-violet-600 shadow-lg shadow-indigo-950/40">
          <div className="bg-white/20 border border-white/20 rounded-lg p-2 shrink-0">
            <Mail className="text-white h-5 w-5" />
          </div>

          <div>
            <h2 className="font-bold text-white text-lg mb-1">
              Entre em Contato
            </h2>

            <p className="text-white text-sm leading-relaxed">
              Dúvidas sobre esta política ou sobre o tratamento dos seus dados?
              Fale com o desenvolvedor:{" "}
              <a
                className="underline text-white font-semibold hover:text-indigo-200 hover:underline transition-colors"
                href="mailto:contato@finanzy.app"
              >
                contato@finanzy.app
              </a>
            </p>
          </div>
        </div>

        <p className="text-center text-slate-500 text-xs mt-8 pb-8">
          © 2026 <strong className="text-slate-400">Finanzy</strong> Todos os
          direitos reservados. · App desenvolvido por{" "}
          <strong className="text-slate-400">Daniel Lorenzo</strong>
        </p>
      </div>
    </div>
  );
};

export { PrivacyPolicy };
