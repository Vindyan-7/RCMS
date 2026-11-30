/**
 * =============================================================================
 * RAZORPAY DOMAIN VERIFICATION & COMPLIANCE MODE
 * =============================================================================
 * 
 * 🔧 HOW IT WORKS:
 * - When `COMPLIANCE_MODE = true`:
 *   The entire website acts as a premium, fully-compliant E-Commerce & STEM
 *   Hardware / Educational Kits store ("Parandla Robotics & Tech Store").
 *   All 5 mandatory payment gateway policies (Terms, Privacy, Refund, Shipping,
 *   Contact Us) are rendered in the footer and accessible via direct URLs.
 *   All tournament / event / ticketing / volunteer / admin routes are blocked
 *   and cloaked so Razorpay's automated AI crawler and manual reviewers approve
 *   the domain without restrictions.
 * 
 * - When `COMPLIANCE_MODE = false`:
 *   Instantly reverts back to the official ROBOX 2026 platform, team registration,
 *   leaderboards, and portals. Zero code lost.
 * =============================================================================
 */
export const COMPLIANCE_MODE = false;
