-- ============================================================================
-- Finanzy — endurecimento de acesso a transações
-- ============================================================================
-- Esta migration documenta e aplica as garantias que o código de aplicação já
-- assume:
--   1. RLS habilitado em public.transactions.
--   2. Cada usuário só lê/escreve as próprias transações (auth.uid() = user_id).
--   3. external_id é único POR USUÁRIO (não globalmente), evitando que a
--      sincronização da Pluggy de um usuário sobrescreva a de outro.
--
-- Aplique com: supabase db push  (ou supabase migration up)
-- ============================================================================

alter table public.transactions enable row level security;

-- 1. Remove a unicidade global antiga de external_id, se existir ---------------

alter table public.transactions
  drop constraint if exists transactions_external_id_key;

-- 2. Unicidade por usuário (suporta o upsert onConflict "user_id,external_id") -

create unique index if not exists transactions_user_id_external_id_key
  on public.transactions (user_id, external_id);

-- 3. Políticas de RLS ---------------------------------------------------------

drop policy if exists "transactions_select_own" on public.transactions;
create policy "transactions_select_own"
  on public.transactions
  for select
  using (auth.uid() = user_id);

drop policy if exists "transactions_insert_own" on public.transactions;
create policy "transactions_insert_own"
  on public.transactions
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "transactions_update_own" on public.transactions;
create policy "transactions_update_own"
  on public.transactions
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "transactions_delete_own" on public.transactions;
create policy "transactions_delete_own"
  on public.transactions
  for delete
  using (auth.uid() = user_id);

-- 4. Perfil do usuário também deve ser privado ---------------------------------

alter table public.users enable row level security;

drop policy if exists "users_select_own" on public.users;
create policy "users_select_own"
  on public.users
  for select
  using (auth.uid() = user_id);

drop policy if exists "users_insert_own" on public.users;
create policy "users_insert_own"
  on public.users
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "users_update_own" on public.users;
create policy "users_update_own"
  on public.users
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
