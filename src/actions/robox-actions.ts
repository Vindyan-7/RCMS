"use server";

import { db, supabase } from "@/db";
import { roboxRegistrations } from "@/db/schema";
import { eq } from "drizzle-orm";
import crypto from "crypto";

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

/**
 * Normalizes phone numbers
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
 * Generates an authentic unique Team Code (e.g., RBX-2026-7841)
 */
function generateTeamCode(): string {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `RBX-2026-${rand}`;
}

/**
 * Creates a Razorpay Order and persists a PENDING registration in database
 */
export async function createRoboxOrder(
  input: CreateRoboxOrderInput
): Promise<CreateRoboxOrderResult> {
  try {
    // 1. Validation
    if (!input.teamName || input.teamName.trim().length < 2) {
      return { success: false, error: "Team Name must be at least 2 characters." };
    }
    const cleanPhone = normalizePhone(input.primaryPhone);
    if (!cleanPhone || cleanPhone.length !== 10) {
      return { success: false, error: "Please provide a valid 10-digit WhatsApp phone number." };
    }
    if (!input.primaryEmail || !input.primaryEmail.includes("@")) {
      return { success: false, error: "Please provide a valid email address for receipt delivery." };
    }
    if (!input.member1Name?.trim() || !input.member1Roll?.trim()) {
      return { success: false, error: "Leader / Member 1 Name and Roll Number are mandatory." };
    }

    if (input.member2Name?.trim() && !input.member2Roll?.trim()) {
      return { success: false, error: "Member 2 Roll Number is required when Member 2 Name is provided." };
    }
    if (input.member3Name?.trim() && !input.member3Roll?.trim()) {
      return { success: false, error: "Member 3 Roll Number is required when Member 3 Name is provided." };
    }

    const day2 = input.day2Events || [];
    if (day2.length === 0) {
      return { success: false, error: "Please select at least one Day 2 competition track." };
    }

    // 2. Fee Calculation (2.36% Gateway fee pass-through)
    // 1 Day 2 track: ₹300 Base -> ₹300 * 0.0236 = ₹7.08 -> Round up ₹8 -> Total ₹308
    // 2 Day 2 tracks: ₹400 Base -> ₹400 * 0.0236 = ₹9.44 -> Round up ₹10 -> Total ₹410
    const baseFee = day2.length >= 2 ? 400 : 300;
    const gatewayFee = day2.length >= 2 ? 10 : 8;
    const totalAmount = baseFee + gatewayFee;
    const amountInPaise = totalAmount * 100;

    let teamCode = generateTeamCode();
    // Ensure uniqueness
    let exists = true;
    for (let i = 0; i < 5; i++) {
      const { data } = await supabase
        .from("robox_registrations")
        .select("team_code")
        .eq("team_code", teamCode)
        .limit(1);
      if (!data || data.length === 0) {
        exists = false;
        break;
      }
      teamCode = generateTeamCode();
    }

    // 3. Razorpay Order Creation & Key Sanitization
    let razorpayKeyId = (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || "").trim();
    let razorpaySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();

    // Strip accidental quotes (single or double) from Vercel dashboard inputs
    if ((razorpayKeyId.startsWith('"') && razorpayKeyId.endsWith('"')) || (razorpayKeyId.startsWith("'") && razorpayKeyId.endsWith("'"))) {
      razorpayKeyId = razorpayKeyId.slice(1, -1).trim();
    }
    if ((razorpaySecret.startsWith('"') && razorpaySecret.endsWith('"')) || (razorpaySecret.startsWith("'") && razorpaySecret.endsWith("'"))) {
      razorpaySecret = razorpaySecret.slice(1, -1).trim();
    }

    if (!razorpayKeyId || !razorpaySecret || razorpayKeyId.startsWith("rzp_test_placeholder")) {
      return {
        success: false,
        error: "Razorpay payment keys are not loaded in the server environment. If you just added them to Vercel, go to the Vercel Deployments tab and click 'Redeploy' so the build loads the new environment variables.",
      };
    }

    let orderId = "";

    try {
      const authHeader = Buffer.from(`${razorpayKeyId}:${razorpaySecret}`).toString("base64");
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
            team_name: input.teamName,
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
        return {
          success: false,
          error: errData.error?.description || "Razorpay order creation failed. Please check your merchant keys.",
        };
      }
    } catch (err: any) {
      console.error("[ROBOX] Razorpay connection error:", err);
      return {
        success: false,
        error: "Unable to connect to Razorpay. Please check network connectivity.",
      };
    }

    // 4. Save Registration in DB
    const insertPayload = {
      team_code: teamCode,
      team_name: input.teamName.trim(),
      primary_phone: cleanPhone,
      primary_email: input.primaryEmail.trim().toLowerCase(),
      member_1_name: input.member1Name.trim(),
      member_1_roll: input.member1Roll.trim().toUpperCase(),
      member_2_name: input.member2Name?.trim() || null,
      member_2_roll: input.member2Roll?.trim().toUpperCase() || null,
      member_3_name: input.member3Name?.trim() || null,
      member_3_roll: input.member3Roll?.trim().toUpperCase() || null,
      day1_event: "robo_rush",
      day2_events: day2,
      base_fee: baseFee,
      gateway_fee: gatewayFee,
      total_amount: totalAmount,
      payment_status: "PENDING",
      razorpay_order_id: orderId,
    };

    const { error: dbError } = await supabase.from("robox_registrations").insert(insertPayload);
    if (dbError) {
      console.error("[ROBOX] Database insertion error", dbError);
      return { success: false, error: "Failed to record team registration. Please retry." };
    }

    return {
      success: true,
      orderId,
      teamCode,
      amountInPaise,
      currency: "INR",
      keyId: razorpayKeyId || "rzp_test_placeholder_key",
      baseFee,
      gatewayFee,
      totalAmount,
    };
  } catch (error: any) {
    console.error("[ROBOX] createRoboxOrder unexpected error", error);
    return { success: false, error: error.message || "An unexpected error occurred." };
  }
}

