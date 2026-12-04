-- =============================================================================
-- ROBOX 2026: Direct UPI Screenshot Verification + 3-Level Mode Switch Migration
-- Safe to run multiple times (idempotent).
-- =============================================================================

-- 1. Extend robox_registrations table for manual UPI screenshot verification
ALTER TABLE IF EXISTS public.robox_registrations
  ADD COLUMN IF NOT EXISTS payment_method VARCHAR(30) NOT NULL DEFAULT 'UPI_MANUAL',
  ADD COLUMN IF NOT EXISTS upi_transaction_id VARCHAR(100),
  ADD COLUMN IF NOT EXISTS payment_screenshot_url TEXT,
  ADD COLUMN IF NOT EXISTS payment_screenshot_path TEXT,
  ADD COLUMN IF NOT EXISTS rejection_reason TEXT,
  ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ;

-- Expand payment_status length safely in case older column was VARCHAR(20)
ALTER TABLE IF EXISTS public.robox_registrations
  ALTER COLUMN payment_status TYPE VARCHAR(30);

CREATE INDEX IF NOT EXISTS idx_robox_reg_upi_txn_id
  ON public.robox_registrations(upi_transaction_id);

-- 2. Ensure system_settings table exists for 3-level ROBOX mode toggle
CREATE TABLE IF NOT EXISTS public.system_settings (
  key VARCHAR(100) PRIMARY KEY,
  value TEXT NOT NULL,
  description TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by UUID
);

ALTER TABLE IF EXISTS public.system_settings DISABLE ROW LEVEL SECURITY;
GRANT ALL ON TABLE public.system_settings TO postgres, service_role, anon, authenticated;

-- 3. Seed default ROBOX settings (Default: UPI Screenshot Method active)
INSERT INTO public.system_settings (key, value, description)
VALUES
  ('robox_registration_mode', 'UPI_MANUAL', 'ROBOX 2026 Registration 3-level toggle: OFF | UPI_MANUAL | RAZORPAY'),
  ('robox_closed_submode', 'OPENING_SOON', 'ROBOX 2026 message when mode is OFF: OPENING_SOON | CLOSED')
ON CONFLICT (key) DO NOTHING;

-- 4. Ensure event-images Supabase Storage bucket exists and allows public screenshot reads
INSERT INTO storage.buckets (id, name, public)
VALUES ('event-images', 'event-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;
