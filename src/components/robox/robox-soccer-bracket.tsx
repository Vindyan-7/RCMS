"use client";

import { useState } from "react";
import { Trophy, GitBranch, ArrowDown, ArrowUp, ChevronRight, Sparkles, X } from "lucide-react";
import { ROBO_SOCCER_BRACKET, ROBOX_TEAMS, RoboxSoccerMatch } from "@/data/robox-results";

interface MatchCardProps {
  match: RoboxSoccerMatch;
  highlightedTeamId: string | null;
  onSelectTeam: (teamId: string) => void;
}

function BracketMatchCard({
  match,
  highlightedTeamId,
  onSelectTeam,
}: MatchCardProps) {
  const team1 = ROBOX_TEAMS[match.team1Id];
  const team2 = ROBOX_TEAMS[match.team2Id];
  const isT1Winner = match.winnerId === match.team1Id;
  const isT2Winner = match.winnerId === match.team2Id;
  const isFinal = match.round === "Final";

  const involvesHighlighted =
    highlightedTeamId &&
    (match.team1Id === highlightedTeamId || match.team2Id === highlightedTeamId);

  const renderSlot = (
    teamId: string,
    name: string,
    isWinner: boolean
  ) => {
    const isHighlighted = highlightedTeamId === teamId;
    return (
      <button
        type="button"
        onClick={() => onSelectTeam(teamId)}
        className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition-all border ${
          isHighlighted
            ? "bg-amber-400/20 border-amber-400 text-slate-950 ring-2 ring-amber-400/40"
            : isWinner
            ? isFinal
              ? "bg-amber-50 border-amber-300 text-slate-950 font-bold"
              : "bg-emerald-50/80 border-emerald-200 text-slate-900 font-bold"
            : "bg-slate-50/80 border-slate-200/80 text-slate-500"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-mono font-bold ${
              isWinner
                ? isFinal
                  ? "bg-amber-400 text-slate-950"
                  : "bg-emerald-600 text-white"
                : "bg-slate-200 text-slate-600"
            }`}
          >
            {teamId}
          </span>
          <span
            className={`text-xs truncate ${
              isWinner ? "font-extrabold text-slate-900" : "line-through decoration-slate-300"
            }`}
          >
            {name}
          </span>
        </div>

        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wider ${
            isWinner
              ? isFinal
                ? "bg-amber-400 text-slate-950"
                : "bg-emerald-100 text-emerald-800"
              : "bg-slate-100 text-slate-400"
          }`}
        >
          {isWinner ? (isFinal ? "🏆 Champion" : "Won →") : "Out"}
        </span>
      </button>
    );
  };

  return (
    <div
      className={`rounded-2xl border bg-white p-3 space-y-2 transition-all ${
        involvesHighlighted
          ? "border-amber-400 shadow-lg ring-2 ring-amber-300/40"
          : isFinal
          ? "border-amber-300 shadow-md bg-gradient-to-b from-amber-50/40 to-white"
          : "border-slate-200 shadow-xs"
      }`}
    >
      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 px-0.5">
        <span className="flex items-center gap-1">
          <span className="text-slate-600">Match #{match.matchNo}</span>
          {match.note && (
            <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[9px] text-blue-700 normal-case font-semibold">
              {match.note}
            </span>
          )}
        </span>
        <span className={isFinal ? "text-amber-600" : "text-slate-400"}>
          {match.round}
        </span>
      </div>

      <div className="space-y-1.5">
        {renderSlot(match.team1Id, team1?.teamName || match.team1Id, isT1Winner)}
        <div className="flex items-center justify-center text-[9px] font-black uppercase tracking-widest text-slate-400">
          vs
        </div>
        {renderSlot(match.team2Id, team2?.teamName || match.team2Id, isT2Winner)}
      </div>
    </div>
  );
}

