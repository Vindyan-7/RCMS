"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  CheckCircle2,
  AlertCircle,
  Clock,
  Download,
  Flame,
  Award,
  Phone,
  Check,
  X,
  Power,
  QrCode,
  CreditCard,
  Eye,
  XCircle,
  ExternalLink,
  RefreshCw,
  Calendar,
} from "lucide-react";
import {
  RoboxAdminRegistration,
  toggleRoboxCashbackAction,
  updateRoboxPaymentStatusAction,
  updateRoboxModeSettingsAction,
  verifyRoboxUpiPaymentAction,
} from "@/actions/robox/robox-admin.actions";
import {
  RoboxEffectiveState,
  RoboxOffSubmode,
  RoboxRegistrationMode,
} from "@/config/robox-settings";

interface RoboxAdminClientProps {
  initialRegistrations: RoboxAdminRegistration[];
  initialStats: {
    totalTeams: number;
    paidTeams: number;
    pendingVerificationTeams: number;
    pendingTeams: number;
    rejectedTeams: number;
    totalAmountCollected: number;
    cashbackClaimedCount: number;
    roboMazeCount: number;
    roboSoccerCount: number;
    bothTracksCount: number;
  };
  initialMode: RoboxRegistrationMode;
  initialOffSubmode: RoboxOffSubmode;
  initialEffectiveState: RoboxEffectiveState;
  tableWarning?: string;
}

const QUICK_REJECTION_REASONS = [
  "Payment screenshot is blurry or cropped — UTR/Amount not visible.",
  "UTR / Transaction ID does not match bank statement.",
  "Incorrect fee amount paid. Please verify ₹300 / ₹400 total.",
];

const IST_DATE_FMT = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const IST_LABEL_FMT = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  year: "numeric",
});

function toIstDateKey(isoOrDate: string | Date): string {
  try {
    return IST_DATE_FMT.format(new Date(isoOrDate));
  } catch {
    return "";
  }
}

function formatIstDateLabel(dateKey: string): string {
  try {
    return IST_LABEL_FMT.format(new Date(`${dateKey}T12:00:00+05:30`));
  } catch {
    return dateKey;
  }
}

