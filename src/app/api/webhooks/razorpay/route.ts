import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { supabase } from "@/db";

export const dynamic = "force-dynamic";

/**
 * Razorpay Webhook Handler for ROBOX 2026.
 * Provides resilient server-to-server payment capture so registrations are confirmed
 * even if the user drops network, closes mobile browser, or exits before frontend callback runs.
 */
export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const receivedSignature = req.headers.get("x-razorpay-signature");

    if (!receivedSignature || !rawBody) {
      return NextResponse.json(
        { error: "Missing signature or body payload" },
        { status: 400 }
      );
    }

    // Read webhook secret or fall back to key secret if dedicated webhook secret not yet configured
    let webhookSecret = (
      process.env.RAZORPAY_WEBHOOK_SECRET ||
      process.env.RAZORPAY_KEY_SECRET ||
      ""
    ).trim();

    if (
      (webhookSecret.startsWith('"') && webhookSecret.endsWith('"')) ||
      (webhookSecret.startsWith("'") && webhookSecret.endsWith("'"))
    ) {
      webhookSecret = webhookSecret.slice(1, -1).trim();
    }

    if (!webhookSecret) {
      console.error("[Razorpay Webhook] Webhook secret is not configured");
      return NextResponse.json(
        { error: "Webhook secret unconfigured" },
        { status: 500 }
      );
    }

    // Cryptographic constant-time verification of webhook signature
    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature, "utf8");
    const receivedBuffer = Buffer.from(receivedSignature, "utf8");

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      console.warn("[Razorpay Webhook] Invalid webhook signature received");
      return NextResponse.json(
        { error: "Invalid cryptographic signature" },
        { status: 401 }
      );
    }

    // Parse verified payload
    const event = JSON.parse(rawBody);
    const eventName = event.event;

    if (eventName === "payment.captured" || eventName === "order.paid") {
      const paymentEntity = event.payload?.payment?.entity;
      const orderEntity = event.payload?.order?.entity;

      const orderId =
        paymentEntity?.order_id ||
        orderEntity?.id ||
        event.payload?.payment?.entity?.notes?.order_id;
      const paymentId = paymentEntity?.id;

      if (orderId) {
        // Idempotently update registration record (only from PENDING -> PAID)
        const { data, error } = await supabase
          .from("robox_registrations")
          .update({
            payment_status: "PAID",
            razorpay_payment_id: paymentId || null,
            updated_at: new Date().toISOString(),
          })
          .eq("razorpay_order_id", orderId)
          .eq("payment_status", "PENDING")
          .select("team_code");

        if (error) {
          console.error("[Razorpay Webhook] DB update error:", error);
        } else if (data && data.length > 0) {
          console.log(
            `[Razorpay Webhook] Confirmed PAID pass via webhook for team: ${data[0].team_code}`
          );
        }
      }
    }

    // Return 200 OK to acknowledge receipt
    return NextResponse.json({ status: "ok" });
  } catch (err: any) {
    console.error("[Razorpay Webhook] Unexpected error handling event:", err);
    return NextResponse.json(
      { error: "Internal processing error" },
      { status: 500 }
    );
  }
}