/**
 * Verifies Razorpay payment signature and marks registration as PAID
 */
export async function verifyRoboxPayment(
  input: VerifyRoboxPaymentInput
): Promise<VerifyRoboxPaymentResult> {
  try {
    const { teamCode, razorpayOrderId, razorpayPaymentId, razorpaySignature } = input;
    if (!teamCode || !razorpayOrderId || !razorpayPaymentId) {
      return { success: false, error: "Incomplete payment verification payload." };
    }

    // 1. Fetch the authoritative order record from database (following Razorpay security recommendation)
    const { data: reg, error: fetchError } = await supabase
      .from("robox_registrations")
      .select("razorpay_order_id, payment_status")
      .eq("team_code", teamCode)
      .single();

    if (fetchError || !reg) {
      return { success: false, error: "Registration record not found for verification." };
    }

    // Idempotent: already marked as paid
    if (reg.payment_status === "PAID") {
      return { success: true, teamCode };
    }

    const serverOrderId = reg.razorpay_order_id || razorpayOrderId;
    let razorpaySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
    if ((razorpaySecret.startsWith('"') && razorpaySecret.endsWith('"')) || (razorpaySecret.startsWith("'") && razorpaySecret.endsWith("'"))) {
      razorpaySecret = razorpaySecret.slice(1, -1).trim();
    }

    // 2. Cryptographic HMAC SHA256 Signature Verification (Razorpay Standard)
    if (razorpaySecret && !serverOrderId.startsWith("order_mock_")) {
      if (!razorpaySignature) {
        return { success: false, error: "Missing cryptographic payment signature." };
      }
      const generatedSignature = crypto
        .createHmac("sha256", razorpaySecret)
        .update(`${serverOrderId}|${razorpayPaymentId}`)
        .digest("hex");

      if (generatedSignature !== razorpaySignature) {
        return { success: false, error: "Invalid payment signature verification failed." };
      }
    }

    // Update database status
    const { error: updateError } = await supabase
      .from("robox_registrations")
      .update({
        payment_status: "PAID",
        razorpay_payment_id: razorpayPaymentId,
        razorpay_signature: razorpaySignature || null,
        updated_at: new Date().toISOString(),
      })
      .eq("team_code", teamCode);

    if (updateError) {
      console.error("[ROBOX] Payment status update failed", updateError);
      return { success: false, error: "Payment was successful but updating registry failed. Please contact club support." };
    }

    return {
      success: true,
      teamCode,
    };
  } catch (error: any) {
    console.error("[ROBOX] verifyRoboxPayment unexpected error", error);
    return { success: false, error: error.message || "Payment verification failed." };
  }
}

/**
 * Records payment failure state in database when transaction fails or is declined
 */
export async function recordRoboxPaymentFailure(teamCode: string, reason?: string) {
  try {
    if (!teamCode) return { success: false };
    const { error } = await supabase
      .from("robox_registrations")
      .update({
        payment_status: "FAILED",
        updated_at: new Date().toISOString(),
      })
      .eq("team_code", teamCode);

    if (error) {
      console.warn("[ROBOX] Could not mark failure status:", error.message);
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
