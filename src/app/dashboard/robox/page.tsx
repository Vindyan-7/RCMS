import { Metadata } from "next";
import {
  getRoboxAdminRegistrationsAction,
  getRoboxModeSettingsAction,
} from "@/actions/robox/robox-admin.actions";
import { RoboxAdminClient } from "@/components/robox/robox-admin-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ROBOX 2026 Admin | RCMS Core",
  description:
    "Live registrations, 3-level registration mode control, UPI screenshot verification, and desk check-ins for ROBOX 2026.",
};

export default async function RoboxAdminPage() {
  const [res, modeSettings] = await Promise.all([
    getRoboxAdminRegistrationsAction(),
    getRoboxModeSettingsAction(),
  ]);

  const registrations = res.success ? res.registrations : [];
  const stats = res.stats || {
    totalTeams: 0,
    paidTeams: 0,
    pendingVerificationTeams: 0,
    pendingTeams: 0,
    rejectedTeams: 0,
    totalAmountCollected: 0,
    cashbackClaimedCount: 0,
    roboMazeCount: 0,
    roboSoccerCount: 0,
    bothTracksCount: 0,
  };

  return (
    <RoboxAdminClient
      initialRegistrations={registrations}
      initialStats={stats}
      initialMode={modeSettings.mode}
      initialOffSubmode={modeSettings.offSubmode}
      initialEffectiveState={modeSettings.effectiveState}
      tableWarning={res.error}
    />
  );
}
