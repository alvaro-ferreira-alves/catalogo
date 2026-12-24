-- Migration: adicionar configuração de horário de entrega

ALTER TABLE public.store_settings
ADD COLUMN IF NOT EXISTS delivery_enabled BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN IF NOT EXISTS delivery_start_time TIME NOT NULL DEFAULT '08:00:00',
ADD COLUMN IF NOT EXISTS delivery_end_time TIME NOT NULL DEFAULT '22:00:00';
