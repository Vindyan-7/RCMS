"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { PublicHeader } from "@/components/public/public-header";
import { PublicFooter } from "@/components/public/public-footer";
import { ROBOX_PRICING } from "@/config/robox-pricing";
import {
  ROBOX_SCHEDULE,
  RoboxEffectiveState,
  getRoboxEventPhase,
} from "@/config/robox-settings";
import { RoboxTeamLookup } from "@/components/robox/robox-team-lookup";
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
  Target,
  Clock,
  Compass,
  Search,
} from "lucide-react";

/**
 * Mobile-first Scroll Reveal Component
 * Smoothly animates elements as they scroll into view
 */
function ScrollReveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(el);
        }
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out transform ${
        isVisible
          ? "opacity-100 translate-y-0 scale-100"
          : "opacity-0 translate-y-10 scale-[0.97]"
      } ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Live Countdown Timer to 11 Dec 2026, 09:00 AM IST
 */
function RoboxCountdown() {
  const [timeLeft, setTimeLeft] = useState<{
    phase: "UPCOMING" | "LIVE" | "COMPLETED";
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  }>({ phase: "UPCOMING", days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const tick = () => {
      const now = Date.now();
      const phase = getRoboxEventPhase(now);
      if (phase !== "UPCOMING") {
        setTimeLeft({ phase, days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      const diff = Math.max(0, ROBOX_SCHEDULE.EVENT_START_MS - now);
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setTimeLeft({ phase, days, hours, minutes, seconds });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  if (!mounted) {
    return (
      <div className="mx-auto inline-flex items-center space-x-2 rounded-2xl bg-slate-800/80 border border-slate-700/80 px-5 py-3 text-xs font-bold text-slate-300">
        <Clock className="h-4 w-4 text-amber-400 animate-pulse" />
        <span>11–12 December 2026 • SVCE Tirupati</span>
      </div>
    );
  }

  if (timeLeft.phase === "COMPLETED") {
    return (
      <div className="mx-auto inline-flex items-center space-x-2.5 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 px-5 py-3 text-xs sm:text-sm font-bold text-emerald-300 shadow-lg">
        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
        <span>ROBOX 2026 Completed • Event Report &amp; Gallery Coming Soon</span>
      </div>
    );
  }

  if (timeLeft.phase === "LIVE") {
    return (
      <div className="mx-auto inline-flex items-center space-x-2.5 rounded-2xl bg-amber-500/15 border border-amber-400/40 px-5 py-3 text-xs sm:text-sm font-bold text-amber-300 shadow-lg">
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400 animate-ping" />
        <span>ROBOX 2026 IS LIVE NOW • 11–12 December 2026</span>
      </div>
    );
  }

  const units = [
    { label: "Days", value: timeLeft.days },
    { label: "Hours", value: timeLeft.hours },
    { label: "Mins", value: timeLeft.minutes },
    { label: "Secs", value: timeLeft.seconds },
  ];

  return (
    <div className="mx-auto flex flex-col items-center gap-2 pt-1">
      <div className="text-[11px] font-bold uppercase tracking-widest text-amber-300/90 flex items-center gap-1.5">
        <Clock className="h-3.5 w-3.5 text-amber-400" />
        <span>Kickoff Countdown • 11 Dec 2026, 9:00 AM IST</span>
      </div>
      <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
        {units.map((u) => (
          <div
            key={u.label}
            className="min-w-[62px] sm:min-w-[74px] rounded-2xl border border-slate-700/90 bg-slate-900/90 px-3 py-2.5 text-center shadow-lg"
          >
            <div className="text-xl sm:text-2xl font-black font-mono text-white tabular-nums">
              {String(u.value).padStart(2, "0")}
            </div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {u.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RoboxViewClient({
  effectiveState = "UPI_MANUAL",
}: {
  effectiveState?: RoboxEffectiveState;
}) {
  const registerButtonLabel =
    effectiveState === "COMPLETED"
      ? "Event Completed — View Updates"
      : effectiveState === "OPENING_SOON"
      ? "Registrations Opening Soon"
      : effectiveState === "CLOSED"
      ? "Registrations Closed — Stay Tuned"
      : "Register Your Team";
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Site Header */}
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
            <ScrollReveal delay={0}>
              <div className="inline-flex flex-wrap items-center justify-center gap-2">
                <span className="rounded-full bg-amber-400/10 border border-amber-400/30 px-3.5 py-1 text-xs font-bold text-amber-300 uppercase tracking-widest shadow-sm">
                  Official Robotics Club Challenge
                </span>
                <span className="rounded-full bg-blue-500/10 border border-blue-500/30 px-3.5 py-1 text-xs font-semibold text-blue-300">
                  Beginner-Friendly
                </span>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={100}>
              <div className="w-full flex flex-col items-center justify-center space-y-2 sm:space-y-3">
                <div className="relative w-full max-w-4xl px-2 sm:px-4">
                  <img
                    src="/images/robox-logo.png"
                    alt="ROBOX"
                    className="w-full h-auto max-h-[240px] sm:max-h-[320px] lg:max-h-[400px] object-contain mx-auto drop-shadow-[0_0_40px_rgba(56,189,248,0.4)]"
                  />
                </div>
                <div className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-widest uppercase bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-200 bg-clip-text text-transparent drop-shadow-md">
                  2026
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={150}>
              <p className="mx-auto max-w-2xl text-sm sm:text-base md:text-lg text-slate-300 leading-relaxed">
                The flagship inter-branch robotics battleground at SVCE. Build your 4-wheel rover, conquer speed obstacles, navigate the checkpoint balloon maze, and face off in 1-on-1 robot soccer.
              </p>
            </ScrollReveal>

            {/* Countdown Timer */}
            <ScrollReveal delay={200}>
              <RoboxCountdown />
            </ScrollReveal>

            {/* Quick Info Strip */}
            <ScrollReveal delay={225}>
              <div className="mx-auto flex flex-wrap items-center justify-center gap-3 sm:gap-6 pt-2 text-xs sm:text-sm text-slate-300">
                <div className="flex items-center space-x-2 rounded-xl bg-slate-800/80 border border-slate-700/80 px-3.5 py-2 shadow-xs">
                  <Calendar className="h-4 w-4 text-amber-400 shrink-0" />
                  <span>11–12 December 2026</span>
                </div>

                <div className="flex items-center space-x-2 rounded-xl bg-slate-800/80 border border-slate-700/80 px-3.5 py-2 shadow-xs">
                  <MapPin className="h-4 w-4 text-blue-400 shrink-0" />
                  <span>Open Auditorium, SVCE Tirupati</span>
                </div>

                <div className="flex items-center space-x-2 rounded-xl bg-slate-800/80 border border-slate-700/80 px-3.5 py-2 shadow-xs">
                  <Users className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>1 to 3 Members / Team</span>
                </div>
              </div>
            </ScrollReveal>

            {/* Primary Action Buttons */}
            <ScrollReveal delay={250}>
              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/robox/registration"
                  className="w-full sm:w-auto inline-flex items-center justify-center space-x-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 px-9 py-4 text-sm sm:text-base font-black transition-all shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 cursor-pointer min-h-[52px]"
                >
                  <span>{registerButtonLabel}</span>
                  <ArrowRight className="h-5 w-5" />
                </Link>

                <a
                  href="#team-lookup"
                  className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 rounded-2xl border border-slate-700 bg-slate-800/80 hover:bg-slate-800 text-slate-100 px-6 py-4 text-xs sm:text-sm font-bold transition-all min-h-[52px]"
                >
                  <Search className="h-4 w-4 text-blue-400" />
                  <span>Check Team Confirmation</span>
                </a>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* =========================================================================
            EVENT STRUCTURE & ARENAS (Scroll Reveal by Card)
           ========================================================================= */}
        <section className="py-14 sm:py-20 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Section Header */}
          <ScrollReveal delay={0}>
            <div className="text-center space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
                Competition Arenas
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
                2 Days. 3 Arenas. Pure Robotics.
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
                All three arenas use manual robot control (wireless/wired). Designed to be beginner-friendly yet highly competitive.
              </p>
            </div>
          </ScrollReveal>

          {/* Arenas Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Day 1: Robo Rush */}
            <ScrollReveal delay={100} className="h-full">
              <div className="h-full rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xs hover:shadow-lg transition-all duration-300 relative overflow-hidden flex flex-col justify-between group hover:-translate-y-1">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px] px-3 py-1 uppercase tracking-wider">
                      Day 1 • 11 Dec
                    </span>
                    <span className="rounded-full bg-slate-100 text-slate-700 font-bold text-[10px] px-2.5 py-0.5">
                      FOUNDATION
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-900 group-hover:text-blue-600 transition-colors">
                      Robo Rush
                    </h3>
                    <p className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-emerald-600" />
                      Obstacle Time Trial Arena
                    </p>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    A 4-wheel robot car navigates an obstacle-filled track with tight curves, speed gates, and ramps. Teams clock the fastest time with penalties for collisions.
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 text-xs font-semibold text-emerald-700 flex items-center space-x-1.5">
                  <Zap className="h-4 w-4" />
                  <span>The core foundation event for all teams</span>
                </div>
              </div>
            </ScrollReveal>

            {/* Day 2 Track A: Robo Maze */}
            <ScrollReveal delay={200} className="h-full">
              <div className="h-full rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xs hover:shadow-lg transition-all duration-300 relative overflow-hidden flex flex-col justify-between group hover:-translate-y-1">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-blue-100 text-blue-800 font-bold text-[11px] px-3 py-1 uppercase tracking-wider">
                      Day 2 • 12 Dec
                    </span>
                    <span className="rounded-full bg-blue-50 text-blue-700 font-bold text-[10px] px-2.5 py-0.5 border border-blue-200">
                      ARENA A
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-900 group-hover:text-blue-600 transition-colors">
                      Robo Maze
                    </h3>
                    <p className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-1">
                      <Compass className="h-3.5 w-3.5 text-blue-600" />
                      Balloon Pop Labyrinth
                    </p>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Pilot your rover inside a complex maze to locate checkpoints and pop target balloons in sequential order. Fastest path execution and spatial control wins.
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 text-xs font-semibold text-blue-700 flex items-center space-x-1.5">
                  <Sparkles className="h-4 w-4" />
                  <span>Select during registration</span>
                </div>
              </div>
            </ScrollReveal>

            {/* Day 2 Track B: Robo Soccer */}
            <ScrollReveal delay={300} className="h-full">
              <div className="h-full rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xs hover:shadow-lg transition-all duration-300 relative overflow-hidden flex flex-col justify-between group hover:-translate-y-1">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-amber-100 text-amber-800 font-bold text-[11px] px-3 py-1 uppercase tracking-wider">
                      Day 2 • 12 Dec
                    </span>
                    <span className="rounded-full bg-amber-50 text-amber-700 font-bold text-[10px] px-2.5 py-0.5 border border-amber-200">
                      ARENA B
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-900 group-hover:text-amber-600 transition-colors">
                      Robo Soccer
                    </h3>
                    <p className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-1">
                      <Target className="h-3.5 w-3.5 text-amber-600" />
                      1-on-1 Head-to-Head Clash
                    </p>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Two bots enter an enclosed turf pitch. Attack, defend, tackle, and score goals in direct elimination matches. The bot with highest goals advances to finals.
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 text-xs font-semibold text-amber-700 flex items-center space-x-1.5">
                  <Flame className="h-4 w-4" />
                  <span>Select during registration</span>
                </div>
              </div>
            </ScrollReveal>
          </div>

          {/* Pricing & Structure Matrix (Scroll Reveal) */}
          <ScrollReveal delay={150}>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs hover:shadow-md transition-shadow">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-xl">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-amber-600">
                    Transparent Team Fees
                  </span>
                  <h3 className="text-lg sm:text-2xl font-black text-slate-900">
                    Affordable Per-Team Pricing
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    The entry fee is charged <strong>per team</strong> (1 to 3 members), not per individual. Teams picking all three arenas pay only ₹{ROBOX_PRICING.UPGRADE_DIFFERENCE} extra!
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-4 shrink-0">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center">
                    <div className="text-[11px] font-bold text-slate-500 uppercase">2 Arenas</div>
                    <div className="text-2xl sm:text-3xl font-black text-slate-900">
                      ₹{ROBOX_PRICING.BASE_FEE_SINGLE_DAY2}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">Robo Rush + Maze OR Soccer</div>
                  </div>

                  <div className="rounded-2xl border-2 border-amber-400 bg-amber-50/50 p-4 text-center ring-2 ring-amber-300/30">
                    <div className="text-[11px] font-bold text-amber-700 uppercase">All 3 Arenas</div>
                    <div className="text-2xl sm:text-3xl font-black text-slate-900">
                      ₹{ROBOX_PRICING.BASE_FEE_BOTH_DAY2}
                    </div>
                    <div className="text-[10px] text-amber-800 font-semibold mt-0.5">Rush + Maze + Soccer</div>
                  </div>
                </div>
              </div>

              {/* Member Cashback Banner */}
              <div className="mt-6 rounded-2xl bg-amber-50 border border-amber-200/80 p-4 flex items-start space-x-3">
                <Award className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-900 leading-relaxed">
                  <strong>Robotics Club Members:</strong> You will be given a{" "}
                  <strong>₹{ROBOX_PRICING.MEMBER_CASHBACK} cashback</strong> at the Robotics Club desk on competition day upon physical verification of your membership card/ID.
                </p>
              </div>
            </div>
          </ScrollReveal>

          {/* Rules & Eligibility Cards (Scroll Reveal) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <ScrollReveal delay={100}>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-1.5 shadow-xs hover:border-slate-300 transition-colors h-full">
                <div className="font-bold text-slate-900 text-sm">Team Formation</div>
                <div className="text-slate-600 leading-relaxed">
                  Min 1, Max 3 members. Cross-branch and cross-year teams from all departments are fully allowed.
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={200}>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-1.5 shadow-xs hover:border-slate-300 transition-colors h-full">
                <div className="font-bold text-slate-900 text-sm">Multi-Team Participation</div>
                <div className="text-slate-600 leading-relaxed">
                  A student can participate in multiple teams across different categories with different rovers.
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={300}>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-1.5 shadow-xs hover:border-slate-300 transition-colors h-full">
                <div className="font-bold text-slate-900 text-sm">Control Mechanism</div>
                <div className="text-slate-600 leading-relaxed">
                  Manual robot control (wireless Bluetooth/Wi-Fi or wired tether). Detailed bot dimensions in official rulebook.
                </div>
              </div>
            </ScrollReveal>
          </div>

          {/* Search Team Confirmation Section */}
          <ScrollReveal delay={100}>
            <RoboxTeamLookup />
          </ScrollReveal>

          {/* Bottom Register Prompt */}
          <ScrollReveal delay={100}>
            <div className="rounded-3xl bg-slate-900 text-white p-8 sm:p-10 text-center space-y-4 shadow-xl">
              <h3 className="text-xl sm:text-3xl font-black tracking-tight">
                {effectiveState === "COMPLETED"
                  ? "ROBOX 2026 Has Been Completed!"
                  : "Ready to battle in ROBOX 2026?"}
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
                {effectiveState === "COMPLETED"
                  ? "Thank you to every competing team! Event reports, winners, and photo gallery updates will be posted soon."
                  : "Slot your team today. Test your driving skills, battle for trophies, and celebrate robotics at SVCE."}
              </p>
              <div className="pt-2">
                <Link
                  href="/robox/registration"
                  className="inline-flex items-center space-x-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-7 py-3.5 text-xs sm:text-sm transition-all shadow-md hover:scale-105 active:scale-95 cursor-pointer min-h-[48px]"
                >
                  <span>
                    {effectiveState === "COMPLETED"
                      ? "View Completion Updates"
                      : registerButtonLabel}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </section>
      </main>

      {/* Site Footer */}
      <PublicFooter />
    </div>
  );
}
