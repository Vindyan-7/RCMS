"use client";

import { useState, useTransition } from "react";
import {
  Users,
  Search,
  CheckCircle2,
  AlertCircle,
  Clock,
  Download,
  Flame,
  Award,
  RefreshCw,
  Phone,
  Mail,
  Zap,
  Check,
  X,
} from "lucide-react";
import {
  RoboxAdminRegistration,
  toggleRoboxCashbackAction,
  updateRoboxPaymentStatusAction,
} from "@/actions/robox/robox-admin.actions";

interface RoboxAdminClientProps {
  initialRegistrations: RoboxAdminRegistration[];
  initialStats: {
    totalTeams: number;
    paidTeams: number;
    pendingTeams: number;
    totalAmountCollected: number;
    cashbackClaimedCount: number;
    roboMazeCount: number;
    roboSoccerCount: number;
    bothTracksCount: number;
  };
  tableWarning?: string;
}

export function RoboxAdminClient({
  initialRegistrations,
  initialStats,
  tableWarning,
}: RoboxAdminClientProps) {
  const [registrations, setRegistrations] = useState(initialRegistrations);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTrack, setFilterTrack] = useState<"ALL" | "ROBO_MAZE" | "ROBO_SOCCER" | "BOTH">("ALL");
  const [filterPayment, setFilterPayment] = useState<"ALL" | "PAID" | "PENDING">("ALL");
  const [isPending, startTransition] = useTransition();

  const filtered = registrations.filter((reg) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      reg.teamName.toLowerCase().includes(q) ||
      reg.teamCode.toLowerCase().includes(q) ||
      reg.member1Name.toLowerCase().includes(q) ||
      reg.member1Roll.toLowerCase().includes(q) ||
      (reg.member2Name && reg.member2Name.toLowerCase().includes(q)) ||
      (reg.member3Name && reg.member3Name.toLowerCase().includes(q)) ||
      reg.primaryPhone.includes(q);

    if (!matchesSearch) return false;

    if (filterPayment !== "ALL" && reg.paymentStatus !== filterPayment) {
      return false;
    }

    if (filterTrack === "ROBO_MAZE") {
      return reg.day2Events.includes("robo_maze");
    }
    if (filterTrack === "ROBO_SOCCER") {
      return reg.day2Events.includes("robo_soccer");
    }
    if (filterTrack === "BOTH") {
      return reg.day2Events.includes("robo_maze") && reg.day2Events.includes("robo_soccer");
    }

    return true;
  });

  const handleToggleCashback = (teamCode: string, current: boolean) => {
    startTransition(async () => {
      const res = await toggleRoboxCashbackAction(teamCode, !current);
      if (res.success) {
        setRegistrations((prev) =>
          prev.map((r) =>
            r.teamCode === teamCode
              ? {
                  ...r,
                  cashbackClaimed: !current,
                  cashbackClaimedAt: !current ? new Date().toISOString() : null,
                }
              : r
          )
        );
      }
    });
  };

  const handleTogglePayment = (teamCode: string, currentStatus: string) => {
    const newStatus = currentStatus === "PAID" ? "PENDING" : "PAID";
    startTransition(async () => {
      const res = await updateRoboxPaymentStatusAction(teamCode, newStatus as any);
      if (res.success) {
        setRegistrations((prev) =>
          prev.map((r) =>
            r.teamCode === teamCode ? { ...r, paymentStatus: newStatus } : r
          )
        );
      }
    });
  };

  const exportCSV = () => {
    if (filtered.length === 0) return;
    const headers = [
      "Team Code",
      "Team Name",
      "Payment Status",
      "Total Amount",
      "Day 1 Track",
      "Day 2 Tracks",
      "Member 1 Name",
      "Member 1 Roll",
      "Member 2 Name",
      "Member 2 Roll",
      "Member 3 Name",
      "Member 3 Roll",
      "WhatsApp Contact",
      "Email",
      "Cashback Claimed",
      "Registered At",
    ];

    const rows = filtered.map((r) => [
      `"${r.teamCode}"`,
      `"${r.teamName}"`,
      `"${r.paymentStatus}"`,
      r.totalAmount,
      `"${r.day1Event}"`,
      `"${r.day2Events.join(" + ")}"`,
      `"${r.member1Name}"`,
      `"${r.member1Roll}"`,
      `"${r.member2Name || ""}"`,
      `"${r.member2Roll || ""}"`,
      `"${r.member3Name || ""}"`,
      `"${r.member3Roll || ""}"`,
      `"${r.primaryPhone}"`,
      `"${r.primaryEmail}"`,
      r.cashbackClaimed ? "Yes" : "No",
      `"${new Date(r.createdAt).toLocaleString()}"`,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ROBOX_2026_Registrations_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Flame className="h-6 w-6 text-amber-500" />
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              ROBOX 2026 Registration Desk
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Real-time team registry, track allocations, cash desk verification, and attendance validation.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={exportCSV}
            className="inline-flex items-center space-x-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold hover:bg-accent transition-colors"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {tableWarning && (
        <div className="flex items-start space-x-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs sm:text-sm text-amber-600 dark:text-amber-400">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold">Database Setup Notice:</span>
            <p>{tableWarning}</p>
          </div>
        </div>
      )}

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-border bg-card p-4 space-y-1">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Total Teams
          </p>
          <div className="text-2xl font-black">{initialStats.totalTeams}</div>
          <p className="text-[11px] text-muted-foreground">Registered in Portal</p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 space-y-1">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Paid & Confirmed
          </p>
          <div className="text-2xl font-black text-emerald-500">{initialStats.paidTeams}</div>
          <p className="text-[11px] text-muted-foreground">
            ₹{initialStats.totalAmountCollected.toLocaleString()} Collected
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 space-y-1">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Track Breakdown
          </p>
          <div className="text-xs space-y-0.5 font-medium pt-1">
            <div>Robo Maze: <strong className="text-foreground">{initialStats.roboMazeCount}</strong></div>
            <div>Robo Soccer: <strong className="text-foreground">{initialStats.roboSoccerCount}</strong></div>
            <div className="text-amber-500">Both Tracks: <strong>{initialStats.bothTracksCount}</strong></div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 space-y-1">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Desk Cashbacks
          </p>
          <div className="text-2xl font-black text-amber-500">{initialStats.cashbackClaimedCount}</div>
          <p className="text-[11px] text-muted-foreground">₹50 Member Rebates Given</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search Team Code, Team Name, Member Name, Roll No..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-border bg-card pl-10 pr-4 py-2.5 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={filterTrack}
            onChange={(e) => setFilterTrack(e.target.value as any)}
            className="rounded-xl border border-border bg-card px-3 py-2 text-xs font-medium focus:outline-none"
          >
            <option value="ALL">All Tracks</option>
            <option value="ROBO_MAZE">Robo Maze</option>
            <option value="ROBO_SOCCER">Robo Soccer</option>
            <option value="BOTH">All 3 Tracks (Both Day 2)</option>
          </select>

          <select
            value={filterPayment}
            onChange={(e) => setFilterPayment(e.target.value as any)}
            className="rounded-xl border border-border bg-card px-3 py-2 text-xs font-medium focus:outline-none"
          >
            <option value="ALL">All Payments</option>
            <option value="PAID">Paid Only</option>
            <option value="PENDING">Pending Only</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Team Identifier</th>
                <th className="px-4 py-3">Team Name & Members</th>
                <th className="px-4 py-3">Registered Tracks</th>
                <th className="px-4 py-3">Fee / Payment</th>
                <th className="px-4 py-3">Desk Cashback (₹50)</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border font-medium">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                    No ROBOX 2026 registrations match the current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((r) => {
                  return (
                    <tr key={r.id} className="hover:bg-accent/40 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="font-mono font-bold text-amber-500">{r.teamCode}</div>
                        <div className="text-[10px] text-muted-foreground">
                          {new Date(r.createdAt).toLocaleDateString()}
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <div className="font-bold text-foreground">{r.teamName}</div>
                        <div className="text-[11px] text-muted-foreground space-y-0.5 mt-0.5">
                          <div>1. {r.member1Name} ({r.member1Roll}) - Leader</div>
                          {r.member2Name && <div>2. {r.member2Name} ({r.member2Roll})</div>}
                          {r.member3Name && <div>3. {r.member3Name} ({r.member3Roll})</div>}
                        </div>
                        <div className="flex items-center space-x-2 text-[10px] text-muted-foreground mt-1">
                          <span className="flex items-center space-x-0.5">
                            <Phone className="h-3 w-3" />
                            <span>{r.primaryPhone}</span>
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <div className="space-y-1">
                          <span className="inline-block rounded-md bg-emerald-500/10 text-emerald-600 px-2 py-0.5 text-[10px] font-bold">
                            Robo Rush (Day 1)
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {r.day2Events.map((t) => (
                              <span
                                key={t}
                                className="rounded-md bg-blue-500/10 text-blue-600 px-2 py-0.5 text-[10px] font-semibold"
                              >
                                {t === "robo_maze" ? "Robo Maze" : "Robo Soccer"}
                              </span>
                            ))}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold">₹{r.totalAmount}</span>
                          <button
                            onClick={() => handleTogglePayment(r.teamCode, r.paymentStatus)}
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold transition-opacity hover:opacity-80 ${
                              r.paymentStatus === "PAID"
                                ? "bg-emerald-500/20 text-emerald-500"
                                : "bg-amber-500/20 text-amber-500"
                            }`}
                            title="Click to toggle payment state"
                          >
                            {r.paymentStatus}
                          </button>
                        </div>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        <button
                          onClick={() => handleToggleCashback(r.teamCode, r.cashbackClaimed)}
                          className={`flex items-center space-x-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                            r.cashbackClaimed
                              ? "bg-emerald-500/15 text-emerald-500 hover:bg-emerald-500/25"
                              : "bg-muted text-muted-foreground hover:bg-accent hover:text-foreground"
                          }`}
                        >
                          {r.cashbackClaimed ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Rebate Given</span>
                            </>
                          ) : (
                            <>
                              <Award className="h-3.5 w-3.5" />
                              <span>Mark Claimed</span>
                            </>
                          )}
                        </button>
                      </td>

                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <a
                          href={`https://api.whatsapp.com/send?phone=91${r.primaryPhone}&text=Hello%20Team%20${encodeURIComponent(
                            r.teamName
                          )},%20this%20is%20Robotics%20Club%20SVCE%20regarding%20ROBOX%202026%20(Team%20ID:%20${r.teamCode})`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center space-x-1 rounded-lg border border-border px-2.5 py-1 text-[11px] font-semibold text-emerald-500 hover:bg-emerald-500/10"
                        >
                          <Phone className="h-3 w-3" />
                          <span>WhatsApp</span>
                        </a>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
