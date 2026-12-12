# 💰 Finanzy

Dashboard de **gestão financeira pessoal** construído com **Next.js 16 (App Router)**, TypeScript, Tailwind CSS v4 e Supabase. O app permite controlar receitas e despesas, acompanhar o saldo em tempo real e visualizar a evolução financeira em gráficos interativos.

🔗 Deploy: https://finanzy-app.vercel.app/  
🔗 Repositório: https://github.com/hubdanielcode/Finanzy-App

---

## 🚀 Funcionalidades

- Cadastro, login, recuperação de senha e sessão persistente
- CRUD completo de transações (título, valor, tipo, categoria e data)
- Cálculo automático de entradas, saídas e saldo
- Filtros por período, categoria e tipo
- Paginação com seletor de itens por página
- Gráficos de entradas/saídas por mês, saldo mensal e categorias
- Integração com Open Finance via Pluggy (sincronização de transações)
- Layout responsivo para desktop, mobile e mobile landscape
- Tema claro/escuro, notificações (toasts) e animações com Motion
- Testes automatizados com Vitest e React Testing Library

---

## 🧱 Stack

| Camada | Tecnologia |
| :--- | :--- |
| Framework | Next.js 16 (App Router) |
| Linguagem | TypeScript |
| Estilos | Tailwind CSS v4 + PostCSS |
| UI/Animação | Motion (Framer Motion), Lucide Icons |
| Gráficos | Recharts |
| Backend/Auth | Supabase (Postgres, Auth, Edge Functions) |
| Integração bancária | Pluggy Connect |
| Testes | Vitest + Testing Library + jsdom |

---

## 🏗️ Arquitetura

O App Router (`src/app/`) é uma camada fina de rotas, layouts e metadata. Toda a lógica de domínio fica organizada por feature em `src/features/`, e primitivas compartilhadas em `src/shared/`.

```text
src/
├── app/                          # Rotas, layouts e metadata (Next.js App Router)
│   ├── layout.tsx                # Fontes, Providers e scripts globais
│   ├── page.tsx                  # "/" -> Login
│   ├── cadastro/                 # "/cadastro" -> Cadastro
│   ├── recuperar-senha/          # "/recuperar-senha" -> Recuperação de senha
│   ├── politica-de-privacidade/
│   ├── termos-de-uso/
│   └── (protected)/              # Área autenticada (ProtectedRoute + TransactionProvider)
│       ├── pagina-principal/     # Dashboard
│       └── graficos/             # Página dedicada de gráficos
├── features/
│   ├── authentication/           # Login, cadastro, recuperação, contexto e proteção de rotas
│   └── transactions/             # Transações, filtros, gráficos, mobile e services
└── shared/                       # Componentes, contextos, hooks e utils reutilizáveis
```

Decisões principais:

- **Separação por feature** — cada domínio concentra componentes, hooks, modelo e services.
- **Context API** para autenticação, transações, tema e estado de layout mobile.
- **Camada de services** isolando o acesso ao Supabase (transações e Pluggy).
- **Rotas protegidas** via `(protected)/layout.tsx` + `ProtectedRoute`.
- **Período derivado da data** no momento da leitura/filtro, mantendo a coluna `period` por compatibilidade.

Detalhes da migração de Vite/React Router para Next.js estão em [`MIGRATION_TO_NEXTJS.md`](./MIGRATION_TO_NEXTJS.md).

---

## 🔐 Autenticação e segurança

- Login com e-mail/senha via Supabase Auth (JWT).
- Sessão em `localStorage` com “Lembre-me” ou em `sessionStorage` sem ele.
- Redirecionamento automático de usuários não autenticados.
- **RLS (Row Level Security)** garante que cada usuário acesse apenas seus próprios dados; políticas documentadas em [`supabase/migrations/`](./supabase/migrations/).
- Operações de atualização/exclusão são escopadas por `id` **e** `user_id` no service.
- Segredos da Pluggy permanecem apenas nas Edge Functions (nunca no bundle do cliente).
- Sincronização Pluggy valida a propriedade da conta/item antes de gravar, e `external_id` é único **por usuário**.

---

## ⚙️ Variáveis de ambiente

Crie um arquivo `.env.local` na raiz:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<seu-projeto>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<sua-anon-key>
NEXT_PUBLIC_REDIRECT_URL=http://localhost:3000
```

> Apenas variáveis `NEXT_PUBLIC_*` são expostas ao cliente. Nunca coloque a `service_role` key nem credenciais da Pluggy nesse arquivo.

### Edge Functions (secrets no Supabase)

```bash
supabase secrets set \
  PLUGGY_CLIENT_ID=<client-id> \
  PLUGGY_CLIENT_SECRET=<client-secret> \
  ALLOWED_ORIGIN=https://seu-dominio.com
```

`SUPABASE_URL` e `SUPABASE_ANON_KEY` são injetadas automaticamente pelo runtime do Supabase. `ALLOWED_ORIGIN` define a origem permitida pelo CORS (padrão local: `http://localhost:3000`).

---

## ▶️ Executando localmente

Pré-requisitos: Node.js 20+ e npm.

```bash
git clone https://github.com/hubdanielcode/Finanzy-App.git
cd Finanzy-App
npm install
```

Configure o `.env.local` conforme acima e inicie o servidor:

```bash
npm run dev
```

Acesse: http://localhost:3000

### Banco de dados e Edge Functions

```bash
# Aplica as migrations (inclui RLS e índices)
supabase db push

# Publica as funções de integração com a Pluggy
supabase functions deploy pluggy-auth
supabase functions deploy pluggy-sync
```

---

## 🧪 Scripts

| Script | Descrição |
| :--- | :--- |
| `npm run dev` | Servidor de desenvolvimento (Next.js + webpack) |
| `npm run build` | Build de produção |
| `npm start` | Executa o build de produção |
| `npm run lint` | ESLint em todo o projeto |
| `npm test` | Vitest em modo watch |
| `npm run test:ui` | Vitest com interface |

Verificação completa recomendada antes de abrir PR:

```bash
npx tsc --noEmit
npm run lint
npm run build
npx vitest run
```

Os testes usam credenciais fictícias do Supabase e mocks do App Router, portanto não exigem segredos reais.

---

## 📊 Gráficos

- **Entradas e Saídas por Mês** — barras com filtro por ano.
- **Saldo por Mês** — linha com evolução do saldo.
- **Categorias de Saída/Entrada** — pizza com filtro por período.

Os dados são derivados das transações via hooks (`useYearlyChartData`, `useBalanceChartData`, `useCategoryChartData`) e atualizados conforme o contexto de transações muda.

---

## 🌍 Deploy

O projeto é compatível com a Vercel. Configure as variáveis `NEXT_PUBLIC_*` no painel do projeto e mantenha os segredos da Pluggy apenas no Supabase.

---

## 📄 Licença

Projeto livre para fins de estudo, aprendizado e uso pessoal.
