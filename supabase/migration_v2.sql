-- Migration v2: profissionais, serviços dinâmicos, financeiro

-- Tabela de profissionais
create table if not exists professionals (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  specialty text,
  commission_rate numeric(5,2) default 40.00,
  active boolean default true,
  created_at timestamptz default now()
);

-- Tabela de serviços dinâmicos (substitui a lista estática)
create table if not exists services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(10,2) not null,
  duration_minutes integer default 60,
  icon_name text default 'Scissors',
  active boolean default true,
  created_at timestamptz default now()
);

-- Adicionar professional_id nos agendamentos
alter table appointments
  add column if not exists professional_id uuid references professionals(id) on delete set null;

-- Serviços padrão
insert into services (name, price, duration_minutes, icon_name) values
  ('Corte', 60, 60, 'Scissors'),
  ('Chapinha', 50, 60, 'Flame'),
  ('Botox Capilar', 180, 120, 'Sparkles'),
  ('Progressiva', 250, 180, 'Wind'),
  ('Luzes', 200, 180, 'Sun'),
  ('Coloração', 120, 120, 'Palette'),
  ('Hidratação', 80, 60, 'Droplets'),
  ('Permanente', 150, 120, 'RefreshCw'),
  ('Manicure', 35, 45, 'Hand'),
  ('Pedicure', 45, 60, 'Footprints'),
  ('Design de Sobrancelhas', 25, 30, 'Eye')
on conflict do nothing;

-- Atualizar nome do salão
insert into settings (key, value) values ('salon_name', 'Studio Bella Pri')
on conflict (key) do update set value = excluded.value;
