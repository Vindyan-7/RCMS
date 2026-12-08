import { Metadata } from "next";
import { RoboxViewClient } from "./robox-view-client";
import { getRoboxPortalSettingsAction } from "@/actions/robox-actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ROBOX 2026 | Robotics Club SVCE",
  description:
    "Explore ROBOX 2026 — the flagship beginner-friendly robotics competition at SVCE Open Auditorium on 11–12 December 2026. 2 Days. 3 Arenas. Pure Robotics.",
};

export default async function RoboxOverviewPage() {
  const settings = await getRoboxPortalSettingsAction();
  return <RoboxViewClient effectiveState={settings.effectiveState} />;
}
