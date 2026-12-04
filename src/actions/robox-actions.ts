"use server";

import { db, supabase } from "@/db";
import { roboxRegistrations } from "@/db/schema";
import { eq } from "drizzle-orm";
import crypto from "crypto";
import { headers } from "next/headers";
import { revalidatePath, unstable_noStore as noStore } from "next/cache";
import { z } from "zod";
import { getRoboxFee } from "@/config/robox-pricing";
import {
  ROBOX_SCHEDULE,
  ROBOX_SETTING_KEYS,
  RoboxEffectiveState,
  RoboxOffSubmode,
  RoboxRegistrationMode,
  getEffectiveRoboxState,
  parseRoboxMode,
  parseRoboxOffSubmode,
} from "@/config/robox-settings";

export interface RoboxPortalSettings {
  mode: RoboxRegistrationMode;
  offSubmode: RoboxOffSubmode;
  effectiveState: RoboxEffectiveState;
}

export interface RoboxPublicTeamLookup {
  teamCode: string;
  teamName: string;
  day1Event: string;
  day2Events: string[];
  member1Name: string;
  member1Roll: string;
  member2Name: string | null;
  member2Roll: string | null;
  member3Name: string | null;
  member3Roll: string | null;
  baseFee: number;
  gatewayFee: number;
  totalAmount: number;
  paymentStatus: string;
  paymentMethod: string;
  upiTransactionId: string | null;
  rejectionReason: string | null;
  cashbackClaimed: boolean;
  createdAt: string;
  verifiedAt: string | null;
}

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
 * Generates a cryptographically secure 4-digit Team Code (e.g., RBX-26-4829)
 * Keyspace: 9,000 combinations
 */
function generateTeamCode(): string {
  const rand = crypto.randomInt(1000, 9999);
  return `RBX-26-${rand}`;
}

function getClientIp(): string {
  try {
    const headerList = headers();
    return (
      headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      headerList.get("x-real-ip") ||
      "127.0.0.1"
    );
  } catch {
    return "127.0.0.1";
  }
}

/**
 * Fetches live ROBOX registration mode from system_settings + enforces IST event dates.
 */
export async function getRoboxPortalSettingsAction(): Promise<RoboxPortalSettings> {
  noStore();
  let mode: RoboxRegistrationMode = "UPI_MANUAL";
  let offSubmode: RoboxOffSubmode = "OPENING_SOON";

  try {
    const { data, error } = await supabase
      .from("system_settings")
      .select("key, value")
      .in("key", [ROBOX_SETTING_KEYS.REGISTRATION_MODE, ROBOX_SETTING_KEYS.OFF_SUBMODE]);

    if (!error && Array.isArray(data)) {
      for (const row of data) {
        if (row.key === ROBOX_SETTING_KEYS.REGISTRATION_MODE) {
          mode = parseRoboxMode(row.value);
        } else if (row.key === ROBOX_SETTING_KEYS.OFF_SUBMODE) {
          offSubmode = parseRoboxOffSubmode(row.value);
        }
      }
    }
  } catch (err) {
    console.warn("[ROBOX] Could not read portal settings, defaulting to UPI_MANUAL:", err);
  }

  return {
    mode,
    offSubmode,
    effectiveState: getEffectiveRoboxState(mode, offSubmode),
  };
}

/**
 * Generates a collision-resistant team code against robox_registrations
 */
