"use client";

import {
  FileText,
  UserCheck,
  AlertTriangle,
  Ban,
  RefreshCw,
  Scale,
  ArrowLeft,
  ChevronRight,
} from "lucide-react";
import { appVersion } from "../components/Footer";
import Link from "next/link";
import { useRouter } from "next/navigation";

const sections = [
  {
    icon: <UserCheck size={20} />,
    title: "Aceitação dos Termos",
    content: [
      "Ao criar uma conta e utilizar o Finanzy, você declara ter lido, compreendido e concordado com estes Termos de Uso.",
      "Caso não concorde com qualquer parte destes termos, você não deve utilizar o aplicativo.",
      "Estes termos se aplicam a todos os usuários do Finanzy, independentemente do plano ou modalidade de acesso.",
      "Nos reservamos o direito de atualizar estes termos periodicamente. Notificaremos você sobre mudanças significativas por e-mail ou aviso dentro do aplicativo.",
    ],
  },

  {
    icon: <FileText size={20} />,
    title: "Uso do Aplicativo",
    content: [
      "O Finanzy é uma ferramenta de controle financeiro pessoal. Você é responsável por todas as informações que inserir.",
      "Você deve ter pelo menos 18 anos ou a maioridade legal do seu país para criar uma conta.",
      "É proibido utilizar o aplicativo para atividades ilegais, incluindo lavagem de dinheiro, fraude ou qualquer prática contrária à lei brasileira.",
      "Você é responsável por manter a confidencialidade de suas credenciais de acesso (e-mail e senha).",
    ],
  },

  {
    icon: <AlertTriangle size={20} />,
    title: "Limitação de Responsabilidade",
    content: [
      "O Finanzy é uma ferramenta de organização e não presta aconselhamento financeiro, jurídico ou contábil profissional.",
      "Não nos responsabilizamos por decisões financeiras tomadas com base nas informações exibidas no aplicativo.",
      "Apesar de todos os esforços para manter o serviço disponível, não garantimos disponibilidade ininterrupta ou livre de erros.",
      "Em nenhuma hipótese seremos responsáveis por perdas financeiras decorrentes do uso ou impossibilidade de uso do aplicativo.",
    ],
  },

  {
    icon: <Ban size={20} />,
    title: "Condutas Proibidas",
    content: [
      "Tentar acessar dados de outros usuários ou realizar engenharia reversa do aplicativo.",
      "Usar bots, scripts ou qualquer automação não autorizada para interagir com o serviço.",
      "Compartilhar, revender ou sublicenciar o acesso ao aplicativo para terceiros.",
      "Inserir dados falsos, maliciosos ou que violem direitos de terceiros no sistema.",
    ],
  },

  {
    icon: <RefreshCw size={20} />,
    title: "Encerramento de Conta",
    content: [
      "Você pode encerrar sua conta a qualquer momento por meio das configurações do aplicativo ou entrando em contato com o suporte.",
      "Nos reservamos o direito de suspender ou encerrar contas que violem estes Termos de Uso, sem aviso prévio.",
      "Após o encerramento, seus dados serão mantidos por até 30 dias para fins de backup antes da exclusão permanente.",
      "Em caso de encerramento por violação dos termos, não haverá reembolso de eventuais valores pagos.",
    ],
  },

  {
    icon: <Scale size={20} />,
    title: "Legislação Aplicável",
    content: [
      "Estes Termos de Uso são regidos pela legislação brasileira, em especial o Marco Civil da Internet (Lei nº 12.965/2014) e o Código de Defesa do Consumidor.",
      "Qualquer disputa oriunda destes termos será resolvida no foro da comarca de Salvador, Bahia, Brasil.",
      "A invalidade de qualquer cláusula não afeta a validade das demais disposições destes termos.",
      "Em caso de conflito entre versões em diferentes idiomas, a versão em português prevalece.",
    ],
  },
];

const TermsOfUse = () => {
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
            className="inline-flex items-center gap-2 text-slate-300 hover:text-indigo-300 hover:underline text-sm font-semibold mb-6 transition-colors cursor-pointer"
            onClick={handleBack}
          >
            <ArrowLeft size={16} />
            Voltar
          </button>

          <div className="flex items-center gap-4 mb-4">
            <div className="bg-white/10 border border-white/15 backdrop-blur-sm rounded-2xl p-3">
              <FileText className="text-indigo-300 h-8 w-8" />
            </div>

            <div>
              <p className="text-slate-400 text-sm font-semibold tracking-widest">
                Finanzy
              </p>

              <h1 className="text-white font-bold text-3xl sm:text-4xl leading-tight">
                Termos de Uso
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
            Bem-vindo ao <strong className="text-indigo-300">Finanzy</strong>.
            Estes Termos de Uso estabelecem as regras e condições para a
            utilização do nosso aplicativo de controle financeiro pessoal. Leia
            com atenção antes de utilizar o serviço.
          </p>
        </div>

        {/* - Seções - */}

        <div className="flex flex-col gap-5">
          {sections.map((section, index) => (
            <div
              key={index}
              className="bg-white/8 backdrop-blur-2xl border border-white/15 rounded-xl shadow-2xl shadow-black/20 overflow-hidden"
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
                {section.content.map((item, itemIndex) => (
                  <li
                    key={itemIndex}
                    className="flex items-start gap-3 text-slate-300 text-sm font-semibold leading-relaxed"
                  >
                    <ChevronRight
                      size={20}
                      className="text-indigo-400 mt-0.5 shrink-0"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* - Concordo - */}

        <div className="rounded-xl px-6 py-5 mt-5 flex items-start gap-4 bg-linear-to-r from-indigo-500 to-violet-600 shadow-lg shadow-indigo-950/40">
          <div className="flex items-start gap-4">
            <div className="bg-white/20 border border-white/20 rounded-lg p-2 shrink-0">
              <Scale className="text-white h-5 w-5" />
            </div>

            <div>
              <h2 className="font-bold text-white text-lg mb-1">
                Concordância
              </h2>

              <p className="text-white text-sm leading-relaxed">
                Ao utilizar o Finanzy, você confirma que leu e concorda com
                estes Termos de Uso e com nossa{" "}
                <Link
                  className="underline text-white font-semibold hover:text-indigo-200 transition-colors"
                  href="/politica-de-privacidade"
                >
                  Política de Privacidade
                </Link>
                . Para dúvidas, entre em contato:{" "}
                <a
                  className="underline text-white font-semibold hover:text-indigo-200 transition-colors"
                  href="mailto:contato@finanzy.app"
                >
                  contato@finanzy.app
                </a>
              </p>
            </div>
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

export { TermsOfUse };
