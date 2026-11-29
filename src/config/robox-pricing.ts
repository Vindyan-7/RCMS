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
  // 🧪 ACTIVE: LIVE TEST MODE (Testing with Real Razorpay Live Keys for ₹3 - ₹4)
  // ---------------------------------------------------------------------------
  BASE_FEE_SINGLE_DAY2: 8,     // ₹3 for 1 Day 2 event (Total 2 arenas: Line Follower + Maze/Sumo)
  BASE_FEE_BOTH_DAY2: 10,       // ₹4 for both Day 2 events (All 3 arenas)
  UPGRADE_DIFFERENCE: 2,       // ₹1 to upgrade from 1 Day 2 track to Both tracks
  GATEWAY_FEE_SINGLE_DAY2: 0,  // Gateway fee for single Day 2 track (₹0 during ₹3 test)
  GATEWAY_FEE_BOTH_DAY2: 0,    // Gateway fee for both Day 2 tracks (₹0 during ₹4 test)
  MEMBER_CASHBACK: 2,          // Cashback indicator for verified club members

  /*
  // ---------------------------------------------------------------------------
  // 🚀 PRODUCTION READY (Standard Event Registration Pricing)
  // (Uncomment these values when your event goes live to students!)
  // ---------------------------------------------------------------------------
  BASE_FEE_SINGLE_DAY2: 300,
  BASE_FEE_BOTH_DAY2: 400,
  UPGRADE_DIFFERENCE: 100,
  GATEWAY_FEE_SINGLE_DAY2: 8,
  GATEWAY_FEE_BOTH_DAY2: 10,
  MEMBER_CASHBACK: 50,
  */
} as const;

/**
 * Helper to compute fees dynamically for any given selection
 */
export function getRoboxFee(day2EventsCount: number) {
  const isBoth = day2EventsCount >= 2;
  const baseFee = isBoth ? ROBOX_PRICING.BASE_FEE_BOTH_DAY2 : ROBOX_PRICING.BASE_FEE_SINGLE_DAY2;
  const gatewayFee = isBoth ? ROBOX_PRICING.GATEWAY_FEE_BOTH_DAY2 : ROBOX_PRICING.GATEWAY_FEE_SINGLE_DAY2;
  const totalAmount = baseFee + gatewayFee;

  return {
    isBoth,
    baseFee,
    gatewayFee,
    totalAmount,
    amountInPaise: totalAmount * 100, // Razorpay takes amount in smallest currency unit (paise)
  };
}
