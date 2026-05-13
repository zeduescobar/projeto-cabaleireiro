-- Clientes
create table clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null unique,
  email text unique,
  password_hash text not null,
  created_at timestamptz default now()
);

-- Agendamentos
create table appointments (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete cascade,
  service text not null,
  payment_method text not null,
  date date not null,
  time text not null,
  status text default 'confirmed',
  created_at timestamptz default now()
);

-- Datas bloqueadas manualmente pelo admin (além de dom e seg que são automáticos)
create table blocked_dates (
  id uuid primary key default gen_random_uuid(),
  date date not null unique,
  reason text
);

-- Horários bloqueados por dia da semana (ex: horário de almoço)
-- day_of_week: 0=domingo, 1=segunda, ..., 6=sábado
create table blocked_times (
  id uuid primary key default gen_random_uuid(),
  day_of_week integer,
  start_time text not null,
  end_time text not null,
  label text
);

-- Configurações gerais do salão
create table settings (
  key text primary key,
  value text not null
);

insert into settings (key, value) values
  ('open_time', '09:00'),
  ('close_time', '19:00'),
  ('slot_duration_minutes', '60'),
  ('salon_name', 'Salão da Beleza');
