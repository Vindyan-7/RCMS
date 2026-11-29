"use server";

import { db, supabase } from "@/db";
import { revalidatePath } from "next/cache";

export interface RoboxAdminRegistration {
  id: string;
  teamCode: string;
  teamName: string;
  primaryPhone: string;
  primaryEmail: string;
  member1Name: string;
  member1Roll: string;
  member2Name: string | null;
  member2Roll: string | null;
  member3Name: string | null;
  member3Roll: string | null;
  day1Event: string;
  day2Events: string[];
  baseFee: number;
  gatewayFee: number;
  totalAmount: number;
  paymentStatus: string;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  cashbackClaimed: boolean;
  cashbackClaimedAt: string | null;
  createdAt: string;
}

export async function getRoboxAdminRegistrationsAction(): Promise<{
  success: boolean;
  registrations: RoboxAdminRegistration[];
  stats: {
    totalTeams: number;
    paidTeams: number;
    pendingTeams: number;
    totalAmountCollected: number;
    cashbackClaimedCount: number;
    roboMazeCount: number;
    roboSoccerCount: number;
    bothTracksCount: number;
  };
  error?: string;
}> {
  try {
    const { data, error } = await supabase
      .from("robox_registrations")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      // If table does not exist yet (before SQL run)
      if (error.code === "42P01" || error.message?.includes("does not exist")) {
        return {
          success: true,
          registrations: [],
          stats: {
            totalTeams: 0,
            paidTeams: 0,
            pendingTeams: 0,
            totalAmountCollected: 0,
            cashbackClaimedCount: 0,
            roboMazeCount: 0,
            roboSoccerCount: 0,
            bothTracksCount: 0,
          },
          error: "Table not migrated yet. Please execute the provided SQL migration in Supabase SQL editor.",
        };
      }
      return { success: false, registrations: [], stats: {} as any, error: error.message };
    }

    const rows = data || [];
    let paidTeams = 0;
    let pendingTeams = 0;
    let totalAmountCollected = 0;
    let cashbackClaimedCount = 0;
    let roboMazeCount = 0;
    let roboSoccerCount = 0;
    let bothTracksCount = 0;

    const registrations: RoboxAdminRegistration[] = rows.map((r: any) => {
      const d2 = Array.isArray(r.day2_events) ? r.day2_events : [];
      if (r.payment_status === "PAID") {
        paidTeams++;
        totalAmountCollected += Number(r.total_amount) || 0;
      } else {
        pendingTeams++;
      }

      if (r.cashback_claimed) {
        cashbackClaimedCount++;
      }

      if (d2.includes("robo_maze") && d2.includes("robo_soccer")) {
        bothTracksCount++;
        roboMazeCount++;
        roboSoccerCount++;
      } else if (d2.includes("robo_maze")) {
        roboMazeCount++;
      } else if (d2.includes("robo_soccer")) {
        roboSoccerCount++;
      }

      return {
        id: r.id,
        teamCode: r.team_code,
        teamName: r.team_name,
        primaryPhone: r.primary_phone,
        primaryEmail: r.primary_email,
        member1Name: r.member_1_name,
        member1Roll: r.member_1_roll,
        member2Name: r.member_2_name,
        member2Roll: r.member_2_roll,
        member3Name: r.member_3_name,
        member3Roll: r.member_3_roll,
        day1Event: r.day1_event,
        day2Events: d2,
        baseFee: r.base_fee,
        gatewayFee: r.gateway_fee,
        totalAmount: r.total_amount,
        paymentStatus: r.payment_status,
        razorpayOrderId: r.razorpay_order_id,
        razorpayPaymentId: r.razorpay_payment_id,
        cashbackClaimed: r.cashback_claimed,
        cashbackClaimedAt: r.cashback_claimed_at,
        createdAt: r.created_at,
      };
    });

    return {
      success: true,
      registrations,
      stats: {
        totalTeams: rows.length,
        paidTeams,
        pendingTeams,
        totalAmountCollected,
        cashbackClaimedCount,
        roboMazeCount,
        roboSoccerCount,
        bothTracksCount,
      },
    };
  } catch (err: any) {
    return {
      success: false,
      registrations: [],
      stats: {} as any,
      error: err.message || "Failed to load ROBOX registrations.",
    };
  }
}

/**
 * Toggles member cashback claimed state at the physical event desk
 */
export async function toggleRoboxCashbackAction(teamCode: string, claimed: boolean) {
  try {
    const { error } = await supabase
      .from("robox_registrations")
      .update({
        cashback_claimed: claimed,
        cashback_claimed_at: claimed ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      })
      .eq("team_code", teamCode);

    if (error) return { success: false, error: error.message };

    revalidatePath("/dashboard/robox");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

/**
 * Updates payment status manually from admin desk (e.g. cash payments)
 */
export async function updateRoboxPaymentStatusAction(teamCode: string, status: "PAID" | "PENDING") {
  try {
    const { error } = await supabase
      .from("robox_registrations")
      .update({
        payment_status: status,
        updated_at: new Date().toISOString(),
      })
      .eq("team_code", teamCode);

    if (error) return { success: false, error: error.message };

    revalidatePath("/dashboard/robox");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
