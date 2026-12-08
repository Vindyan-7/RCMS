"use client";

import { useState, useEffect } from "react";
import {
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  Copy,
  Check,
  Download,
  Share2,
  RefreshCw,
  Upload,
  Image as ImageIcon,
} from "lucide-react";
import {
  RoboxPublicTeamLookup,
  lookupRoboxRegistrationAction,
  resubmitRoboxUpiProofAction,
} from "@/actions/robox-actions";
import { ROBOX_PRICING } from "@/config/robox-pricing";
import {
  downloadRoboxPassPng,
  downloadRoboxPendingReceiptPng,
  generateRoboxPassBlob,
  shareRoboxPassOnWhatsApp,
} from "@/lib/robox-pass-canvas";
import { compressPaymentScreenshot } from "@/lib/compress-image";
import {
  UTR_DIGIT_LENGTH,
  resolveUtrPaste,
  sanitizeTypedUtr,
} from "@/lib/utr-input";

interface RoboxTeamLookupProps {
  initialTeamCode?: string;
  compact?: boolean;
}

export function RoboxTeamLookup({
  initialTeamCode = "",
  compact = false,
}: RoboxTeamLookupProps) {
  const [queryCode, setQueryCode] = useState(initialTeamCode);
  const [isSearching, setIsSearching] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [result, setResult] = useState<RoboxPublicTeamLookup | null>(null);

  // Copy & Pass Download / Share states
  const [copiedCode, setCopiedCode] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [shareToast, setShareToast] = useState<string | null>(null);
  const [cachedBlob, setCachedBlob] = useState<Blob | null>(null);
  const [cachedFile, setCachedFile] = useState<File | null>(null);

  // Re-upload states (for REJECTED registrations)
  const [reuploadPhone, setReuploadPhone] = useState("");
  const [reuploadUtr, setReuploadUtr] = useState("");
  const [reuploadFile, setReuploadFile] = useState<File | null>(null);
  const [reuploadPreview, setReuploadPreview] = useState<string | null>(null);
  const [isReuploading, setIsReuploading] = useState(false);
  const [reuploadError, setReuploadError] = useState<string | null>(null);
  const [reuploadSuccess, setReuploadSuccess] = useState(false);

  const performLookup = async (codeToSearch: string) => {
    const trimmed = codeToSearch.trim();
    if (!trimmed) {
      setLookupError("Please enter your Team Code (e.g., RBX-26-4829).");
      return;
    }

    setIsSearching(true);
    setLookupError(null);
    setShareToast(null);
    setReuploadSuccess(false);

    const res = await lookupRoboxRegistrationAction(trimmed);
    setIsSearching(false);

    if (!res.success || !res.registration) {
      setResult(null);
      setLookupError(res.error || "Team not found.");
      return;
    }

    setResult(res.registration);
  };

  useEffect(() => {
    if (initialTeamCode) {
      setQueryCode(initialTeamCode);
      performLookup(initialTeamCode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTeamCode]);

  // Pre-generate Pass PNG blob when confirmed team is found
  useEffect(() => {
    if (result && result.paymentStatus === "PAID") {
      generateRoboxPassBlob(result).then((blob) => {
        if (blob) {
          setCachedBlob(blob);
          setCachedFile(
            new File([blob], `ROBOX_Pass_${result.teamCode}.png`, {
              type: "image/png",
            })
          );
        }
      });
    } else {
      setCachedBlob(null);
      setCachedFile(null);
    }
  }, [result]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(queryCode);
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleDownloadPass = () => {
    if (!result || result.paymentStatus !== "PAID") return;
    setIsDownloading(true);
    downloadRoboxPassPng(result);
    setIsDownloading(false);
  };

  const handleSharePass = async () => {
    if (!result || result.paymentStatus !== "PAID") return;
    setIsSharing(true);
    setShareToast(null);
    const { toastMessage } = await shareRoboxPassOnWhatsApp(
      result,
      cachedBlob,
      cachedFile
    );
    if (toastMessage) setShareToast(toastMessage);
    setIsSharing(false);
  };

  const handleReuploadFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setReuploadError(null);
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setReuploadError("Please select a JPG, PNG, or WEBP screenshot image.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setReuploadError("File is too large. Please upload an image under 10MB.");
      return;
    }

    const compressed = await compressPaymentScreenshot(file);
    setReuploadFile(compressed);
    const reader = new FileReader();
    reader.onload = () => setReuploadPreview(String(reader.result || ""));
    reader.readAsDataURL(compressed);
  };

  const handleReuploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!result) return;
    setReuploadError(null);

    if (!reuploadPhone.trim()) {
      setReuploadError("Enter the 10-digit WhatsApp phone number used during registration.");
      return;
    }
    if (reuploadUtr.length !== UTR_DIGIT_LENGTH) {
      setReuploadError(
        reuploadUtr.length === 0
          ? "Enter your 12-digit UPI Transaction / UTR Reference ID."
          : `Check UTR — entered ${reuploadUtr.length}/${UTR_DIGIT_LENGTH} digits. Must be exact 12 digits.`
      );
      return;
    }
    if (!reuploadFile) {
      setReuploadError("Please upload your payment screenshot image.");
      return;
    }

    setIsReuploading(true);
    const fd = new FormData();
    fd.append("teamCode", result.teamCode);
    fd.append("primaryPhone", reuploadPhone.trim());
    fd.append("upiTransactionId", reuploadUtr.trim());
    fd.append("screenshot", reuploadFile);

    const res = await resubmitRoboxUpiProofAction(fd);
    setIsReuploading(false);

    if (!res.success) {
      setReuploadError(res.error || "Failed to submit updated proof.");
      return;
    }

    setReuploadSuccess(true);
    setReuploadFile(null);
    setReuploadPreview(null);
    setReuploadUtr("");
    await performLookup(result.teamCode);
  };

  return (
    <div
      id="team-lookup"
      className={`rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden scroll-mt-24 ${
        compact ? "p-5 sm:p-6" : "p-6 sm:p-8"
      }`}
    >
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-blue-600">
              Team Confirmation &amp; Pass Lookup
            </span>
            <h3 className="text-lg sm:text-xl font-black text-slate-900">
              Search Your Team Confirmation
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Enter your Team Code (<span className="font-mono font-semibold text-slate-800">RBX-26-XXXX</span>) to check verification status or download your verified Competitor Pass.
            </p>
          </div>
        </div>

        {/* Search Input Bar */}
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={queryCode}
              onChange={(e) => {
                setQueryCode(e.target.value.toUpperCase());
                setLookupError(null);
              }}
              placeholder="Enter Team Code (e.g. RBX-26-4829)"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 focus:bg-white pl-10 pr-4 py-3 text-sm font-mono font-bold text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
            />
          </div>
          <button
            type="submit"
            disabled={isSearching}
            className="inline-flex items-center justify-center space-x-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 text-xs sm:text-sm font-bold transition-colors disabled:opacity-50 min-h-[46px] shrink-0"
          >
            {isSearching ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                <span>Checking...</span>
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                <span>Check Confirmation</span>
              </>
            )}
          </button>
        </form>

        {/* Lookup Error */}
        {lookupError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-700 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
            <span>{lookupError}</span>
          </div>
        )}

        {/* Reupload Success Toast */}
        {reuploadSuccess && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-bold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>Updated screenshot &amp; UTR submitted! Our team will verify it shortly.</span>
          </div>
        )}

        {/* Result Views */}
        {result && (
          <div className="pt-2 space-y-4 animate-in fade-in duration-200">
            {/* CASE 1: CONFIRMED & PAID -> CONGRATULATIONS + FULL PASS + DOWNLOAD + SHARE */}
            {result.paymentStatus === "PAID" && (
              <div className="space-y-4">
                {/* Congratulations Verified Banner */}
                <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start space-x-3">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white shrink-0 shadow-xs">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                        <span>Pending Verification</span>
                        <span>→</span>
                        <span className="text-emerald-800">Verified!</span>
                      </div>
                      <h4 className="text-base sm:text-lg font-black text-slate-900">
                        Congratulations! Your Team Is Confirmed! 🎉
                      </h4>
                      <p className="text-xs text-emerald-900/90 mt-0.5">
                        Your payment has been verified. Your official ROBOX ID is{" "}
                        <strong className="font-mono">{result.teamCode}</strong> — download your Official Competitor Pass below!
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl border-2 border-slate-800 bg-slate-950 text-white p-5 sm:p-7 shadow-xl space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        Official Competitor Pass
                      </span>
                      <h4 className="text-xl font-black text-white">ROBOX 2026</h4>
                    </div>
                    <span className="inline-flex items-center self-start sm:self-auto rounded-md bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/40">
                      ✓ CONFIRMED &amp; VERIFIED
                    </span>
                  </div>

                  {/* Copiable Team Code */}
                  <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Team Identifier Code
                      </div>
                      <div className="text-2xl sm:text-3xl font-black font-mono text-amber-400 tracking-wider">
                        {result.teamCode}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(result.teamCode)}
                      className="inline-flex items-center space-x-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors self-start sm:self-auto"
                    >
                      {copiedCode ? (
                        <Check className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                      <span>{copiedCode ? "Copied!" : "Copy Code"}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs border-b border-slate-800 pb-5">
                    <div>
                      <div className="text-slate-400 text-[11px] uppercase tracking-wider">
                        Team Name
                      </div>
                      <div className="text-sm font-bold text-white mt-0.5">
                        {result.teamName}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-[11px] uppercase tracking-wider">
                        Confirmed Tracks
                      </div>
                      <div className="text-xs font-semibold text-blue-300 mt-0.5">
                        Robo Rush +{" "}
                        {result.day2Events
                          .map((t) => (t === "robo_maze" ? "Robo Maze" : "Robo Soccer"))
                          .join(" + ")}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-[11px] uppercase tracking-wider mb-1">
                        Team Roster
                      </div>
                      <div className="space-y-0.5 text-xs text-slate-300">
                        <div>
                          1. {result.member1Name} ({result.member1Roll}) - Leader
                        </div>
                        {result.member2Name && (
                          <div>
                            2. {result.member2Name} ({result.member2Roll})
                          </div>
                        )}
                        {result.member3Name && (
                          <div>
                            3. {result.member3Name} ({result.member3Roll})
                          </div>
                        )}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-[11px] uppercase tracking-wider">
                        Fee Paid &amp; Venue
                      </div>
                      <div className="text-xs text-slate-300 mt-0.5">
                        ₹{result.totalAmount}.00 • 11–12 Dec 2026 • SVCE Open Auditorium
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl bg-amber-400/10 border border-amber-400/30 p-3 text-[11px] text-amber-200">
                    ⭐ <strong>Club Cashback:</strong> Present this pass at the desk on 11 Dec with your Club ID to receive ₹{ROBOX_PRICING.MEMBER_CASHBACK} rebate.
                  </div>
                </div>

                {shareToast && (
                  <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-3.5 text-xs font-bold text-emerald-900 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>{shareToast}</span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadPass}
                    disabled={isDownloading}
                    className="w-full sm:w-auto flex items-center justify-center space-x-2 rounded-xl bg-slate-900 hover:bg-slate-800 px-6 py-3 text-xs sm:text-sm font-bold text-white transition-colors shadow-sm min-h-[46px]"
                  >
                    <Download className="h-4 w-4" />
                    <span>{isDownloading ? "Generating Pass..." : "Download Pass PNG"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSharePass}
                    disabled={isSharing}
                    className="w-full sm:w-auto flex items-center justify-center space-x-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-6 py-3 text-xs sm:text-sm font-bold text-white transition-colors shadow-sm min-h-[46px]"
                  >
                    <Share2 className="h-4 w-4" />
                    <span>{isSharing ? "Preparing Share..." : "Share Pass on WhatsApp"}</span>
                  </button>
                </div>
              </div>
            )}

            {/* CASE 2: PENDING VERIFICATION */}
            {result.paymentStatus === "PENDING_VERIFICATION" && (
              <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/70 p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center space-x-2.5">
                    <div className="h-10 w-10 rounded-xl bg-amber-200/80 text-amber-800 flex items-center justify-center shrink-0">
                      <Clock className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                        Verification Pending
                      </span>
                      <h4 className="text-base sm:text-lg font-black text-slate-900">
                        {result.teamName}
                      </h4>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(result.teamCode)}
                    className="inline-flex items-center space-x-1.5 rounded-xl border border-amber-300 bg-white px-3 py-1.5 text-xs font-mono font-bold text-slate-900 hover:bg-amber-100/60 self-start sm:self-auto"
                  >
                    <span>{result.teamCode}</span>
                    {copiedCode ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-slate-500" />
                    )}
                  </button>
                </div>

                <p className="text-xs text-amber-950 leading-relaxed">
                  We have received your ₹{result.totalAmount} UPI payment screenshot
                  {result.upiTransactionId ? (
                    <>
                      {" "}
                      (UTR: <strong className="font-mono">{result.upiTransactionId}</strong>)
                    </>
                  ) : null}
                  . Our Robotics Club team is verifying it now. Check back shortly using{" "}
                  <strong className="font-mono">{result.teamCode}</strong> to unlock and download your Official Competitor Pass!
                </p>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-amber-200/80 text-xs text-amber-900">
                  <span>
                    Leader: <strong>{result.member1Name}</strong> ({result.member1Roll})
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => downloadRoboxPendingReceiptPng(result)}
                      className="inline-flex items-center space-x-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 text-[11px] font-bold transition-colors"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download Receipt PNG</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => performLookup(result.teamCode)}
                      className="inline-flex items-center space-x-1 font-bold text-blue-700 hover:underline"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Refresh Status</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* CASE 3: REJECTED -> ALLOW RE-UPLOAD */}
            {result.paymentStatus === "REJECTED" && (
              <div className="rounded-2xl border-2 border-rose-300 bg-rose-50/70 p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center space-x-2.5">
                    <div className="h-10 w-10 rounded-xl bg-rose-200/80 text-rose-700 flex items-center justify-center shrink-0">
                      <XCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-rose-700">
                        Verification Issue — Re-upload Required
                      </span>
                      <h4 className="text-base font-black text-slate-900">
                        {result.teamName} ({result.teamCode})
                      </h4>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-white border border-rose-200 p-3 text-xs text-rose-800">
                  <strong>Admin Note:</strong>{" "}
                  {result.rejectionReason ||
                    "Your payment screenshot or UTR ID could not be verified. Please upload a clear payment screenshot below."}
                </div>

                <form onSubmit={handleReuploadSubmit} className="space-y-3 pt-1">
                  {reuploadError && (
                    <div className="rounded-lg bg-red-100 border border-red-300 p-2.5 text-xs font-semibold text-red-800">
                      {reuploadError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold uppercase text-slate-700">
                        Registered WhatsApp Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        value={reuploadPhone}
                        onChange={(e) => setReuploadPhone(e.target.value)}
                        placeholder="10-digit registered phone"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-bold uppercase text-slate-700">
                          Correct 12-Digit UTR <span className="text-red-500">*</span>
                        </label>
                        <span
                          className={`text-[10px] font-bold ${
                            reuploadUtr.length === UTR_DIGIT_LENGTH
                              ? "text-emerald-600"
                              : "text-slate-500"
                          }`}
                        >
                          {reuploadUtr.length}/{UTR_DIGIT_LENGTH}
                        </span>
                      </div>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={reuploadUtr}
                        onChange={(e) => {
                          setReuploadUtr(sanitizeTypedUtr(e.target.value));
                          setReuploadError(null);
                        }}
                        onPaste={(e) => {
                          e.preventDefault();
                          const pasted = e.clipboardData.getData("text");
                          const target = e.currentTarget;
                          setReuploadUtr(
                            resolveUtrPaste(
                              reuploadUtr,
                              pasted,
                              target.selectionStart,
                              target.selectionEnd
                            )
                          );
                          setReuploadError(null);
                        }}
                        placeholder="12-digit UPI Ref / UTR"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-900"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase text-slate-700">
                      New Payment Screenshot (₹{result.totalAmount}) <span className="text-red-500">*</span>
                    </label>
                    <label className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-white hover:border-blue-500 p-4 cursor-pointer transition-colors">
                      {reuploadPreview ? (
                        <div className="flex items-center gap-3">
                          <img
                            src={reuploadPreview}
                            alt="Preview"
                            className="h-14 w-14 rounded-lg object-cover border border-slate-200"
                          />
                          <div className="text-xs font-semibold text-slate-700">
                            {reuploadFile?.name} (Click to change)
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                          <ImageIcon className="h-4 w-4 text-blue-600" />
                          <span>Click to upload clear payment screenshot</span>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleReuploadFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={isReuploading}
                    className="inline-flex items-center justify-center space-x-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 text-xs font-bold transition-colors disabled:opacity-50"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>{isReuploading ? "Uploading..." : "Submit Corrected Payment Proof"}</span>
                  </button>
                </form>
              </div>
            )}

            {/* CASE 4: INCOMPLETE RAZORPAY / FAILED */}
            {(result.paymentStatus === "PENDING" || result.paymentStatus === "FAILED") && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-2 text-xs text-slate-700">
                <div className="font-bold text-slate-900">
                  Team {result.teamCode} ({result.teamName}) — Payment Not Completed ({result.paymentStatus})
                </div>
                <p>
                  This registration attempt did not complete payment. Please register again or contact the Robotics Club desk if an amount was debited.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
