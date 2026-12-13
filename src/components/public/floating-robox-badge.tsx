"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flame, ArrowRight, Trophy } from "lucide-react";
import { COMPLIANCE_MODE } from "@/config/compliance";
import { getRoboxEventPhase } from "@/config/robox-settings";

export function FloatingRoboxBadge() {
  const pathname = usePathname();
  const isCompleted = getRoboxEventPhase() === "COMPLETED";

  // If in Compliance Verification Mode, hide the floating ROBOX badge everywhere!
  if (COMPLIANCE_MODE) {
    return null;
  }

  // Only show on public discovery pages.
  // Explicitly hide on ROBOX pages, Admin/Dashboard portals, Volunteer portal, and Login.
  if (
    !pathname ||
    pathname.startsWith("/robox") ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/volunteer") ||
    pathname.startsWith("/login")
  ) {
    return null;
  }

  return (
    <aside aria-label="ROBOX 2026 Tournament Registration" className="fixed bottom-5 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center">
      <Link
        href="/robox"
        className="group flex items-center gap-2.5 rounded-full bg-slate-950/95 text-white pl-3 pr-4 py-2 sm:pl-3.5 sm:pr-5 sm:py-2.5 shadow-2xl border-2 border-amber-400/60 backdrop-blur-md hover:bg-slate-900 transition-all hover:scale-105 active:scale-95 hover:border-amber-400"
      >
        <div className="relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-amber-400 text-slate-950 shadow-md shrink-0">
          {isCompleted ? (
            <Trophy className="h-4 w-4 sm:h-5 sm:w-5" />
          ) : (
            <Flame className="h-4 w-4 sm:h-5 sm:w-5 fill-slate-950 animate-bounce" />
          )}
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
          </span>
        </div>

        <div className="flex flex-col text-left">
          <div className="flex items-center space-x-1.5">
            <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-amber-400">ROBOX 2026</span>
            <span className="rounded-full bg-amber-400/20 px-1.5 py-0.2 text-[9px] font-extrabold text-amber-300">
              {isCompleted ? "RESULTS" : "LIVE"}
            </span>
          </div>
          <span className="text-xs sm:text-sm font-bold text-white group-hover:text-amber-300 transition-colors flex items-center gap-1">
            {isCompleted ? "Winners & Report" : "Click here"}{" "}
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </Link>
    </aside>
  );
}