async function generateUniqueTeamCode(): Promise<string> {
  let teamCode = generateTeamCode();
  for (let i = 0; i < 15; i++) {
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
  return teamCode;
}

const ALLOWED_SCREENSHOT_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SCREENSHOT_BYTES = 5 * 1024 * 1024; // 5MB
const STORAGE_BUCKET = "event-images";

async function uploadRoboxPaymentScreenshot(
  teamCode: string,
  file: File
): Promise<{ success: boolean; url?: string; path?: string; error?: string }> {
  if (!file || file.size === 0) {
    return { success: false, error: "Please attach your UPI payment screenshot." };
  }
  if (!ALLOWED_SCREENSHOT_TYPES.includes(file.type)) {
    return {
      success: false,
      error: "Invalid screenshot format. Please upload a JPG, PNG, or WEBP image.",
    };
  }
  if (file.size > MAX_SCREENSHOT_BYTES) {
    return {
      success: false,
      error: "Screenshot exceeds the 5MB limit. Please upload a smaller image.",
    };
  }

  const ext = file.type.split("/")[1] || "png";
  const cleanExt = ext === "jpeg" ? "jpg" : ext;
  const uniqueSuffix = `${Date.now()}_${crypto.randomInt(1000, 9999)}`;
  const storagePath = `robox/payments/${teamCode}/${uniqueSuffix}.${cleanExt}`;

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  let uploadAttempt = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(storagePath, buffer, {
      contentType: file.type,
      upsert: true,
    });

  // Failsafe: auto-create bucket if it does not exist yet
  if (
    uploadAttempt.error &&
    uploadAttempt.error.message?.toLowerCase().includes("not found")
  ) {
    await supabase.storage.createBucket(STORAGE_BUCKET, { public: true }).catch(() => null);
    uploadAttempt = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: true,
      });
  }

  if (uploadAttempt.error) {
    console.error("[ROBOX] Screenshot upload failed:", uploadAttempt.error);
    return {
      success: false,
      error: "Failed to upload payment screenshot. Please try again.",
    };
  }

  const { data: urlData } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(storagePath);

  return {
    success: true,
    url: urlData.publicUrl,
    path: storagePath,
  };
}

/**
 * Creates a Razorpay Order and persists a PENDING registration in database
 */
