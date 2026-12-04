/**
 * =============================================================================
 * ROBOX 2026 CENTRAL PRICING CONFIGURATION
 * =============================================================================
 * 
 * 🔧 EDIT THIS SINGLE FILE TO CHANGE REGISTRATION FEES AT ANY TIME!
 * 
 * HOW TO SWITCH BETWEEN MODES:
 * - To switch back to PRODUCTION (₹300 / ₹400), simply swap the active block
 *   or change the numbers below.
 * =============================================================================
 */

export const ROBOX_PRICING = {
  // ---------------------------------------------------------------------------
  // 🚀 PRODUCTION READY (Standard Event Registration Pricing)
  // ---------------------------------------------------------------------------
  BASE_FEE_SINGLE_DAY2: 300,   // ₹300 for 1 Day 2 event (Total 2 arenas: Line Follower + Maze/Soccer)
  BASE_FEE_BOTH_DAY2: 400,     // ₹400 for both Day 2 events (All 3 arenas)
  UPGRADE_DIFFERENCE: 100,     // ₹100 to upgrade from 1 Day 2 track to Both tracks
  GATEWAY_FEE_SINGLE_DAY2: 8,  // Gateway fee for single Day 2 track (₹8) -> Total ₹308
  GATEWAY_FEE_BOTH_DAY2: 10,   // Gateway fee for both Day 2 tracks (₹10) -> Total ₹410
  MEMBER_CASHBACK: 50,         // ₹50 cashback for verified club members

  /*
  // ---------------------------------------------------------------------------
  // 🧪 LIVE TEST MODE (Testing with Real Razorpay Live Keys for ₹8 - ₹10)
  // ---------------------------------------------------------------------------
  BASE_FEE_SINGLE_DAY2: 8,
  BASE_FEE_BOTH_DAY2: 10,
  UPGRADE_DIFFERENCE: 2,
  GATEWAY_FEE_SINGLE_DAY2: 0,
  GATEWAY_FEE_BOTH_DAY2: 0,
  MEMBER_CASHBACK: 2,
  */
} as const;

/**
 * Helper to compute fees dynamically for any given selection & payment mode.
 * Direct UPI Screenshot mode charges ₹0 transaction/gateway fee (₹300 / ₹400).
 * Razorpay standby mode applies gateway processing fee (₹8 / ₹10 -> ₹308 / ₹410).
 */
export function getRoboxFee(
  day2EventsCount: number,
  paymentMode: "UPI_MANUAL" | "RAZORPAY" = "UPI_MANUAL"
) {
  const isBoth = day2EventsCount >= 2;
  const baseFee = isBoth ? ROBOX_PRICING.BASE_FEE_BOTH_DAY2 : ROBOX_PRICING.BASE_FEE_SINGLE_DAY2;
  const gatewayFee =
    paymentMode === "RAZORPAY"
      ? isBoth
        ? ROBOX_PRICING.GATEWAY_FEE_BOTH_DAY2
        : ROBOX_PRICING.GATEWAY_FEE_SINGLE_DAY2
      : 0;
  const totalAmount = baseFee + gatewayFee;

  return {
    isBoth,
    baseFee,
    gatewayFee,
    totalAmount,
    amountInPaise: totalAmount * 100, // Razorpay takes amount in smallest currency unit (paise)
  };
}
