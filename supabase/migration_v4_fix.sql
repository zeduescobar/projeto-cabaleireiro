-- ============================================================
-- Migration v4 — Studio Bella Pri
-- Fix: corrige encoding dos nomes de serviços que podem ter
-- sido inseridos com caracteres corrompidos caso o script
-- migration_v2.sql tenha sido rodado com encoding incorreto.
-- ============================================================

-- Garante nomes corretos com UTF-8
UPDATE services SET name = 'Coloração'  WHERE name ILIKE 'colora%';
UPDATE services SET name = 'Hidratação' WHERE name ILIKE 'hidrata%';

-- Garante nome correto do salão
INSERT INTO settings (key, value) VALUES ('salon_name', 'Studio Bella Pri')
  ON CONFLICT (key) DO UPDATE SET value = 'Studio Bella Pri';

-- Verifica resultado
SELECT name, price FROM services ORDER BY name;