export function RoboxSoccerBracket() {
  // Default: "WINNER_TO_HEATS" so viewers see the Champion at the top down to First Round heats
  const [direction, setDirection] = useState<"WINNER_TO_HEATS" | "HEATS_TO_WINNER">(
    "WINNER_TO_HEATS"
  );
  const [highlightedTeamId, setHighlightedTeamId] = useState<string | null>(null);

  const roundsOrder: Array<{
    key: RoboxSoccerMatch["round"];
    label: string;
    subtitle: string;
    badgeColor: string;
  }> = [
    {
      key: "Final",
      label: "Grand Final",
      subtitle: "Match 14 • Title Clash",
      badgeColor: "bg-amber-400 text-slate-950",
    },
    {
      key: "Semi-Finals",
      label: "Semi-Finals",
      subtitle: "Matches 12–13 • Top 4",
      badgeColor: "bg-blue-600 text-white",
    },
    {
      key: "Second Round",
      label: "Round 2 • Quarter-Finals",
      subtitle: "Matches 8–11 • Top 8",
      badgeColor: "bg-indigo-600 text-white",
    },
    {
      key: "First Round",
      label: "First Round • Opening Heats",
      subtitle: "Matches 1–7 • 14 Teams Face-Off",
      badgeColor: "bg-slate-800 text-white",
    },
  ];

  const orderedRounds =
    direction === "WINNER_TO_HEATS" ? roundsOrder : [...roundsOrder].reverse();

  const toggleTeamHighlight = (teamId: string) => {
    setHighlightedTeamId((prev) => (prev === teamId ? null : teamId));
  };

  const highlightedTeam = highlightedTeamId ? ROBOX_TEAMS[highlightedTeamId] : null;

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header & Direction Toggle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-blue-600">
            <GitBranch className="h-3.5 w-3.5" />
            <span>14-Match Knockout Hierarchy Flowchart</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Robo Soccer Tournament Bracket
          </h3>
          <p className="text-xs text-slate-600">
            Trace every face-off, elimination, and advancement. Tap any team to highlight their complete tournament path!
          </p>
        </div>

        {/* Toggle Winner -> Heats vs Heats -> Winner */}
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 self-start md:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setDirection("WINNER_TO_HEATS")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-all ${
              direction === "WINNER_TO_HEATS"
                ? "bg-white text-slate-950 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Trophy className="h-3.5 w-3.5 text-amber-500" />
            <span>Winner → Heats</span>
          </button>
          <button
            type="button"
            onClick={() => setDirection("HEATS_TO_WINNER")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-all ${
              direction === "HEATS_TO_WINNER"
                ? "bg-white text-slate-950 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <ChevronRight className="h-3.5 w-3.5 text-blue-600" />
            <span>Heats → Final</span>
          </button>
        </div>
      </div>

      {/* Active Highlight Pill */}
      {highlightedTeam && (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-amber-950">
            <Sparkles className="h-4 w-4 text-amber-600 shrink-0" />
            <span>
              Tracing path for{" "}
              <strong>
                {highlightedTeam.teamName} ({highlightedTeam.id})
              </strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setHighlightedTeamId(null)}
            className="inline-flex items-center gap-1 rounded-lg bg-white border border-amber-200 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-amber-100"
          >
            <X className="h-3 w-3" />
            <span>Clear</span>
          </button>
        </div>
      )}

      {/* Champion Banner at Top when WINNER_TO_HEATS */}
      {direction === "WINNER_TO_HEATS" && (
        <div className="rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-amber-400/50 p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-white shadow-md">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400 text-slate-950 shadow-lg shrink-0">
              <Trophy className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-300">
                🏆 Robo Soccer Undefeated Champion (4-0)
              </span>
              <h4 className="text-lg sm:text-xl font-black text-white">
                MECHVION <span className="font-mono text-amber-400 text-sm">(#1101)</span>
              </h4>
            </div>
          </div>
          <button
            type="button"
            onClick={() => toggleTeamHighlight("1101")}
            className="rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 px-4 py-2 text-xs font-extrabold transition-colors shrink-0"
          >
            {highlightedTeamId === "1101" ? "Path Highlighted ✓" : "Trace Champion Run"}
          </button>
        </div>
      )}

      {/* Tiered Bracket Flow (Clean on Mobile Vertical Stack + Multi-Col Grid on Desktop) */}
      <div className="space-y-4">
        {orderedRounds.map((roundMeta, idx) => {
          const matches = ROBO_SOCCER_BRACKET.filter(
            (m) => m.round === roundMeta.key
          );
          const isLastSection = idx === orderedRounds.length - 1;

          const gridColsClass =
            matches.length === 1
              ? "grid-cols-1 max-w-md mx-auto"
              : matches.length === 2
              ? "grid-cols-1 sm:grid-cols-2 max-w-3xl mx-auto"
              : matches.length === 4
              ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
              : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

          return (
            <div key={roundMeta.key} className="space-y-3">
              {/* Round Tier Header */}
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-black uppercase tracking-wider ${roundMeta.badgeColor}`}
                    >
                      {roundMeta.label}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      {roundMeta.subtitle}
                    </span>
                  </div>
                </div>

                <div className={`grid gap-3 ${gridColsClass}`}>
                  {matches.map((match) => (
                    <BracketMatchCard
                      key={match.matchNo}
                      match={match}
                      highlightedTeamId={highlightedTeamId}
                      onSelectTeam={toggleTeamHighlight}
                    />
                  ))}
                </div>
              </div>

              {/* Flow Connector Arrow Between Tiers */}
              {!isLastSection && (
                <div className="flex flex-col items-center justify-center py-0.5 text-slate-400">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 shadow-2xs">
                    {direction === "WINNER_TO_HEATS" ? (
                      <>
                        <ArrowUp className="h-3 w-3 text-emerald-600" />
                        <span>Qualified From Below</span>
                      </>
                    ) : (
                      <>
                        <ArrowDown className="h-3 w-3 text-emerald-600" />
                        <span>Winners Advance</span>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
