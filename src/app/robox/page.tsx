import { Metadata } from "next";
import { RoboxViewClient } from "./robox-view-client";

export const metadata: Metadata = {
  title: "ROBOX 2026 | Robotics Club SVCE",
  description:
    "Explore ROBOX 2026 — the flagship beginner-friendly robotics competition at SVCE Open Auditorium on 9–10 December 2026. 2 Days. 3 Arenas. Pure Robotics.",
};

export default function RoboxOverviewPage() {
  return <RoboxViewClient />;
}
