"use server";

import { db, supabase } from "@/db";
import { roboxRegistrations } from "@/db/schema";
import { eq } from "drizzle-orm";
import crypto from "crypto";
import { headers } from "next/headers";
import { z } from "zod";
import { getRoboxFee } from "@/config/robox-pricing";

export interface CreateRoboxOrderInput {
  teamName: string;
  primaryPhone: string;
  primaryEmail: string;
  member1Name: string;
  member1Roll: string;
  member2Name?: string;
  member2Roll?: string;
  member3Name?: string;
  member3Roll?: string;
  day2Events: string[]; // ['robo_maze'], ['robo_soccer'], or both
}

export interface CreateRoboxOrderResult {
  success: boolean;
  orderId?: string;
  teamCode?: string;
  amountInPaise?: number;
  currency?: string;
  keyId?: string;
  baseFee?: number;
  gatewayFee?: number;
  totalAmount?: number;
  error?: string;
}

export interface VerifyRoboxPaymentInput {
  teamCode: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface VerifyRoboxPaymentResult {
  success: boolean;
  teamCode?: string;
  error?: string;
}

// ---------------------------------------------------------------------------
// 1. Zod Validation Schemas
// ---------------------------------------------------------------------------
const CreateRoboxOrderSchema = z
  .object({
    teamName: z
      .string()
      .trim()
      .min(2, "Team Name must be at least 2 characters.")
      .max(100, "Team Name must not exceed 100 characters."),
    primaryPhone: z.string().trim(),
    primaryEmail: z
      .string()
      .trim()
      .email("Please provide a valid email address.")
      .max(120, "Email must not exceed 120 characters."),
    member1Name: z
      .string()
      .trim()
      .min(1, "Leader / Member 1 Name is mandatory.")
      .max(100, "Member 1 Name is too long."),
    member1Roll: z
      .string()
      .trim()
      .min(1, "Leader / Member 1 Roll Number is mandatory.")
      .max(30, "Member 1 Roll Number is too long."),
    member2Name: z.string().trim().max(100).optional().default(""),
    member2Roll: z.string().trim().max(30).optional().default(""),
    member3Name: z.string().trim().max(100).optional().default(""),
    member3Roll: z.string().trim().max(30).optional().default(""),
    day2Events: z
      .array(z.enum(["robo_maze", "robo_soccer"]))
      .min(1, "Please select at least one Day 2 competition track.")
      .max(2, "Invalid Day 2 selection."),
  })
  .refine(
    (data) => !data.member2Name.trim() || data.member2Roll.trim().length > 0,
    {
      message: "Member 2 Roll Number is required when Member 2 Name is provided.",
      path: ["member2Roll"],
    }
  )
  .refine(
    (data) => !data.member3Name.trim() || data.member3Roll.trim().length > 0,
    {
      message: "Member 3 Roll Number is required when Member 3 Name is provided.",
      path: ["member3Roll"],
    }
  );

// ---------------------------------------------------------------------------
// 2. In-Memory Sliding Window Rate Limiter (Defends against automated bot flood)
// ---------------------------------------------------------------------------
interface RateLimitRecord {
  count: number;
  resetAt: number;
}
const rateLimitMap = new Map<string, RateLimitRecord>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 12; // 12 orders per minute per IP

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const existing = rateLimitMap.get(ip);

  if (!existing || now > existing.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }

  if (existing.count >= MAX_REQUESTS_PER_WINDOW) {
    return false;
  }

  existing.count += 1;
  return true;
}

// Clean up stale rate limit entries every 5 minutes
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [key, value] of rateLimitMap.entries()) {
      if (now > value.resetAt) {
        rateLimitMap.delete(key);
      }
    }
  }, 5 * 60 * 1000).unref?.();
}

/**
 * Normalizes phone numbers to standard 10 digits
 */
function normalizePhone(raw: string): string {
  if (!raw) return "";
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.substring(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.substring(1);
  }
  return digits;
}

/**
 * Generates a cryptographically secure 6-digit Team Code (e.g., RBX-2026-482915)
 * Keyspace: 900,000 combinations (vs 9,000 previously)
 */
