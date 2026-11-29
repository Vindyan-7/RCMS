# RCMS PROJECT CONTINUATION & KNOWLEDGE TRANSFER BRIEF
**Date:** 2026-11-29  
**Repository Path:** `C:\Projects\robotics club\RCMS`  
**Current Branch:** `main`

---

## 1. Executive Context & System Architecture
- **Framework:** Next.js 14 App Router, TypeScript, Tailwind CSS, Lucide icons.
- **Database:** Supabase Postgres, Drizzle ORM (`src/db/`).
- **Official Club Challenge (Preserved):** "3D Modeling & 3D Printing Challenge" (Production-ready, Points Ledger integrated).
- **Recent Major Releases:**
  1. Points Ledger integration for Club Events (Idempotent 100 pts submission, 40 pts voting).
  2. Mobile-first responsive optimization across all public pages (320px to 4K).
  3. Dynamic points rendering matching event configuration.

---

## 2. ROBOX 2026 Feature Implementation (Current Sprint)
### A. Public Routes & Navigation
1. **Overview Page:** `src/app/robox/page.tsx` (`http://localhost:3000/robox`)
   - Dates: 9–10 December 2026, Open Auditorium, SVCE Campus.
   - Competitions: Day 1 (Robo Rush - Mandatory), Day 2 (Robo Maze & Robo Soccer).
   - Rules: 1-3 members/team, cross-branch/year, beginner friendly, manual control.
   - Pricing: ₹300 (2 events), ₹400 (all 3 events).
   - ₹50 physical cashback notice for official club members.
   - CTA button: Redirects to `/robox/registration`.
2. **Registration Page:** `src/app/robox/registration/page.tsx` (`http://localhost:3000/robox/registration`)
   - Interactive wizard: `src/components/robox/robox-registration-client.tsx`
   - Step 1: Team & member roster (Name, WhatsApp, Email, Leader + 2 optional members).
   - Step 2: Day 1 locked + Day 2 arena selection + Upsell modal ("Add 2nd arena for ₹100 extra!").
   - Step 3: Fee review with 2.36% gateway fee pass-through (₹308 or ₹410).
   - Step 4: Official competitor pass (`RBX-2026-XXXX`), High-DPI Canvas PNG Ticket Download, and WhatsApp sharing.
3. **Public Navigation:**
   - Desktop and Mobile Hamburger Drawer updated in `src/components/public/public-header.tsx` with a `New` badge.
   - Public Footer updated in `src/components/public/public-footer.tsx`.

### B. Admin Dashboard
- **Route:** `src/app/dashboard/robox/page.tsx` (`http://localhost:3000/dashboard/robox`)
- **Component:** `src/components/robox/robox-admin-client.tsx`
- **Actions:** `src/actions/robox/robox-admin.actions.ts`
- **Features:** Real-time KPI stats, search by code/name/phone, CSV export, desk cashback check-in toggle (₹50 rebate), and 1-click WhatsApp chat.

### C. Backend & Database Migration
- **Schema File:** `src/db/schema/robox_registrations.ts` (exported in `src/db/schema/index.ts`).
- **Server Actions:** `src/actions/robox-actions.ts` (Order creation with Razorpay/Mock fallback, payment verification, pass lookups).
- **Migration SQL:** `supabase/migrations/20261129_robox_registrations.sql`
  ```sql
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
  ```

---

## 3. Pending/Next Tasks
1. Execute above SQL in Supabase SQL Editor if not yet run.
2. Test end-to-end registration at `http://localhost:3000/robox/registration`.
3. Provide live Razorpay keys when ready for production payments.
