-- Migration: adiciona email e senha aos clientes
-- Rode esta migration se voce ja executou o schema.sql antes

alter table clients add column if not exists email text unique;
alter table clients add column if not exists password_hash text;

-- Se houver clientes antigos sem senha, defina uma senha temporaria (ex: o proprio telefone)
-- Depois torne a coluna obrigatoria:
-- update clients set password_hash = phone where password_hash is null;
-- alter table clients alter column password_hash set not null;
