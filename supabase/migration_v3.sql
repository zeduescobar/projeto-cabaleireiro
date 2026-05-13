-- ============================================================
-- Migration v3 — Studio Bella Pri
-- Adiciona duração do serviço nos agendamentos para bloquear
-- corretamente os horários consecutivos ocupados pelo serviço.
-- ============================================================

-- Adiciona coluna de duração no agendamento
alter table appointments
  add column if not exists service_duration_minutes integer not null default 60;

-- Atualiza nome do salão nas configurações (caso ainda não esteja correto)
insert into settings (key, value) values ('salon_name', 'Studio Bella Pri')
  on conflict (key) do update set value = excluded.value;
