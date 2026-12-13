"use client";

import { useState, useRef } from "react";
import { PublicHeader } from "@/components/public/public-header";
import { PublicFooter } from "@/components/public/public-footer";
import { RoboxTeamLookup } from "@/components/robox/robox-team-lookup";
import { RoboxPhotoShowcase } from "@/components/robox/robox-photo-showcase";
import { RoboxSoccerBracket } from "@/components/robox/robox-soccer-bracket";
import {
  ROBOX_EVENTS_META,
  ROBOX_TEAMS,
  RoboxEventKey,
  RoboxRankedEntry,
} from "@/data/robox-results";
import {
  Trophy,
  Medal,
  Zap,
  Compass,
  Flame,
  Calendar,
  MapPin,
  Users,
  Search,
  ChevronDown,
  ChevronUp,
  Clock,
  CheckCircle2,
  Award,
  ArrowDown,
} from "lucide-react";

const EVENT_TABS: Array<{
  key: RoboxEventKey;
  label: string;
  dayTag: string;
  icon: typeof Zap;
  activeClass: string;
}> = [
  {
    key: "robo_rush",
    label: "Robo Rush",
    dayTag: "Day 1 • 11 Dec",
    icon: Zap,
    activeClass: "bg-emerald-600 text-white shadow-md shadow-emerald-600/20",
  },
  {
    key: "robo_maze",
    label: "Robo Maze",
    dayTag: "Day 2 • 12 Dec",
    icon: Compass,
    activeClass: "bg-blue-600 text-white shadow-md shadow-blue-600/20",
  },
  {
    key: "robo_soccer",
    label: "Robo Soccer",
    dayTag: "Day 2 • 12 Dec",
    icon: Flame,
    activeClass: "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/25",
  },
];

