"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Flame, Clock, ArrowRight, CheckCircle2 } from "lucide-react";
import { ROBOX_SCHEDULE, getRoboxEventPhase } from "@/config/robox-settings";

export function HomeRoboxCountdownButton() {
  const [showCountdown, setShowCountdown] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [phase, setPhase] = useState<"UPCOMING" | "LIVE" | "COMPLETED">("UPCOMING");
  const [countdownText, setCountdownText] = useState("00d 00h 00m 00s");

  useEffect(() => {
    setMounted(true);

    const updateTimer = () => {
      const now = Date.now();
      const currentPhase = getRoboxEventPhase(now);
      setPhase(currentPhase);

      if (currentPhase === "UPCOMING") {
        const diff = Math.max(0, ROBOX_SCHEDULE.EVENT_START_MS - now);
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((diff / (1000 * 60)) % 60);
        const seconds = Math.floor((diff / 1000) % 60);
        setCountdownText(
          `${String(days).padStart(2, "0")}d ${String(hours).padStart(
            2,
            "0"
          )}h ${String(minutes).padStart(2, "0")}m ${String(seconds).padStart(2, "0")}s`
        );
      }

      // Alternate every 1 second between "ROBOX 2026" and the live countdown
      setShowCountdown((prev) => !prev);
    };

    updateTimer();
    const intervalId = setInterval(updateTimer, 1000);
    return () => clearInterval(intervalId);
  }, []);

  const showingTimer = mounted && showCountdown;

  const badgeText =
    phase === "COMPLETED"
      ? "RESULTS"
      : phase === "LIVE"
      ? "LIVE"
      : showingTimer
      ? "11 DEC"
      : "NEW";

  const secondaryLabel =
    phase === "COMPLETED"
      ? "View Winners & Report"
      : phase === "LIVE"
      ? "EVENT IS LIVE!"
      : countdownText;

  return (
    <Link
      href="/robox"
      className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-6 py-3.5 text-xs sm:text-sm shadow-lg shadow-amber-400/25 ring-2 ring-amber-400/40 transition-all hover:scale-[1.03] active:scale-[0.98] min-h-[48px] relative group"
    >
      {showingTimer ? (
        phase === "COMPLETED" ? (
          <CheckCircle2 className="h-4 w-4 text-emerald-800 shrink-0" />
        ) : (
          <Clock className="h-4 w-4 text-slate-950 shrink-0 animate-pulse" />
        )
      ) : (
        <Flame className="h-4 w-4 text-amber-900 shrink-0 fill-amber-600" />
      )}

      {/* Fixed-width text container prevents button width jitter while flickering every 1s */}
      <span className="inline-flex items-center justify-center min-w-[148px] text-center font-extrabold tracking-tight transition-opacity duration-200">
        {showingTimer ? (
          <span className="font-mono text-xs sm:text-sm font-black tabular-nums">
            {secondaryLabel}
          </span>
        ) : (
          <span>ROBOX 2026</span>
        )}
      </span>

      <span className="rounded-full bg-slate-950 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-300 animate-pulse shrink-0">
        {badgeText}
      </span>

      <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
