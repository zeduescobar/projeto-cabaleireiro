-- ============================================================
-- Row Level Security (RLS) — Studio Bella Pri
-- Execute no SQL Editor do Supabase após criar as tabelas
-- ============================================================

-- Habilitar RLS em todas as tabelas
alter table clients enable row level security;
alter table appointments enable row level security;
alter table professionals enable row level security;
alter table services enable row level security;
alter table blocked_dates enable row level security;
alter table blocked_times enable row level security;
alter table settings enable row level security;

-- ============================================================
-- CLIENTS
-- ============================================================
-- Qualquer um pode criar conta (INSERT via anon)
create policy "clients_insert" on clients
  for insert with check (true);

-- Leitura apenas via service role (API routes server-side)
create policy "clients_select_service" on clients
  for select using (false); -- bloqueia leitura anon direta

-- ============================================================
-- APPOINTMENTS
-- ============================================================
-- Criação via anon (cliente cria agendamento)
create policy "appointments_insert" on appointments
  for insert with check (true);

-- Leitura bloqueada via anon
create policy "appointments_select_service" on appointments
  for select using (false);

-- ============================================================
-- PROFESSIONALS — leitura pública, escrita apenas service role
-- ============================================================
create policy "professionals_select" on professionals
  for select using (active = true);

create policy "professionals_insert" on professionals
  for insert with check (false); -- apenas service role

-- ============================================================
-- SERVICES — leitura pública (lista de serviços)
-- ============================================================
create policy "services_select" on services
  for select using (active = true);

create policy "services_insert" on services
  for insert with check (false); -- apenas service role

-- ============================================================
-- SETTINGS — leitura pública
-- ============================================================
create policy "settings_select" on settings
  for select using (true);

-- ============================================================
-- BLOCKED_DATES — leitura pública (para o calendário do cliente)
-- ============================================================
create policy "blocked_dates_select" on blocked_dates
  for select using (true);

-- ============================================================
-- BLOCKED_TIMES — leitura pública
-- ============================================================
create policy "blocked_times_select" on blocked_times
  for select using (true);

-- NOTA: Todas as operações de escrita sensíveis (admin) usam a
-- service_role key nas API routes do Next.js, que ignora RLS.
-- Isso garante que apenas o servidor com a service role key
-- pode criar/editar/deletar registros sensíveis.