export function RoboxAdminClient({
  initialRegistrations,
  initialStats,
  initialMode,
  initialOffSubmode,
  initialEffectiveState,
  tableWarning,
}: RoboxAdminClientProps) {
  const router = useRouter();
  const [registrations, setRegistrations] = useState(initialRegistrations);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTrack, setFilterTrack] = useState<
    "ALL" | "DAY1_ROBO_RUSH" | "ROBO_MAZE" | "ROBO_SOCCER" | "BOTH"
  >("ALL");
  const [filterPayment, setFilterPayment] = useState<
    "ALL" | "PENDING_VERIFICATION" | "PAID" | "REJECTED" | "PENDING"
  >("ALL");
  const [filterDate, setFilterDate] = useState<string>("ALL");
  const [isPending, startTransition] = useTransition();

  // 3-Level Registration Mode Switch State
  const [mode, setMode] = useState<RoboxRegistrationMode>(initialMode);
  const [offSubmode, setOffSubmode] = useState<RoboxOffSubmode>(initialOffSubmode);
  const [effectiveState, setEffectiveState] = useState<RoboxEffectiveState>(
    initialEffectiveState
  );
  const [modeFeedback, setModeFeedback] = useState<string | null>(null);
  const [isSavingMode, setIsSavingMode] = useState(false);

  // Screenshot Review Lightbox Modal State
  const [reviewTarget, setReviewTarget] = useState<RoboxAdminRegistration | null>(
    null
  );
  const [rejectionReason, setRejectionReason] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  // Compute live KPI counts dynamically from current state
  const livePaidCount = registrations.filter((r) => r.paymentStatus === "PAID").length;
  const livePendingVerificationCount = registrations.filter(
    (r) => r.paymentStatus === "PENDING_VERIFICATION"
  ).length;
  const liveRevenue = registrations
    .filter((r) => r.paymentStatus === "PAID")
    .reduce((sum, r) => sum + (Number(r.totalAmount) || 0), 0);
  const liveCashbackCount = registrations.filter((r) => r.cashbackClaimed).length;

  // Build unique IST registration dates for quick date-based filtering
  const todayIstKey = toIstDateKey(new Date());
  const dateCountMap = new Map<string, number>();
  registrations.forEach((r) => {
    const key = toIstDateKey(r.createdAt);
    if (key) dateCountMap.set(key, (dateCountMap.get(key) || 0) + 1);
  });
  const availableDateKeys = Array.from(dateCountMap.keys()).sort((a, b) =>
    b.localeCompare(a)
  );

  const filtered = registrations.filter((reg) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      reg.teamName.toLowerCase().includes(q) ||
      reg.teamCode.toLowerCase().includes(q) ||
      reg.member1Name.toLowerCase().includes(q) ||
      reg.member1Roll.toLowerCase().includes(q) ||
      (reg.member2Name && reg.member2Name.toLowerCase().includes(q)) ||
      (reg.member3Name && reg.member3Name.toLowerCase().includes(q)) ||
      (reg.upiTransactionId && reg.upiTransactionId.toLowerCase().includes(q)) ||
      reg.primaryPhone.includes(q);

    if (!matchesSearch) return false;

    if (filterPayment !== "ALL" && reg.paymentStatus !== filterPayment) {
      return false;
    }

    if (filterDate !== "ALL") {
      const regIstKey = toIstDateKey(reg.createdAt);
      if (filterDate === "TODAY") {
        if (regIstKey !== todayIstKey) return false;
      } else if (regIstKey !== filterDate) {
        return false;
      }
    }

    if (filterTrack === "DAY1_ROBO_RUSH") {
      return Boolean(reg.day1Event);
    }
    if (filterTrack === "ROBO_MAZE") {
      return reg.day2Events.includes("robo_maze");
    }
    if (filterTrack === "ROBO_SOCCER") {
      return reg.day2Events.includes("robo_soccer");
    }
    if (filterTrack === "BOTH") {
      return (
        reg.day2Events.includes("robo_maze") &&
        reg.day2Events.includes("robo_soccer")
      );
    }

    return true;
  });

  const filteredPaidRevenue = filtered
    .filter((r) => r.paymentStatus === "PAID")
    .reduce((sum, r) => sum + (Number(r.totalAmount) || 0), 0);

  const handleModeChange = async (
    nextMode: RoboxRegistrationMode,
    nextOffSubmode: RoboxOffSubmode = offSubmode
  ) => {
    setIsSavingMode(true);
    setModeFeedback(null);
    const res = await updateRoboxModeSettingsAction(nextMode, nextOffSubmode);
    setIsSavingMode(false);

    if (!res.success) {
      setModeFeedback(`Failed to save mode: ${res.error}`);
      return;
    }

    if (res.mode) setMode(res.mode);
    if (res.offSubmode) setOffSubmode(res.offSubmode);
    if (res.effectiveState) setEffectiveState(res.effectiveState);
    setModeFeedback("Saved live portal mode!");
    setTimeout(() => setModeFeedback(null), 2500);
    router.refresh();
  };

  const handleVerifyDecision = async (decision: "APPROVE" | "REJECT") => {
    if (!reviewTarget) return;
    setIsVerifying(true);
    const targetCode = reviewTarget.teamCode;
    const reasonText = rejectionReason.trim();

    const res = await verifyRoboxUpiPaymentAction(targetCode, decision, reasonText);
    setIsVerifying(false);

    if (!res.success) {
      alert(res.error || "Could not update payment status.");
      return;
    }

    setRegistrations((prev) =>
      prev.map((r) =>
        r.teamCode === targetCode
          ? {
              ...r,
              paymentStatus: decision === "APPROVE" ? "PAID" : "REJECTED",
              rejectionReason:
                decision === "APPROVE"
                  ? null
                  : reasonText ||
                    "Payment screenshot or UTR ID could not be verified. Please re-upload a clear screenshot.",
              verifiedAt:
                decision === "APPROVE" ? new Date().toISOString() : null,
            }
          : r
      )
    );
    setReviewTarget(null);
    setRejectionReason("");
    router.refresh();
  };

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
      const res = await updateRoboxPaymentStatusAction(teamCode, newStatus);
      if (res.success) {
        setRegistrations((prev) =>
          prev.map((r) =>
            r.teamCode === teamCode
              ? {
                  ...r,
                  paymentStatus: newStatus,
                  rejectionReason: newStatus === "PAID" ? null : r.rejectionReason,
                }
              : r
          )
        );
        router.refresh();
      }
    });
  };

  const exportCSV = () => {
    if (filtered.length === 0) return;
    const headers = [
      "Team Code",
      "Team Name",
      "Payment Method",
      "Payment Status",
      "UTR / Transaction ID",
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
      `"${r.paymentMethod}"`,
      `"${r.paymentStatus}"`,
      `"${r.upiTransactionId || ""}"`,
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

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ROBOX_2026_Registrations_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderStatusBadge = (status: string) => {
    if (status === "PAID") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 text-emerald-500 px-2.5 py-0.5 text-[10px] font-bold">
          <CheckCircle2 className="h-3 w-3" />
          PAID
        </span>
      );
    }
    if (status === "PENDING_VERIFICATION") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 text-amber-500 px-2.5 py-0.5 text-[10px] font-bold">
          <Clock className="h-3 w-3" />
          VERIFY PROOF
        </span>
      );
    }
    if (status === "REJECTED") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 text-rose-500 px-2.5 py-0.5 text-[10px] font-bold">
          <XCircle className="h-3 w-3" />
          REJECTED
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-500/15 text-slate-400 px-2.5 py-0.5 text-[10px] font-bold">
        {status}
      </span>
    );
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
            3-level registration portal control, UPI screenshot verification, and event-day desk check-ins.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => router.refresh()}
            disabled={isPending}
            className="inline-flex items-center space-x-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold hover:bg-accent transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>
          <button
            onClick={exportCSV}
            className="inline-flex items-center space-x-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold hover:bg-accent transition-colors"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          3-LEVEL REGISTRATION MODE TOGGLE SWITCH
         ========================================================================= */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
              <Power className="h-4 w-4 text-amber-500" />
              <span>ROBOX Registration Mode Switch (3-Level Control)</span>
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Controls the live registration portal immediately (Event: 11–12 Dec 2026). Automatically marks event completed after 12 Dec 2026 (IST).
            </p>
          </div>
          <div className="flex items-center gap-2">
            {modeFeedback && (
              <span className="text-xs font-semibold text-emerald-500">
                {modeFeedback}
              </span>
            )}
            <span className="rounded-full border border-border bg-muted/50 px-3 py-1 text-[11px] font-bold">
              Public Sees:{" "}
              <span className="text-amber-500">{effectiveState.replace("_", " ")}</span>
            </span>
          </div>
        </div>

        {/* 3-Way Segmented Toggle */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-1.5 rounded-2xl bg-muted/40 border border-border">
          {/* Level 1: OFF */}
          <button
            type="button"
            disabled={isSavingMode}
            onClick={() => handleModeChange("OFF")}
            className={`flex items-center justify-between sm:justify-center gap-2.5 rounded-xl px-4 py-3 text-left sm:text-center transition-all ${
              mode === "OFF"
                ? "bg-rose-600 text-white shadow-md ring-2 ring-rose-500/30"
                : "text-muted-foreground hover:bg-card hover:text-foreground"
            }`}
          >
            <div className="flex items-center gap-2">
              <Power className="h-4 w-4 shrink-0" />
              <div>
                <div className="text-xs font-extrabold">1. OFF (Paused)</div>
                <div className="text-[10px] opacity-85">Opening Soon / Closed</div>
              </div>
            </div>
          </button>

          {/* Level 2: UPI SCREENSHOT */}
          <button
            type="button"
            disabled={isSavingMode}
            onClick={() => handleModeChange("UPI_MANUAL")}
            className={`flex items-center justify-between sm:justify-center gap-2.5 rounded-xl px-4 py-3 text-left sm:text-center transition-all ${
              mode === "UPI_MANUAL"
                ? "bg-emerald-600 text-white shadow-md ring-2 ring-emerald-500/30"
                : "text-muted-foreground hover:bg-card hover:text-foreground"
            }`}
          >
            <div className="flex items-center gap-2">
              <QrCode className="h-4 w-4 shrink-0" />
              <div>
                <div className="text-xs font-extrabold">2. UPI Screenshot</div>
                <div className="text-[10px] opacity-85">QR + UTR Review (₹0 Fee)</div>
              </div>
            </div>
          </button>

          {/* Level 3: RAZORPAY STANDBY */}
          <button
            type="button"
            disabled={isSavingMode}
            onClick={() => handleModeChange("RAZORPAY")}
            className={`flex items-center justify-between sm:justify-center gap-2.5 rounded-xl px-4 py-3 text-left sm:text-center transition-all ${
              mode === "RAZORPAY"
                ? "bg-blue-600 text-white shadow-md ring-2 ring-blue-500/30"
                : "text-muted-foreground hover:bg-card hover:text-foreground"
            }`}
          >
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 shrink-0" />
              <div>
                <div className="text-xs font-extrabold">3. Razorpay (Standby)</div>
                <div className="text-[10px] opacity-85">Instant Gateway (₹308/₹410)</div>
              </div>
            </div>
          </button>
        </div>

        {/* Sub-option when Mode is OFF */}
        {mode === "OFF" && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/5 p-3.5 text-xs">
            <div>
              <span className="font-bold text-foreground">
                Message Displayed While OFF (Before 13 Dec):
              </span>
              <p className="text-[11px] text-muted-foreground">
                On 11–12 Dec it automatically shows Closed; after 12 Dec it automatically shows Event Completed.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={isSavingMode}
                onClick={() => handleModeChange("OFF", "OPENING_SOON")}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold border transition-colors ${
                  offSubmode === "OPENING_SOON"
                    ? "bg-amber-500 text-slate-950 border-amber-500"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                Opening Soon
              </button>
              <button
                type="button"
                disabled={isSavingMode}
                onClick={() => handleModeChange("OFF", "CLOSED")}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold border transition-colors ${
                  offSubmode === "CLOSED"
                    ? "bg-rose-600 text-white border-rose-600"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                Registrations Closed
              </button>
            </div>
          </div>
        )}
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
            Pending Review
          </p>
          <div className="text-2xl font-black text-amber-500">
            {livePendingVerificationCount}
          </div>
          <p className="text-[11px] text-muted-foreground">
            {registrations.length} Total Submissions
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 space-y-1">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Confirmed Paid
          </p>
          <div className="text-2xl font-black text-emerald-500">{livePaidCount}</div>
          <p className="text-[11px] text-muted-foreground">
            ₹{liveRevenue.toLocaleString()} Verified Revenue
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 space-y-1">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Track Breakdown
          </p>
          <div className="text-xs space-y-0.5 font-medium pt-1">
            <div>
              Robo Maze: <strong className="text-foreground">{initialStats.roboMazeCount}</strong>
            </div>
            <div>
              Robo Soccer: <strong className="text-foreground">{initialStats.roboSoccerCount}</strong>
            </div>
            <div className="text-amber-500">
              Both Tracks: <strong>{initialStats.bothTracksCount}</strong>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 space-y-1">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Desk Cashbacks
          </p>
          <div className="text-2xl font-black text-amber-500">{liveCashbackCount}</div>
          <p className="text-[11px] text-muted-foreground">₹50 Member Rebates Given</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search Team Code (RBX-26-...), UTR, Team Name, Member, Roll No..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-border bg-card pl-10 pr-4 py-2.5 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="relative flex items-center">
            <Calendar className="h-3.5 w-3.5 text-muted-foreground absolute left-3 pointer-events-none" />
            <select
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="rounded-xl border border-border bg-card pl-8 pr-3 py-2 text-xs font-medium focus:outline-none"
              title="Filter by registration submission date (IST)"
            >
              <option value="ALL">All Reg. Dates ({registrations.length})</option>
              <option value="TODAY">
                Today • {formatIstDateLabel(todayIstKey)} ({dateCountMap.get(todayIstKey) || 0})
              </option>
              {availableDateKeys
                .filter((key) => key !== todayIstKey)
                .map((key) => (
                  <option key={key} value={key}>
                    {formatIstDateLabel(key)} ({dateCountMap.get(key) || 0})
                  </option>
                ))}
            </select>
          </div>

          <select
            value={filterTrack}
            onChange={(e) => setFilterTrack(e.target.value as any)}
            className="rounded-xl border border-border bg-card px-3 py-2 text-xs font-medium focus:outline-none"
          >
            <option value="ALL">All Tracks (11–12 Dec)</option>
            <option value="DAY1_ROBO_RUSH">Day 1 • 11 Dec (Robo Rush)</option>
            <option value="ROBO_MAZE">Day 2 • 12 Dec (Robo Maze)</option>
            <option value="ROBO_SOCCER">Day 2 • 12 Dec (Robo Soccer)</option>
            <option value="BOTH">All 3 Tracks (11 &amp; 12 Dec)</option>
          </select>

          <select
            value={filterPayment}
            onChange={(e) => setFilterPayment(e.target.value as any)}
            className="rounded-xl border border-border bg-card px-3 py-2 text-xs font-medium focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING_VERIFICATION">
              Pending Verification ({livePendingVerificationCount})
            </option>
            <option value="PAID">Paid / Confirmed ({livePaidCount})</option>
            <option value="REJECTED">Rejected</option>
            <option value="PENDING">Abandoned Razorpay</option>
          </select>
        </div>
      </div>

      {/* Filtered View Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/30 px-4 py-2 text-xs text-muted-foreground">
        <div>
          Showing <strong className="text-foreground">{filtered.length}</strong> of{" "}
          <strong className="text-foreground">{registrations.length}</strong> teams
          {filterDate !== "ALL" && (
            <span>
              {" "}
              • Date:{" "}
              <strong className="text-amber-500">
                {filterDate === "TODAY" ? formatIstDateLabel(todayIstKey) : formatIstDateLabel(filterDate)}
              </strong>
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span>
            Filtered Paid Revenue:{" "}
            <strong className="text-emerald-500">₹{filteredPaidRevenue.toLocaleString()}</strong>
          </span>
          {(filterDate !== "ALL" || filterTrack !== "ALL" || filterPayment !== "ALL" || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setFilterDate("ALL");
                setFilterTrack("ALL");
                setFilterPayment("ALL");
                setSearchQuery("");
              }}
              className="text-[11px] font-bold text-blue-500 hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Team Identifier</th>
                <th className="px-4 py-3">Team Name &amp; Members</th>
                <th className="px-4 py-3">Registered Tracks</th>
                <th className="px-4 py-3">Payment / UTR Proof</th>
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
                          {formatIstDateLabel(toIstDateKey(r.createdAt))}
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <div className="font-bold text-foreground">{r.teamName}</div>
                        <div className="text-[11px] text-muted-foreground space-y-0.5 mt-0.5">
                          <div>
                            1. {r.member1Name} ({r.member1Roll}) - Leader
                          </div>
                          {r.member2Name && (
                            <div>
                              2. {r.member2Name} ({r.member2Roll})
                            </div>
                          )}
                          {r.member3Name && (
                            <div>
                              3. {r.member3Name} ({r.member3Roll})
                            </div>
                          )}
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
                            Robo Rush (11 Dec)
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {r.day2Events.map((t) => (
                              <span
                                key={t}
                                className="rounded-md bg-blue-500/10 text-blue-600 px-2 py-0.5 text-[10px] font-semibold"
                              >
                                {t === "robo_maze" ? "Robo Maze (12 Dec)" : "Robo Soccer (12 Dec)"}
                              </span>
                            ))}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="space-y-1.5">
                          <div className="flex items-center space-x-2">
                            <span className="font-bold">₹{r.totalAmount}</span>
                            {renderStatusBadge(r.paymentStatus)}
                          </div>

                          {r.upiTransactionId && (
                            <div className="text-[10px] font-mono text-muted-foreground">
                              UTR: <span className="text-foreground font-semibold">{r.upiTransactionId}</span>
                            </div>
                          )}

                          {r.paymentScreenshotUrl ? (
                            <button
                              type="button"
                              onClick={() => {
                                setReviewTarget(r);
                                setRejectionReason(r.rejectionReason || "");
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-500 px-2.5 py-1 text-[11px] font-bold transition-colors"
                            >
                              <Eye className="h-3 w-3" />
                              <span>
                                {r.paymentStatus === "PENDING_VERIFICATION"
                                  ? "Review Screenshot"
                                  : "View Proof"}
                              </span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleTogglePayment(r.teamCode, r.paymentStatus)}
                              className="text-[10px] text-muted-foreground underline hover:text-foreground"
                            >
                              Toggle {r.paymentStatus === "PAID" ? "Pending" : "Paid"}
                            </button>
                          )}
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

      {/* =========================================================================
          SCREENSHOT VERIFICATION MODAL
         ========================================================================= */}
      {reviewTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          onClick={() => setReviewTarget(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-border bg-card p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-500">
                  UPI Payment Verification
                </span>
                <h3 className="text-lg font-black text-foreground">
                  {reviewTarget.teamName} ({reviewTarget.teamCode})
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Expected Amount: <strong className="text-foreground">₹{reviewTarget.totalAmount}</strong> • UTR:{" "}
                  <strong className="font-mono text-foreground">{reviewTarget.upiTransactionId || "N/A"}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="rounded-xl p-2 hover:bg-muted text-muted-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Uploaded Screenshot Image */}
            {reviewTarget.paymentScreenshotUrl && (
              <div className="rounded-2xl border border-border bg-black/90 p-3 flex flex-col items-center gap-2">
                <img
                  src={reviewTarget.paymentScreenshotUrl}
                  alt={`Payment proof for ${reviewTarget.teamCode}`}
                  className="max-h-[420px] w-auto object-contain rounded-xl"
                />
                <a
                  href={reviewTarget.paymentScreenshotUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-400 hover:underline"
                >
                  <ExternalLink className="h-3 w-3" />
                  <span>Open Full Image in New Tab</span>
                </a>
              </div>
            )}

            {/* Rejection Reason Box */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-foreground">
                Rejection Note (Required only if rejecting)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_REJECTION_REASONS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setRejectionReason(preset)}
                    className="rounded-lg border border-border bg-muted/50 hover:bg-muted px-2.5 py-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <textarea
                rows={2}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Reason visible to student if rejected so they can re-upload..."
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            {/* Approve / Reject Footer */}
            <div className="flex flex-col sm:flex-row items-center justify-end gap-3 border-t border-border pt-4">
              <button
                type="button"
                disabled={isVerifying}
                onClick={() => handleVerifyDecision("REJECT")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 px-5 py-2.5 text-xs font-bold transition-colors disabled:opacity-50"
              >
                <XCircle className="h-4 w-4" />
                <span>Reject &amp; Ask Re-upload</span>
              </button>

              <button
                type="button"
                disabled={isVerifying}
                onClick={() => handleVerifyDecision("APPROVE")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2.5 text-xs font-bold transition-colors shadow-md disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {isVerifying
                    ? "Saving..."
                    : "Approve & Confirm Team (PAID)"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
