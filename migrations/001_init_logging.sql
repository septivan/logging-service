-- migration: create log_profile_updates table
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS public.log_profile_updates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid,
  event_type varchar(255) NOT NULL,
  payload jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
