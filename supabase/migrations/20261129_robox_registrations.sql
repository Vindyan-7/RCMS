-- ROBOX 2026 Registrations Table Migration
CREATE TABLE IF NOT EXISTS public.robox_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_code VARCHAR(32) UNIQUE NOT NULL,
    team_name VARCHAR(100) NOT NULL,
    primary_phone VARCHAR(20) NOT NULL,
    primary_email VARCHAR(120) NOT NULL,
    member_1_name VARCHAR(100) NOT NULL,
    member_1_roll VARCHAR(30) NOT NULL,
    member_2_name VARCHAR(100),
    member_2_roll VARCHAR(30),
    member_3_name VARCHAR(100),
    member_3_roll VARCHAR(30),
    day1_event VARCHAR(50) NOT NULL DEFAULT 'robo_rush',
    day2_events JSONB NOT NULL,
    base_fee INTEGER NOT NULL,
    gateway_fee INTEGER NOT NULL,
    total_amount INTEGER NOT NULL,
    payment_status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    razorpay_order_id VARCHAR(100),
    razorpay_payment_id VARCHAR(100),
    razorpay_signature TEXT,
    cashback_claimed BOOLEAN NOT NULL DEFAULT FALSE,
    cashback_claimed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID,
    updated_by UUID,
    deleted_at TIMESTAMPTZ,
    version INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_robox_reg_team_code ON public.robox_registrations(team_code);
CREATE INDEX IF NOT EXISTS idx_robox_reg_payment_status ON public.robox_registrations(payment_status);
CREATE INDEX IF NOT EXISTS idx_robox_reg_primary_phone ON public.robox_registrations(primary_phone);

ALTER TABLE IF EXISTS public.robox_registrations DISABLE ROW LEVEL SECURITY;
GRANT ALL ON TABLE public.robox_registrations TO postgres, service_role, anon, authenticated;

