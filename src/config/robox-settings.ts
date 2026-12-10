/**
 * ROBOX 2026 Registration Modes, UPI Details, and IST Schedule Helpers
 */

export type RoboxRegistrationMode = "OFF" | "UPI_MANUAL" | "RAZORPAY";
export type RoboxOffSubmode = "OPENING_SOON" | "CLOSED";
export type RoboxEffectiveState =
  | "OPENING_SOON"
  | "CLOSED"
  | "COMPLETED"
  | "UPI_MANUAL"
  | "RAZORPAY";

export const ROBOX_SETTING_KEYS = {
  REGISTRATION_MODE: "robox_registration_mode",
  OFF_SUBMODE: "robox_closed_submode",
} as const;

export const ROBOX_UPI_DETAILS = {
  upiId: "8500530724@ibl",
  receiverName: "KALLE SREE VINDYAN",
  qrImagePath: "/images/robox-upi-qr.png",
} as const;

/**
 * Authoritative IST Timestamps for ROBOX 2026 (11–12 December 2026)
 */
export const ROBOX_SCHEDULE = {
  // Event starts 11 Dec 2026 at 09:00 AM IST (used for landing countdown)
  EVENT_START_ISO: "2026-12-11T09:00:00+05:30",
  EVENT_START_MS: new Date("2026-12-11T09:00:00+05:30").getTime(),

  // Day 1 calendar start (midnight IST on 11 Dec)
  EVENT_DAY1_MIDNIGHT_MS: new Date("2026-12-11T00:00:00+05:30").getTime(),

  // After 12 Dec 2026 ends (13 Dec 2026 00:00:00 IST onwards -> Event Completed)
  EVENT_COMPLETED_AFTER_ISO: "2026-12-13T00:00:00+05:30",
  EVENT_COMPLETED_AFTER_MS: new Date("2026-12-13T00:00:00+05:30").getTime(),
} as const;

export function parseRoboxMode(raw?: string | null): RoboxRegistrationMode {
  if (raw === "OFF" || raw === "UPI_MANUAL" || raw === "RAZORPAY") {
    return raw;
  }
  return "UPI_MANUAL";
}

export function parseRoboxOffSubmode(raw?: string | null): RoboxOffSubmode {
  if (raw === "CLOSED" || raw === "OPENING_SOON") {
    return raw;
  }
  return "OPENING_SOON";
}

/**
 * Computes what public visitors actually experience given the admin toggle + current IST date.
 * - After 12 Dec 2026 (13 Dec 00:00 IST+): ALWAYS returns "COMPLETED" regardless of toggle.
 * - When toggle is "OFF":
 *   - On Dec 11–12 IST: automatically forces "CLOSED" (since event has already begun).
 *   - Before Dec 11 IST: respects admin sub-choice ("OPENING_SOON" or "CLOSED").
 * - Otherwise returns "UPI_MANUAL" or "RAZORPAY".
 */
export function getEffectiveRoboxState(
  mode: RoboxRegistrationMode,
  offSubmode: RoboxOffSubmode,
  nowMs: number = Date.now()
): RoboxEffectiveState {
  if (nowMs >= ROBOX_SCHEDULE.EVENT_COMPLETED_AFTER_MS) {
    return "COMPLETED";
  }

  if (mode === "OFF") {
    if (nowMs >= ROBOX_SCHEDULE.EVENT_DAY1_MIDNIGHT_MS) {
      return "CLOSED";
    }
    return offSubmode;
  }

  return mode;
}

export function getRoboxEventPhase(nowMs: number = Date.now()): "UPCOMING" | "LIVE" | "COMPLETED" {
  if (nowMs >= ROBOX_SCHEDULE.EVENT_COMPLETED_AFTER_MS) {
    return "COMPLETED";
  }
  if (nowMs >= ROBOX_SCHEDULE.EVENT_START_MS) {
    return "LIVE";
  }
  return "UPCOMING";
}
