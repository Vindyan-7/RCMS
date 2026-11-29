"use client";

import { useState } from "react";
import Link from "next/link";
import { PublicHeader } from "@/components/public/public-header";
import { PublicFooter } from "@/components/public/public-footer";
import { RoboxRegistrationClient } from "@/components/robox/robox-registration-client";
import {
  Calendar,
  MapPin,
  Users,
  Trophy,
  Zap,
  Flame,
  Award,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  X,
} from "lucide-react";

export function RoboxViewClient() {
  const [showPortal, setShowPortal] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Site Header with consistent public navigation */}
      <PublicHeader />

      <main className="flex-1">
        {/* =========================================================================
            HERO SECTION
           ========================================================================= */}
        <section className="relative overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-900 text-white py-14 sm:py-20 lg:py-24 border-b border-slate-800">
          {/* Ambient background glow */}
          <div className="absolute left-1/2 top-0 -translate-x-1/2 h-[350px] w-[600px] rounded-full bg-blue-600/15 blur-[120px] pointer-events-none" />
          <div className="absolute right-0 top-1/3 h-[250px] w-[400px] rounded-full bg-amber-500/10 blur-[100px] pointer-events-none" />

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 text-center space-y-6">
            {/* Badges */}
            <div className="inline-flex flex-wrap items-center justify-center gap-2">
              <span className="rounded-full bg-amber-400/10 border border-amber-400/30 px-3.5 py-1 text-xs font-bold text-amber-300 uppercase tracking-widest">
                Official Robotics Club Challenge
              </span>
              <span className="rounded-full bg-blue-500/10 border border-blue-500/30 px-3.5 py-1 text-xs font-semibold text-blue-300">
                Beginner-Friendly
              </span>
            </div>

            {/* Title */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight text-white leading-tight">
              ROBOX <span className="bg-gradient-to-r from-amber-400 to-amber-200 bg-clip-text text-transparent">2026</span>
            </h1>

            {/* Subtitle */}
            <p className="mx-auto max-w-2xl text-sm sm:text-base md:text-lg text-slate-300 leading-relaxed">
              The flagship inter-branch robotics battleground. Build your 4-wheel rover, conquer the speed obstacles, navigate the checkpoint balloon maze, and face off in 1-on-1 robot soccer.
            </p>

            {/* Quick Info Strip */}
            <div className="mx-auto flex flex-wrap items-center justify-center gap-3 sm:gap-6 pt-2 text-xs sm:text-sm text-slate-300">
              <div className="flex items-center space-x-2 rounded-xl bg-slate-800/80 border border-slate-700/80 px-3.5 py-2">
                <Calendar className="h-4 w-4 text-amber-400 shrink-0" />
                <span>9–10 December 2026</span>
              </div>

              <div className="flex items-center space-x-2 rounded-xl bg-slate-800/80 border border-slate-700/80 px-3.5 py-2">
                <MapPin className="h-4 w-4 text-blue-400 shrink-0" />
                <span>Open Auditorium, SVCE Tirupati</span>
              </div>

              <div className="flex items-center space-x-2 rounded-xl bg-slate-800/80 border border-slate-700/80 px-3.5 py-2">
                <Users className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>1 to 3 Members / Team</span>
              </div>
            </div>

            {/* Primary Action Button: Opens the Portal */}
            <div className="pt-4">
              <button
                type="button"
                onClick={() => {
                  setShowPortal(true);
                  setTimeout(() => {
                    const el = document.getElementById("registration-portal-anchor");
                    el?.scrollIntoView({ behavior: "smooth" });
                  }, 50);
                }}
                className="inline-flex items-center space-x-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 px-8 py-4 text-sm sm:text-base font-black transition-all shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95"
              >
                <span>Register Your Team</span>
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </section>

        {/* =========================================================================
            CONDITIONAL REGISTRATION PORTAL (Visible ONLY after clicking Register)
           ========================================================================= */}
        {showPortal && (
          <section id="registration-portal-anchor" className="py-10 sm:py-14 bg-blue-50/40 border-b border-blue-100 animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
                    Live Team Portal
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                    ROBOX 2026 Registration
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPortal(false)}
                  className="flex items-center space-x-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  <X className="h-4 w-4" />
                  <span>Close Portal</span>
                </button>
              </div>

              <RoboxRegistrationClient />
            </div>
          </section>
        )}

        {/* =========================================================================
            EVENT STRUCTURE & COMPETITIONS
           ========================================================================= */}
        <section className="py-12 sm:py-16 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Section Header */}
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Competition Layout
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
              2 Days. 3 Arenas. Pure Robotics.
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
              All three competitions use manual robot control. Cross-branch and cross-year teams welcome.
            </p>
          </div>

          {/* Tracks Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Day 1: Robo Rush */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px] px-3 py-1 uppercase tracking-wider">
                    Day 1 • 9 Dec
                  </span>
                  <span className="rounded-full bg-slate-100 text-slate-700 font-bold text-[10px] px-2 py-0.5">
                    MANDATORY
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900">Robo Rush</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Obstacle Time Trial Track</p>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  A 4-wheel robot car navigates an obstacle-filled track with tight curves and speed gates. Teams aim to clock the fastest time with penalties applied for collisions.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 text-xs font-semibold text-emerald-700 flex items-center space-x-1">
                <Zap className="h-4 w-4" />
                <span>Included for all participating teams</span>
              </div>
            </div>

            {/* Day 2 Track A: Robo Maze */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-blue-100 text-blue-800 font-bold text-[11px] px-3 py-1 uppercase tracking-wider">
                    Day 2 • 10 Dec
                  </span>
                  <span className="rounded-full bg-slate-100 text-slate-700 font-bold text-[10px] px-2 py-0.5">
                    TRACK A
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900">Robo Maze</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Balloon Pop Labyrinth</p>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Teams pilot their rover inside a complex maze to locate checkpoints and pop target balloons. Fastest path execution wins top standings.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 text-xs font-semibold text-blue-700 flex items-center space-x-1">
                <Sparkles className="h-4 w-4" />
                <span>Select during registration</span>
              </div>
            </div>

            {/* Day 2 Track B: Robo Soccer */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-blue-100 text-blue-800 font-bold text-[11px] px-3 py-1 uppercase tracking-wider">
                    Day 2 • 10 Dec
                  </span>
                  <span className="rounded-full bg-slate-100 text-slate-700 font-bold text-[10px] px-2 py-0.5">
                    TRACK B
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900">Robo Soccer</h3>
                  <p className="text-xs text-slate-500 mt-0.5">1-on-1 Bot Elimination</p>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Two rovers face off in an enclosed pitch. Attack, defend, and shoot goals in elimination rounds. The bot with the most goals advances.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 text-xs font-semibold text-blue-700 flex items-center space-x-1">
                <Flame className="h-4 w-4" />
                <span>Select during registration</span>
              </div>
            </div>
          </div>

          {/* Pricing & Structure Matrix */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                  Transparent Team Pricing
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  The entry fee is charged <strong>per team</strong> (1 to 3 members), not per individual. Teams picking all three competitions pay only ₹100 extra!
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4 shrink-0">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-center">
                  <div className="text-[11px] font-bold text-slate-500 uppercase">2 Events</div>
                  <div className="text-2xl font-black text-slate-900">₹300</div>
                  <div className="text-[10px] text-slate-500">Robo Rush + Maze OR Soccer</div>
                </div>

                <div className="rounded-2xl border-2 border-amber-400 bg-amber-50/50 p-3.5 text-center">
                  <div className="text-[11px] font-bold text-amber-700 uppercase">All 3 Events</div>
                  <div className="text-2xl font-black text-slate-900">₹400</div>
                  <div className="text-[10px] text-amber-800 font-semibold">Rush + Maze + Soccer</div>
                </div>
              </div>
            </div>

            {/* Member Cashback Banner */}
            <div className="mt-6 rounded-2xl bg-amber-50 border border-amber-200/80 p-4 flex items-start space-x-3">
              <Award className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-900 leading-relaxed">
                <strong>Robotics Club Members:</strong> You will be given a <strong>₹50 cashback</strong> at the Robotics Club desk on competition day upon physical verification of your membership.
              </p>
            </div>
          </div>

          {/* Rules & Eligibility Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-1">
              <div className="font-bold text-slate-900">Team Formation</div>
              <div className="text-slate-500">Min 1, Max 3 members. Cross-branch & cross-year teams fully allowed.</div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-1">
              <div className="font-bold text-slate-900">Multi-Team Participation</div>
              <div className="text-slate-500">A student can participate in multiple teams across different categories.</div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-1">
              <div className="font-bold text-slate-900">Control Mechanism</div>
              <div className="text-slate-500">Manual robot control (wireless/wired). Detailed robot specs in official rulebook.</div>
            </div>
          </div>

          {/* Bottom Register Prompt */}
          <div className="rounded-3xl bg-slate-900 text-white p-8 text-center space-y-4">
            <h3 className="text-xl sm:text-2xl font-bold">Ready to compete in ROBOX 2026?</h3>
            <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
              Secure your team slot today. Take part in Robo Rush and your chosen Day 2 arenas.
            </p>
            <div>
              <button
                type="button"
                onClick={() => {
                  setShowPortal(true);
                  setTimeout(() => {
                    const el = document.getElementById("registration-portal-anchor");
                    el?.scrollIntoView({ behavior: "smooth" });
                  }, 50);
                }}
                className="inline-flex items-center space-x-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-6 py-3.5 text-xs sm:text-sm transition-colors"
              >
                <span>Register Your Team Now</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Site Footer */}
      <PublicFooter />
    </div>
  );
}