function ExpandableTeamRow({
  entry,
  isExpanded,
  onToggle,
  metricLabel,
}: {
  entry: RoboxRankedEntry;
  isExpanded: boolean;
  onToggle: () => void;
  metricLabel: string;
}) {
  const team = ROBOX_TEAMS[entry.teamId];
  if (!team) return null;

  const isWinner = entry.rank === 1;
  const isRunner = entry.rank === 2;
  const isThird = entry.rank === 3;

  const rankBadge = () => {
    if (isWinner) {
      return (
        <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-amber-400 text-slate-950 font-black text-sm shadow-sm shrink-0">
          🥇
        </div>
      );
    }
    if (isRunner) {
      return (
        <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-slate-200 text-slate-900 font-black text-sm shadow-xs shrink-0">
          🥈
        </div>
      );
    }
    if (isThird) {
      return (
        <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-orange-100 text-orange-800 border border-orange-200 font-black text-sm shrink-0">
          🥉
        </div>
      );
    }
    if (entry.rank !== null) {
      return (
        <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 font-extrabold text-xs sm:text-sm shrink-0">
          #{entry.rank}
        </div>
      );
    }
    return (
      <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-400 font-bold text-xs shrink-0">
        —
      </div>
    );
  };

  return (
    <div
      className={`rounded-2xl border transition-all overflow-hidden ${
        isWinner
          ? "border-amber-300 bg-gradient-to-r from-amber-50/70 via-white to-white shadow-sm"
          : isRunner
          ? "border-slate-300 bg-gradient-to-r from-slate-50 via-white to-white shadow-xs"
          : isExpanded
          ? "border-blue-300 bg-white shadow-sm"
          : "border-slate-200 bg-white hover:border-slate-300"
      }`}
    >
      {/* Clickable Header Row */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isExpanded}
        className="w-full px-3.5 py-3 sm:px-5 sm:py-3.5 flex items-center justify-between gap-3 text-left transition-colors hover:bg-slate-50/60"
      >
        <div className="flex items-center gap-3 min-w-0">
          {rankBadge()}

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
                {team.teamName}
              </span>
              <span className="rounded-md bg-slate-100 border border-slate-200 px-1.5 py-0.5 text-[10px] font-mono font-bold text-slate-600 shrink-0">
                #{team.id}
              </span>
              {isWinner && (
                <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-slate-950">
                  Winner
                </span>
              )}
              {isRunner && (
                <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
                  Runner-Up
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
              <span>
                {team.members.length} {team.members.length === 1 ? "Member" : "Members"}
              </span>
              <span>•</span>
              <span className="text-blue-600 font-semibold">
                {isExpanded ? "Hide Roster" : "Tap to view members"}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Final Timing / Outcome + Dropdown Arrow */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <div className="text-right">
            {entry.status === "RANKED" ? (
              entry.finalTiming ? (
                <>
                  <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                    {metricLabel}
                  </div>
                  <div
                    className={`font-mono text-sm sm:text-base font-black ${
                      isWinner
                        ? "text-amber-700"
                        : isRunner
                        ? "text-slate-800"
                        : "text-blue-700"
                    }`}
                  >
                    {entry.finalTiming}
                  </div>
                </>
              ) : (
                <span
                  className={`inline-block rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                    isWinner
                      ? "bg-amber-100 text-amber-900"
                      : isRunner
                      ? "bg-slate-200 text-slate-800"
                      : isThird
                      ? "bg-orange-50 text-orange-800"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {entry.achievementLabel}
                </span>
              )
            ) : entry.status === "NOT_COMPLETED" ? (
              <span className="inline-block rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500">
                Not Completed
              </span>
            ) : (
              <span className="inline-block rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-400">
                Did Not Participate
              </span>
            )}
          </div>

          <div
            className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-colors ${
              isExpanded
                ? "border-blue-200 bg-blue-50 text-blue-600"
                : "border-slate-200 bg-slate-50 text-slate-400"
            }`}
          >
            {isExpanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </div>
        </div>
      </button>

      {/* Expandable Member Dropdown (Strictly Names & Roll Numbers — NO Mobile Numbers) */}
      {isExpanded && (
        <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-3.5 sm:px-5 animate-in fade-in duration-150">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            Official Team Roster — {team.teamName}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {team.members.map((m, idx) => (
              <div
                key={`${team.id}-${idx}`}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs"
              >
                <span className="font-bold text-slate-800 truncate">
                  {idx + 1}. {m.name}
                </span>
                <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
                  {m.roll}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function RoboxPostEventReport() {
  const [activeEvent, setActiveEvent] = useState<RoboxEventKey>("robo_rush");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedTeams, setExpandedTeams] = useState<Record<string, boolean>>({});
  const leaderboardRef = useRef<HTMLElement>(null);

  const eventMeta = ROBOX_EVENTS_META[activeEvent];
  const winnerEntry = eventMeta.entries.find((e) => e.rank === 1);
  const runnerEntry = eventMeta.entries.find((e) => e.rank === 2);
  const winnerTeam = winnerEntry ? ROBOX_TEAMS[winnerEntry.teamId] : null;
  const runnerTeam = runnerEntry ? ROBOX_TEAMS[runnerEntry.teamId] : null;

  const toggleTeam = (teamId: string) => {
    setExpandedTeams((prev) => ({
      ...prev,
      [teamId]: !prev[teamId],
    }));
  };

  const handleSelectEvent = (key: RoboxEventKey) => {
    setActiveEvent(key);
    setSearchQuery("");
    if (leaderboardRef.current) {
      const y =
        leaderboardRef.current.getBoundingClientRect().top + window.scrollY - 76;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    }
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredEntries = eventMeta.entries.filter((entry) => {
    if (!q) return true;
    const team = ROBOX_TEAMS[entry.teamId];
    if (!team) return false;
    return (
      team.teamName.toLowerCase().includes(q) ||
      team.id.toLowerCase().includes(q) ||
      team.members.some(
        (m) =>
          m.name.toLowerCase().includes(q) || m.roll.toLowerCase().includes(q)
      )
    );
  });

  const allExpanded =
    filteredEntries.length > 0 &&
    filteredEntries.every((e) => Boolean(expandedTeams[e.teamId]));

  const toggleAllVisible = () => {
    const nextState = !allExpanded;
    const updated: Record<string, boolean> = { ...expandedTeams };
    filteredEntries.forEach((e) => {
      updated[e.teamId] = nextState;
    });
    setExpandedTeams(updated);
  };

  const rushWinner = ROBOX_TEAMS[ROBOX_EVENTS_META.robo_rush.entries[0].teamId];
  const rushRunner = ROBOX_TEAMS[ROBOX_EVENTS_META.robo_rush.entries[1].teamId];
  const mazeWinner = ROBOX_TEAMS[ROBOX_EVENTS_META.robo_maze.entries[0].teamId];
  const mazeRunner = ROBOX_TEAMS[ROBOX_EVENTS_META.robo_maze.entries[1].teamId];
  const soccerWinner = ROBOX_TEAMS[ROBOX_EVENTS_META.robo_soccer.entries[0].teamId];
  const soccerRunner = ROBOX_TEAMS[ROBOX_EVENTS_META.robo_soccer.entries[1].teamId];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900">
      <PublicHeader />

      <main className="flex-1">
        {/* =========================================================================
            POST-EVENT REPORT HERO
           ========================================================================= */}
        <section className="relative overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-900 text-white py-12 sm:py-18 lg:py-20 border-b border-slate-800">
          <div className="absolute left-1/2 top-0 -translate-x-1/2 h-[320px] w-[580px] rounded-full bg-blue-600/15 blur-[120px] pointer-events-none" />
          <div className="absolute right-0 top-1/3 h-[240px] w-[380px] rounded-full bg-amber-500/15 blur-[100px] pointer-events-none" />

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 text-center space-y-6">
            <div className="inline-flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 px-3.5 py-1 text-xs font-bold text-emerald-300 uppercase tracking-widest">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Official Post-Event Report &amp; Standings
              </span>
              <span className="rounded-full bg-amber-400/15 border border-amber-400/30 px-3.5 py-1 text-xs font-bold text-amber-300">
                11–12 December 2026
              </span>
            </div>

            <div className="w-full flex flex-col items-center justify-center space-y-2">
              <div className="relative w-full max-w-3xl px-2">
                <img
                  src="/images/robox-logo.png"
                  alt="ROBOX"
                  className="w-full h-auto max-h-[190px] sm:max-h-[250px] lg:max-h-[300px] object-contain mx-auto drop-shadow-[0_0_40px_rgba(56,189,248,0.4)]"
                />
              </div>
              <div className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-widest uppercase bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-200 bg-clip-text text-transparent">
                2026 • RESULTS &amp; HIGHLIGHTS
              </div>
            </div>

            <p className="mx-auto max-w-2xl text-xs sm:text-sm md:text-base text-slate-300 leading-relaxed">
              Two days of high-speed obstacle runs, precision maze navigation, and head-to-head robot soccer at SVCE Tirupati. Explore official verified timings, knockout brackets, and champions below.
            </p>

            {/* Quick Summary Metrics */}
            <div className="mx-auto flex flex-wrap items-center justify-center gap-2.5 sm:gap-4 text-xs text-slate-200">
              <div className="flex items-center gap-2 rounded-xl bg-slate-800/80 border border-slate-700/80 px-3.5 py-2">
                <Calendar className="h-4 w-4 text-amber-400 shrink-0" />
                <span>11–12 Dec 2026</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-slate-800/80 border border-slate-700/80 px-3.5 py-2">
                <MapPin className="h-4 w-4 text-blue-400 shrink-0" />
                <span>SVCE Open Auditorium</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-slate-800/80 border border-slate-700/80 px-3.5 py-2">
                <Users className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>20 Verified Teams</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-slate-800/80 border border-slate-700/80 px-3.5 py-2">
                <Trophy className="h-4 w-4 text-amber-300 shrink-0" />
                <span>3 Competitive Arenas</span>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href="#leaderboards"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 px-8 py-3.5 text-sm font-black shadow-xl transition-all hover:scale-[1.03]"
              >
                <Trophy className="h-4 w-4" />
                <span>Explore Event Rankings</span>
                <ArrowDown className="h-4 w-4" />
              </a>
              <a
                href="#team-lookup"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-700 bg-slate-800/80 hover:bg-slate-800 text-slate-100 px-6 py-3.5 text-xs sm:text-sm font-bold transition-colors"
              >
                <Search className="h-4 w-4 text-blue-400" />
                <span>Verify Team Pass</span>
              </a>
            </div>
          </div>
        </section>

        {/* =========================================================================
            HALL OF CHAMPIONS — ALL 3 EVENTS WINNER & RUNNER-UP AT A GLANCE
           ========================================================================= */}
        <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 space-y-6">
          <div className="text-center space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-widest text-amber-600">
              Hall of Champions
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Winners &amp; Runners-Up
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Tap any event podium card to jump directly into its full standings and team rosters.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {/* Robo Rush Champion Card */}
            <button
              type="button"
              onClick={() => handleSelectEvent("robo_rush")}
              className="text-left rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs hover:shadow-lg hover:border-emerald-300 transition-all group space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-emerald-100 text-emerald-800 px-3 py-1 text-[11px] font-bold uppercase">
                  Day 1 • 11 Dec
                </span>
                <Zap className="h-4 w-4 text-emerald-600" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900 group-hover:text-emerald-700 transition-colors">
                  Robo Rush
                </h3>
                <p className="text-[11px] text-slate-500">Obstacle Time Trial • 20 Teams</p>
              </div>
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between rounded-xl bg-amber-50 border border-amber-200 px-3 py-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span>🥇</span>
                    <span className="text-xs font-black text-slate-900 truncate">
                      {rushWinner.teamName}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-black text-amber-800 shrink-0">
                    4m 35s
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200 px-3 py-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span>🥈</span>
                    <span className="text-xs font-bold text-slate-800 truncate">
                      {rushRunner.teamName}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-bold text-slate-700 shrink-0">
                    6m 02s
                  </span>
                </div>
              </div>
            </button>

            {/* Robo Maze Champion Card */}
            <button
              type="button"
              onClick={() => handleSelectEvent("robo_maze")}
              className="text-left rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs hover:shadow-lg hover:border-blue-300 transition-all group space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-blue-100 text-blue-800 px-3 py-1 text-[11px] font-bold uppercase">
                  Day 2 • 12 Dec
                </span>
                <Compass className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900 group-hover:text-blue-700 transition-colors">
                  Robo Maze
                </h3>
                <p className="text-[11px] text-slate-500">Balloon Labyrinth • 19 Teams</p>
              </div>
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between rounded-xl bg-amber-50 border border-amber-200 px-3 py-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span>🥇</span>
                    <span className="text-xs font-black text-slate-900 truncate">
                      {mazeWinner.teamName}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-black text-amber-800 shrink-0">
                    3m 22s
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200 px-3 py-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span>🥈</span>
                    <span className="text-xs font-bold text-slate-800 truncate">
                      {mazeRunner.teamName}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-bold text-slate-700 shrink-0">
                    3m 57s
                  </span>
                </div>
              </div>
            </button>

            {/* Robo Soccer Champion Card */}
            <button
              type="button"
              onClick={() => handleSelectEvent("robo_soccer")}
              className="text-left rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs hover:shadow-lg hover:border-amber-400 transition-all group space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-amber-100 text-amber-800 px-3 py-1 text-[11px] font-bold uppercase">
                  Day 2 • 12 Dec
                </span>
                <Flame className="h-4 w-4 text-amber-600" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900 group-hover:text-amber-700 transition-colors">
                  Robo Soccer
                </h3>
                <p className="text-[11px] text-slate-500">14-Match Knockout • 14 Teams</p>
              </div>
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between rounded-xl bg-amber-50 border border-amber-200 px-3 py-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span>🥇</span>
                    <span className="text-xs font-black text-slate-900 truncate">
                      {soccerWinner.teamName}
                    </span>
                  </div>
                  <span className="text-[11px] font-black text-amber-800 shrink-0">
                    Champion
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200 px-3 py-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span>🥈</span>
                    <span className="text-xs font-bold text-slate-800 truncate">
                      {soccerRunner.teamName}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-700 shrink-0">
                    Runner-Up
                  </span>
                </div>
              </div>
            </button>
          </div>
        </section>

        {/* =========================================================================
            RESERVED RIGHT-TO-LEFT EVENT PHOTO SLIDER & GALLERY SLOT
            (Dormant until event images are added to ROBOX_EVENT_GALLERY)
           ========================================================================= */}
        <RoboxPhotoShowcase />

        {/* =========================================================================
            INTERACTIVE EVENT LEADERBOARDS & ROBO SOCCER BRACKET FLOW
           ========================================================================= */}
        <section
          ref={leaderboardRef}
          id="leaderboards"
          className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8 scroll-mt-20"
        >
          {/* Sticky-feeling Mobile-First Event Selector Tabs */}
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-widest text-blue-600">
                Verified Event Standings
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Select Event Leaderboard
              </h2>
            </div>

            <div className="w-full max-w-2xl grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
              {EVENT_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeEvent === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setActiveEvent(tab.key);
                      setSearchQuery("");
                    }}
                    className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 rounded-xl px-2.5 py-2.5 sm:px-4 sm:py-3 transition-all ${
                      isActive
                        ? tab.activeClass
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <div className="text-center sm:text-left leading-tight">
                      <div className="text-xs sm:text-sm font-black">{tab.label}</div>
                      <div
                        className={`text-[9px] sm:text-[10px] font-semibold ${
                          isActive ? "opacity-90" : "text-slate-400"
                        }`}
                      >
                        {tab.dayTag}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Event Description + Winner & Runner-Up Spotlight Podium */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-400">
                    {eventMeta.arenaBadge}
                  </span>
                  <span className="text-xs font-bold text-slate-500">
                    {eventMeta.dateLabel}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                  {eventMeta.title} — Official Standings
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">{eventMeta.description}</p>
              </div>
            </div>

            {/* Podium Spotlight: Winner & Runner-Up */}
            {winnerTeam && runnerTeam && winnerEntry && runnerEntry && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 1st Place Winner */}
                <div className="rounded-2xl border-2 border-amber-400 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-900 text-white p-5 space-y-3 shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-slate-950">
                      <Trophy className="h-3.5 w-3.5" />
                      <span>1st Place • Winner</span>
                    </span>
                    <span className="font-mono text-xs font-bold text-amber-300">
                      Team #{winnerTeam.id}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="text-2xl font-black text-white tracking-tight">
                      {winnerTeam.teamName}
                    </h4>
                    <span className="font-mono text-lg font-black text-amber-400">
                      {winnerEntry.finalTiming || "Champion"}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-800 space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Winning Squad
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {winnerTeam.members.map((m, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 border border-slate-700 px-2.5 py-1 text-[11px] text-slate-100"
                        >
                          <span className="font-bold">{m.name}</span>
                          <span className="font-mono text-[10px] text-amber-300">
                            {m.roll}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 2nd Place Runner-Up */}
                <div className="rounded-2xl border-2 border-slate-300 bg-gradient-to-br from-slate-50 via-white to-slate-50 text-slate-900 p-5 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-white">
                      <Medal className="h-3.5 w-3.5 text-slate-200" />
                      <span>2nd Place • Runner-Up</span>
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-500">
                      Team #{runnerTeam.id}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="text-2xl font-black text-slate-900 tracking-tight">
                      {runnerTeam.teamName}
                    </h4>
                    <span className="font-mono text-lg font-black text-blue-700">
                      {runnerEntry.finalTiming || "Finalist"}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-200 space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Runner-Up Squad
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {runnerTeam.members.map((m, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 border border-slate-200 px-2.5 py-1 text-[11px] text-slate-800"
                        >
                          <span className="font-bold">{m.name}</span>
                          <span className="font-mono text-[10px] text-slate-500">
                            {m.roll}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ROBO SOCCER ONLY: Full 14-Match Knockout Bracket Flowchart BEFORE Rankings */}
          {activeEvent === "robo_soccer" && <RoboxSoccerBracket />}

          {/* Full Event Leaderboard with Clickable Team Dropdowns */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
                  <Award className="h-5 w-5 text-blue-600" />
                  <span>{eventMeta.title} Full Rankings</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tap any team name to view member names and roll numbers.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Find team, ID, or roll no..."
                    className="w-full sm:w-56 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
                <button
                  type="button"
                  onClick={toggleAllVisible}
                  className="rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700 transition-colors shrink-0"
                >
                  {allExpanded ? "Collapse All" : "Expand All Rosters"}
                </button>
              </div>
            </div>

            {filteredEntries.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-500">
                No teams match &ldquo;{searchQuery}&rdquo; in {eventMeta.title}.
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredEntries.map((entry) => (
                  <ExpandableTeamRow
                    key={`${activeEvent}-${entry.teamId}`}
                    entry={entry}
                    isExpanded={Boolean(expandedTeams[entry.teamId])}
                    onToggle={() => toggleTeam(entry.teamId)}
                    metricLabel={eventMeta.metricLabel}
                  />
                ))}
              </div>
            )}

            {activeEvent !== "robo_soccer" && (
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 pt-1">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                <span>
                  Rankings reflect verified Best-of-2 official final timings recorded on {eventMeta.dateLabel}.
                </span>
              </div>
            )}
          </div>
        </section>

        {/* =========================================================================
            TEAM CODE CONFIRMATION & PASS DOWNLOAD LOOKUP
           ========================================================================= */}
        <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pb-16">
          <RoboxTeamLookup />
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