function generateTeamCode(): string {
  const rand = crypto.randomInt(100000, 999999);
  return `RBX-2026-${rand}`;
}

/**
 * Creates a Razorpay Order and persists a PENDING registration in database
 */
export async function createRoboxOrder(
  input: CreateRoboxOrderInput
): Promise<CreateRoboxOrderResult> {
  try {
    // 1. Rate Limiting Check
    let clientIp = "127.0.0.1";
    try {
      const headerList = headers();
      clientIp =
        headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        headerList.get("x-real-ip") ||
        "127.0.0.1";
    } catch {
      // In non-request environments fallback cleanly
    }

    if (!checkRateLimit(clientIp)) {
      return {
        success: false,
        error: "Too many registration attempts. Please wait a minute and try again.",
      };
    }

    // 2. Strict Zod Input Validation
    const validationResult = CreateRoboxOrderSchema.safeParse(input);
    if (!validationResult.success) {
      const firstIssue = validationResult.error.issues[0];
      return {
        success: false,
        error: firstIssue?.message || "Invalid registration input.",
      };
    }

    const validData = validationResult.data;
    const cleanPhone = normalizePhone(validData.primaryPhone);
    if (!cleanPhone || cleanPhone.length !== 10) {
      return {
        success: false,
        error: "Please provide a valid 10-digit WhatsApp phone number.",
      };
    }

    const cleanMember1Roll = validData.member1Roll.toUpperCase();

    // 3. Double-Booking Prevention: Ensure leader isn't already in a PAID pass
    const { data: existingPaid, error: checkError } = await supabase
      .from("robox_registrations")
      .select("team_code")
      .eq("member_1_roll", cleanMember1Roll)
      .eq("payment_status", "PAID")
      .limit(1);

    if (checkError) {
      console.warn("[ROBOX] Error checking duplicate registration:", checkError);
    } else if (existingPaid && existingPaid.length > 0) {
      return {
        success: false,
        error: `Leader roll number ${cleanMember1Roll} is already registered with confirmed Team ID ${existingPaid[0].team_code}. Double registration is not allowed.`,
      };
    }

    // 4. Centralized Pricing Calculation
    const { baseFee, gatewayFee, totalAmount, amountInPaise } = getRoboxFee(
      validData.day2Events.length
    );

    // 5. Generate Collision-Resistant Team Code
    let teamCode = generateTeamCode();
    for (let i = 0; i < 5; i++) {
      const { data } = await supabase
        .from("robox_registrations")
        .select("team_code")
        .eq("team_code", teamCode)
        .limit(1);
      if (!data || data.length === 0) {
        break;
      }
      teamCode = generateTeamCode();
    }

    // 6. Razorpay Credentials Verification & Sanitization
    let razorpayKeyId = (
      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
      process.env.RAZORPAY_KEY_ID ||
      ""
    ).trim();
    let razorpaySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();

    if (
      (razorpayKeyId.startsWith('"') && razorpayKeyId.endsWith('"')) ||
      (razorpayKeyId.startsWith("'") && razorpayKeyId.endsWith("'"))
    ) {
      razorpayKeyId = razorpayKeyId.slice(1, -1).trim();
    }
    if (
      (razorpaySecret.startsWith('"') && razorpaySecret.endsWith('"')) ||
      (razorpaySecret.startsWith("'") && razorpaySecret.endsWith("'"))
    ) {
      razorpaySecret = razorpaySecret.slice(1, -1).trim();
    }

    if (
      !razorpayKeyId ||
      !razorpaySecret ||
      razorpayKeyId.startsWith("rzp_test_placeholder")
    ) {
      return {
        success: false,
        error:
          "Razorpay payment keys are not configured in the server environment. Please ensure keys are added to environment variables.",
      };
    }

    // 7. Atomic Order Creation Workflow:
    // First, insert PENDING record into DB so an authoritative record exists
    const insertPayload = {
      team_code: teamCode,
      team_name: validData.teamName,
      primary_phone: cleanPhone,
      primary_email: validData.primaryEmail.toLowerCase(),
      member_1_name: validData.member1Name,
      member_1_roll: cleanMember1Roll,
      member_2_name: validData.member2Name || null,
      member_2_roll: validData.member2Roll?.toUpperCase() || null,
      member_3_name: validData.member3Name || null,
      member_3_roll: validData.member3Roll?.toUpperCase() || null,
      day1_event: "robo_rush",
      day2_events: validData.day2Events,
      base_fee: baseFee,
      gateway_fee: gatewayFee,
      total_amount: totalAmount,
      payment_status: "PENDING",
      razorpay_order_id: null,
    };

    const { error: dbError } = await supabase
      .from("robox_registrations")
      .insert(insertPayload);

    if (dbError) {
      console.error("[ROBOX] Database insertion error", dbError);
      return {
        success: false,
        error: "Failed to initialize team registration record. Please retry.",
      };
    }

    // Second, call Razorpay API to create official order
    let orderId = "";
    try {
      const authHeader = Buffer.from(
        `${razorpayKeyId}:${razorpaySecret}`
      ).toString("base64");
      const res = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${authHeader}`,
        },
        body: JSON.stringify({
          amount: amountInPaise,
          currency: "INR",
          receipt: teamCode,
          notes: {
            team_name: validData.teamName,
            primary_phone: cleanPhone,
          },
        }),
      });

      if (res.ok) {
        const rzOrder = await res.json();
        orderId = rzOrder.id;
      } else {
        const errData = await res.json().catch(() => ({}));
        console.error("[ROBOX] Razorpay order call failed:", errData);
        // Rollback / clean up pending record
        await supabase
          .from("robox_registrations")
          .delete()
          .eq("team_code", teamCode);
        return {
          success: false,
          error:
            errData.error?.description ||
            "Razorpay order creation failed. Please check payment gateway status.",
        };
      }
    } catch (err: any) {
      console.error("[ROBOX] Razorpay connection error:", err);
      // Clean up on network failure
      await supabase
        .from("robox_registrations")
        .delete()
        .eq("team_code", teamCode);
      return {
        success: false,
        error:
          "Unable to connect to payment gateway. Please check network connectivity.",
      };
    }

    // Third, update the row with the authoritative Razorpay order ID
    const { error: updateOrderError } = await supabase
      .from("robox_registrations")
      .update({ razorpay_order_id: orderId })
      .eq("team_code", teamCode);

    if (updateOrderError) {
      console.error("[ROBOX] Failed to link razorpay_order_id", updateOrderError);
    }

    return {
      success: true,
      orderId,
      teamCode,
      amountInPaise,
      currency: "INR",
      keyId: razorpayKeyId,
      baseFee,
      gatewayFee,
      totalAmount,
    };
  } catch (error: any) {
    console.error("[ROBOX] createRoboxOrder unexpected error", error);
    return {
      success: false,
      error: error.message || "An unexpected error occurred.",
    };
  }
}

/**
 * Verifies Razorpay payment signature and marks registration as PAID.
 * Enforces:
 * - Constant-time HMAC SHA256 comparison (crypto.timingSafeEqual)
 * - Required Key Secret (no silent bypasses)
 * - Authoritative DB order ID matching (no client spoofing)
 * - Strict state transition (PENDING -> PAID only)
 */
export async function verifyRoboxPayment(
  input: VerifyRoboxPaymentInput
): Promise<VerifyRoboxPaymentResult> {
  try {
    const { teamCode, razorpayOrderId, razorpayPaymentId, razorpaySignature } =
      input;
    if (!teamCode || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return {
        success: false,
        error: "Incomplete payment verification payload.",
      };
    }

    // 1. Fetch authoritative order record from database
    const { data: reg, error: fetchError } = await supabase
      .from("robox_registrations")
      .select("razorpay_order_id, payment_status")
      .eq("team_code", teamCode)
      .single();

    if (fetchError || !reg) {
      return {
        success: false,
        error: "Registration record not found for verification.",
      };
    }

    // Idempotent: already marked as paid
    if (reg.payment_status === "PAID") {
      return { success: true, teamCode };
    }

    // Require database-stored order ID to match
    const authoritativeOrderId = reg.razorpay_order_id;
    if (!authoritativeOrderId) {
      return {
        success: false,
        error: "No authorized payment order linked to this registration.",
      };
    }

    if (authoritativeOrderId !== razorpayOrderId) {
      return {
        success: false,
        error: "Order ID mismatch detected. Verification rejected.",
      };
    }

    // 2. Secret Verification (Never allow empty secret in production)
    let razorpaySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
    if (
      (razorpaySecret.startsWith('"') && razorpaySecret.endsWith('"')) ||
      (razorpaySecret.startsWith("'") && razorpaySecret.endsWith("'"))
    ) {
      razorpaySecret = razorpaySecret.slice(1, -1).trim();
    }

    if (!razorpaySecret) {
      console.error("[ROBOX] RAZORPAY_KEY_SECRET missing in server environment");
      return {
        success: false,
        error:
          "Payment gateway secret is not configured on the server. Please contact support.",
      };
    }

    // 3. Cryptographic Constant-Time HMAC SHA256 Verification
    const generatedSignature = crypto
      .createHmac("sha256", razorpaySecret)
      .update(`${authoritativeOrderId}|${razorpayPaymentId}`)
      .digest("hex");

    const expectedBuffer = Buffer.from(generatedSignature, "utf8");
    const receivedBuffer = Buffer.from(razorpaySignature, "utf8");

    const signaturesMatch =
      expectedBuffer.length === receivedBuffer.length &&
      crypto.timingSafeEqual(expectedBuffer, receivedBuffer);

    if (!signaturesMatch) {
      console.warn(
        `[ROBOX] Signature mismatch for team ${teamCode}, order ${authoritativeOrderId}`
      );
      return {
        success: false,
        error: "Invalid payment signature verification failed.",
      };
    }

    // 4. Update database status with strict state guard (only PENDING -> PAID)
    const { error: updateError } = await supabase
      .from("robox_registrations")
      .update({
        payment_status: "PAID",
        razorpay_payment_id: razorpayPaymentId,
        razorpay_signature: razorpaySignature,
        updated_at: new Date().toISOString(),
      })
      .eq("team_code", teamCode)
      .eq("payment_status", "PENDING");

    if (updateError) {
      console.error("[ROBOX] Payment status update failed", updateError);
      return {
        success: false,
        error:
          "Payment was verified but updating registry failed. Please contact club support.",
      };
    }

    return {
      success: true,
      teamCode,
    };
  } catch (error: any) {
    console.error("[ROBOX] verifyRoboxPayment unexpected error", error);
    return {
      success: false,
      error: error.message || "Payment verification failed.",
    };
  }
}

/**
 * Records payment failure state in database when transaction fails or is declined.
 * Guarded: Only transitions from PENDING -> FAILED. Cannot overwrite PAID passes.
 */
export async function recordRoboxPaymentFailure(
  teamCode: string,
  reason?: string
) {
  try {
    if (!teamCode) return { success: false };
    const { error } = await supabase
      .from("robox_registrations")
      .update({
        payment_status: "FAILED",
        updated_at: new Date().toISOString(),
      })
      .eq("team_code", teamCode)
      .eq("payment_status", "PENDING"); // STRICT GUARD: Never overwrite a PAID registration

    if (error) {
      console.warn("[ROBOX] Could not mark failure status:", error.message);
      return { success: false };
    }
    return { success: true };
  } catch (err: any) {
    console.error("[ROBOX] Error recording failure:", err);
    return { success: false };
  }
}

/**
 * Fetches confirmed registration details by Team Code.
 * FAILSAFE: Only returns records that have payment_status === 'PAID'.
 */
export async function getRoboxRegistrationByCode(teamCode: string) {
  try {
    const { data, error } = await supabase
      .from("robox_registrations")
      .select("*")
      .eq("team_code", teamCode)
      .eq("payment_status", "PAID")
      .single();

    if (error || !data) return null;
    return data;
  } catch {
    return null;
  }
}

