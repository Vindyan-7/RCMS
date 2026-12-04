/**
 * ROBOX 2026 Event Registrations Schema Definition
 */

import { pgTable, varchar, text, integer, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { baseColumns } from "./base";

export const roboxRegistrations = pgTable("robox_registrations", {
  teamCode: varchar("team_code", { length: 32 }).notNull().unique(), // e.g. 'RBX-26-784123'
  teamName: varchar("team_name", { length: 100 }).notNull(),
  primaryPhone: varchar("primary_phone", { length: 20 }).notNull(),
  primaryEmail: varchar("primary_email", { length: 120 }).notNull(),
  
  // Member 1 (Mandatory)
  member1Name: varchar("member_1_name", { length: 100 }).notNull(),
  member1Roll: varchar("member_1_roll", { length: 30 }).notNull(),
  
  // Member 2 (Optional)
  member2Name: varchar("member_2_name", { length: 100 }),
  member2Roll: varchar("member_2_roll", { length: 30 }),
  
  // Member 3 (Optional)
  member3Name: varchar("member_3_name", { length: 100 }),
  member3Roll: varchar("member_3_roll", { length: 30 }),
  
  // Competitions
  day1Event: varchar("day1_event", { length: 50 }).default("robo_rush").notNull(),
  day2Events: jsonb("day2_events").notNull(), // ['robo_maze'], ['robo_soccer'], or ['robo_maze', 'robo_soccer']
  
  // Fees (in Rupees)
  baseFee: integer("base_fee").notNull(), // 300 or 400
  gatewayFee: integer("gateway_fee").notNull(), // 0 (UPI Manual) or 8/10 (Razorpay)
  totalAmount: integer("total_amount").notNull(), // 300/400 (UPI) or 308/410 (Razorpay)
  
  // Payment Status, Method & Gateway / Manual UPI Attributes
  paymentStatus: varchar("payment_status", { length: 30 }).default("PENDING").notNull(), // PENDING, PENDING_VERIFICATION, PAID, REJECTED, FAILED
  paymentMethod: varchar("payment_method", { length: 30 }).default("UPI_MANUAL").notNull(), // UPI_MANUAL, RAZORPAY, DESK
  upiTransactionId: varchar("upi_transaction_id", { length: 100 }),
  paymentScreenshotUrl: text("payment_screenshot_url"),
  paymentScreenshotPath: text("payment_screenshot_path"),
  rejectionReason: text("rejection_reason"),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  razorpayOrderId: varchar("razorpay_order_id", { length: 100 }),
  razorpayPaymentId: varchar("razorpay_payment_id", { length: 100 }),
  razorpaySignature: text("razorpay_signature"),
  
  // On-ground Verification & Cashback
  cashbackClaimed: boolean("cashback_claimed").default(false).notNull(),
  cashbackClaimedAt: timestamp("cashback_claimed_at", { withTimezone: true }),
  
  ...baseColumns,
});

export type RoboxRegistrationSelect = typeof roboxRegistrations.$inferSelect;
export type RoboxRegistrationInsert = typeof roboxRegistrations.$inferInsert;