export async function createRoboxOrder(
  input: CreateRoboxOrderInput
): Promise<CreateRoboxOrderResult> {
  try {
    // 0. Ensure Razorpay mode is currently active & event is not completed
    const portalSettings = await getRoboxPortalSettingsAction();
    if (portalSettings.effectiveState !== "RAZORPAY") {
      return {
        success: false,
        error:
          portalSettings.effectiveState === "COMPLETED"
            ? "ROBOX 2026 event has been completed. Registrations are closed."
            : "Online Razorpay checkout is currently disabled. Please refresh the page.",
      };
    }

    // 1. Rate Limiting Check
    const clientIp = getClientIp();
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

    // 3. Double-Booking Prevention: Ensure leader isn't already in a PAID or PENDING_VERIFICATION pass
    const { data: existingActive, error: checkError } = await supabase
      .from("robox_registrations")
      .select("team_code, payment_status")
      .eq("member_1_roll", cleanMember1Roll)
      .in("payment_status", ["PAID", "PENDING_VERIFICATION"])
      .limit(1);

    if (checkError) {
      console.warn("[ROBOX] Error checking duplicate registration:", checkError);
    } else if (existingActive && existingActive.length > 0) {
      return {
        success: false,
        error: `Leader roll number ${cleanMember1Roll} is already registered under Team ID ${existingActive[0].team_code} (${existingActive[0].payment_status}). Use Search Team Confirmation to view status.`,
      };
    }

    // 4. Centralized Pricing Calculation (Razorpay gateway processing fee included)
    const { baseFee, gatewayFee, totalAmount, amountInPaise } = getRoboxFee(
      validData.day2Events.length,
      "RAZORPAY"
    );

    // 5. Generate Collision-Resistant Team Code
    const teamCode = await generateUniqueTeamCode();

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
      payment_method: "RAZORPAY",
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

// ---------------------------------------------------------------------------
// Direct UPI Screenshot Registration Flow (₹0 Gateway Fee)
// ---------------------------------------------------------------------------

const UpiTransactionSchema = z
  .string()
  .trim()
  .regex(/^\d{12}$/, "Check UTR — UPI Transaction / UTR Reference ID must be exact 12 digits.");

export interface SubmitRoboxUpiResult {
  success: boolean;
  teamCode?: string;
  totalAmount?: number;
  baseFee?: number;
  upiTransactionId?: string;
  error?: string;
}

/**
 * Submits a ROBOX 2026 team registration via direct UPI QR transfer + screenshot + UTR proof.
 * Generates RBX-26-XXXXXX team code immediately with status PENDING_VERIFICATION until admin reviews.
 */
export async function submitRoboxUpiRegistrationAction(
  formData: FormData
): Promise<SubmitRoboxUpiResult> {
  try {
    // 0. Check mode & IST date cutoff
    const portalSettings = await getRoboxPortalSettingsAction();
    if (portalSettings.effectiveState !== "UPI_MANUAL") {
      return {
        success: false,
        error:
          portalSettings.effectiveState === "COMPLETED"
            ? "ROBOX 2026 event has been completed. Registrations are closed."
            : "UPI screenshot registration is currently inactive. Please refresh the page.",
      };
    }

    // 1. Rate Limit Check
    const clientIp = getClientIp();
    if (!checkRateLimit(clientIp)) {
      return {
        success: false,
        error: "Too many submission attempts. Please wait a minute and try again.",
      };
    }

    // 2. Parse FormData
    let parsedDay2: string[] = [];
    try {
      const rawDay2 = String(formData.get("day2Events") || "[]");
      const json = JSON.parse(rawDay2);
      if (Array.isArray(json)) parsedDay2 = json;
    } catch {
      parsedDay2 = [];
    }

    const rawInput = {
      teamName: String(formData.get("teamName") || ""),
      primaryPhone: String(formData.get("primaryPhone") || ""),
      primaryEmail: String(formData.get("primaryEmail") || ""),
      member1Name: String(formData.get("member1Name") || ""),
      member1Roll: String(formData.get("member1Roll") || ""),
      member2Name: String(formData.get("member2Name") || ""),
      member2Roll: String(formData.get("member2Roll") || ""),
      member3Name: String(formData.get("member3Name") || ""),
      member3Roll: String(formData.get("member3Roll") || ""),
      day2Events: parsedDay2,
    };

    const validationResult = CreateRoboxOrderSchema.safeParse(rawInput);
    if (!validationResult.success) {
      return {
        success: false,
        error: validationResult.error.issues[0]?.message || "Invalid registration details.",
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

    const utrParsed = UpiTransactionSchema.safeParse(String(formData.get("upiTransactionId") || ""));
    if (!utrParsed.success) {
      return {
        success: false,
        error: utrParsed.error.issues[0]?.message || "Invalid UPI Transaction / UTR ID.",
      };
    }
    const cleanUtr = utrParsed.data.toUpperCase();

    const screenshotFile = formData.get("screenshot") as File | null;
    if (!screenshotFile || !(screenshotFile instanceof File)) {
      return {
        success: false,
        error: "Please upload your UPI payment screenshot.",
      };
    }

    const cleanMember1Roll = validData.member1Roll.toUpperCase();

    // 3. Double-Registration Guard (PAID or PENDING_VERIFICATION)
    const { data: existingActive } = await supabase
      .from("robox_registrations")
      .select("team_code, payment_status")
      .eq("member_1_roll", cleanMember1Roll)
      .in("payment_status", ["PAID", "PENDING_VERIFICATION"])
      .limit(1);

    if (existingActive && existingActive.length > 0) {
      return {
        success: false,
        error: `Leader roll number ${cleanMember1Roll} is already submitted under Team Code ${existingActive[0].team_code} (${existingActive[0].payment_status.replace("_", " ")}). Use Search Team Confirmation to check your status.`,
      };
    }

    // 4. Duplicate UTR Prevention
    const { data: existingUtr } = await supabase
      .from("robox_registrations")
      .select("team_code, payment_status")
      .ilike("upi_transaction_id", cleanUtr)
      .in("payment_status", ["PAID", "PENDING_VERIFICATION"])
      .limit(1);

    if (existingUtr && existingUtr.length > 0) {
      return {
        success: false,
        error: `UPI Transaction / UTR ID "${cleanUtr}" has already been submitted for Team ${existingUtr[0].team_code}. Please enter your unique transaction reference.`,
      };
    }

    // 5. Compute Fee (₹0 gateway fee in UPI Manual mode -> ₹300 / ₹400)
    const { baseFee, gatewayFee, totalAmount } = getRoboxFee(
      validData.day2Events.length,
      "UPI_MANUAL"
    );

    // 6. Generate Team Code RBX-26-XXXXXX & Upload Screenshot
    const teamCode = await generateUniqueTeamCode();
    const uploadRes = await uploadRoboxPaymentScreenshot(teamCode, screenshotFile);
    if (!uploadRes.success || !uploadRes.url) {
      return {
        success: false,
        error: uploadRes.error || "Screenshot upload failed.",
      };
    }

    // 7. Insert Pending Verification Record
    const { error: insertError } = await supabase.from("robox_registrations").insert({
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
      payment_status: "PENDING_VERIFICATION",
      payment_method: "UPI_MANUAL",
      upi_transaction_id: cleanUtr,
      payment_screenshot_url: uploadRes.url,
      payment_screenshot_path: uploadRes.path || null,
    });

    if (insertError) {
      console.error("[ROBOX] UPI insert failed:", insertError);
      if (uploadRes.path) {
        await supabase.storage.from(STORAGE_BUCKET).remove([uploadRes.path]).catch(() => null);
      }
      return {
        success: false,
        error: "Could not save your registration. Please ensure database migration is applied and retry.",
      };
    }

    revalidatePath("/dashboard/robox");
    return {
      success: true,
      teamCode,
      baseFee,
      totalAmount,
      upiTransactionId: cleanUtr,
    };
  } catch (err: any) {
    console.error("[ROBOX] submitRoboxUpiRegistrationAction error:", err);
    return {
      success: false,
      error: err.message || "Unexpected error during submission.",
    };
  }
}

/**
 * Allows a REJECTED team to re-upload a corrected payment screenshot + UTR after verifying their registered phone number.
 */
export async function resubmitRoboxUpiProofAction(
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  try {
    if (Date.now() >= ROBOX_SCHEDULE.EVENT_COMPLETED_AFTER_MS) {
      return { success: false, error: "ROBOX 2026 has already been completed." };
    }

    const clientIp = getClientIp();
    if (!checkRateLimit(clientIp)) {
      return { success: false, error: "Too many attempts. Please wait a minute and retry." };
    }

    const teamCode = String(formData.get("teamCode") || "").trim().toUpperCase();
    const cleanPhone = normalizePhone(String(formData.get("primaryPhone") || ""));
    const utrParsed = UpiTransactionSchema.safeParse(String(formData.get("upiTransactionId") || ""));
    const screenshotFile = formData.get("screenshot") as File | null;

    if (!teamCode) {
      return { success: false, error: "Team Code is required." };
    }
    if (!cleanPhone || cleanPhone.length !== 10) {
      return { success: false, error: "Enter the 10-digit WhatsApp number used during registration." };
    }
    if (!utrParsed.success) {
      return {
        success: false,
        error: utrParsed.error.issues[0]?.message || "Invalid UPI Transaction / UTR ID.",
      };
    }
    if (!screenshotFile || !(screenshotFile instanceof File)) {
      return { success: false, error: "Please upload your new payment screenshot." };
    }

    const cleanUtr = utrParsed.data.toUpperCase();

    const { data: existing, error: fetchErr } = await supabase
      .from("robox_registrations")
      .select("team_code, primary_phone, payment_status, payment_screenshot_path")
      .eq("team_code", teamCode)
      .single();

    if (fetchErr || !existing) {
      return { success: false, error: "Team record not found." };
    }

    if (existing.payment_status !== "REJECTED") {
      return {
        success: false,
        error: "Only rejected submissions can upload replacement payment proof.",
      };
    }

    if (normalizePhone(existing.primary_phone) !== cleanPhone) {
      return {
        success: false,
        error: "Phone number does not match this team's registered contact number.",
      };
    }

    // Check UTR uniqueness against other active registrations
    const { data: dupUtr } = await supabase
      .from("robox_registrations")
      .select("team_code")
      .neq("team_code", teamCode)
      .ilike("upi_transaction_id", cleanUtr)
      .in("payment_status", ["PAID", "PENDING_VERIFICATION"])
      .limit(1);

    if (dupUtr && dupUtr.length > 0) {
      return {
        success: false,
        error: `UTR "${cleanUtr}" is already linked to another registration.`,
      };
    }

    const uploadRes = await uploadRoboxPaymentScreenshot(teamCode, screenshotFile);
    if (!uploadRes.success || !uploadRes.url) {
      return { success: false, error: uploadRes.error || "Screenshot upload failed." };
    }

    const { error: updateErr } = await supabase
      .from("robox_registrations")
      .update({
        payment_status: "PENDING_VERIFICATION",
        payment_method: "UPI_MANUAL",
        upi_transaction_id: cleanUtr,
        payment_screenshot_url: uploadRes.url,
        payment_screenshot_path: uploadRes.path || null,
        rejection_reason: null,
        updated_at: new Date().toISOString(),
      })
      .eq("team_code", teamCode)
      .eq("payment_status", "REJECTED");

    if (updateErr) {
      if (uploadRes.path) {
        await supabase.storage.from(STORAGE_BUCKET).remove([uploadRes.path]).catch(() => null);
      }
      return { success: false, error: "Failed to update payment proof. Please retry." };
    }

    if (existing.payment_screenshot_path && existing.payment_screenshot_path !== uploadRes.path) {
      await supabase.storage
        .from(STORAGE_BUCKET)
        .remove([existing.payment_screenshot_path])
        .catch(() => null);
    }

    revalidatePath("/dashboard/robox");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Unexpected error during re-submission." };
  }
}

/**
 * Public Team Confirmation Lookup by Team Code (e.g. RBX-26-123456).
 * Returns sanitized confirmation & roster info; Official Pass PNG unlocks ONLY when status === 'PAID'.
 */
export async function lookupRoboxRegistrationAction(teamCodeInput: string): Promise<{
  success: boolean;
  registration?: RoboxPublicTeamLookup;
  error?: string;
}> {
  try {
    noStore();
    const cleanCode = (teamCodeInput || "").trim().toUpperCase();
    if (!cleanCode || !/^RBX-(26|2026)-\d{4,8}$/.test(cleanCode)) {
      return {
        success: false,
        error: "Please enter a valid Team Code in format RBX-26-XXXX.",
      };
    }

    const { data, error } = await supabase
      .from("robox_registrations")
      .select(
        "team_code, team_name, day1_event, day2_events, member_1_name, member_1_roll, member_2_name, member_2_roll, member_3_name, member_3_roll, base_fee, gateway_fee, total_amount, payment_status, payment_method, upi_transaction_id, rejection_reason, cashback_claimed, created_at, verified_at"
      )
      .eq("team_code", cleanCode)
      .single();

    if (error || !data) {
      return {
        success: false,
        error: `No registration found for Team Code "${cleanCode}". Double-check the code and try again.`,
      };
    }

    return {
      success: true,
      registration: {
        teamCode: data.team_code,
        teamName: data.team_name,
        day1Event: data.day1_event,
        day2Events: Array.isArray(data.day2_events) ? data.day2_events : [],
        member1Name: data.member_1_name,
        member1Roll: data.member_1_roll,
        member2Name: data.member_2_name,
        member2Roll: data.member_2_roll,
        member3Name: data.member_3_name,
        member3Roll: data.member_3_roll,
        baseFee: data.base_fee,
        gatewayFee: data.gateway_fee,
        totalAmount: data.total_amount,
        paymentStatus: data.payment_status,
        paymentMethod: data.payment_method || "UPI_MANUAL",
        upiTransactionId: data.upi_transaction_id || null,
        rejectionReason: data.rejection_reason || null,
        cashbackClaimed: Boolean(data.cashback_claimed),
        createdAt: data.created_at,
        verifiedAt: data.verified_at || null,
      },
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Unable to look up team right now.",
    };
  }
}

