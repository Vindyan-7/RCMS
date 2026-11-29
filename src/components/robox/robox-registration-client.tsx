"use client";

import { useState } from "react";
import Script from "next/script";
import {
  Users,
  Calendar,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Flame,
  Zap,
  Info,
  Download,
  Share2,
  Phone,
  Mail,
  Award,
  HelpCircle,
  Copy,
  Check,
  XCircle,
  RotateCcw,
} from "lucide-react";
import { createRoboxOrder, verifyRoboxPayment, recordRoboxPaymentFailure } from "@/actions/robox-actions";

declare global {
  interface Window {
    Razorpay: any;
  }
}

export function RoboxRegistrationClient() {
  // Step State: 1 = Team Info, 2 = Event Selection, 3 = Review & Checkout, 4 = Confirmed Ticket, 5 = Payment Failed
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Form Fields
  const [teamName, setTeamName] = useState("");
  const [primaryPhone, setPrimaryPhone] = useState("");
  const [primaryEmail, setPrimaryEmail] = useState("");

  const [member1Name, setMember1Name] = useState("");
  const [member1Roll, setMember1Roll] = useState("");

  const [member2Name, setMember2Name] = useState("");
  const [member2Roll, setMember2Roll] = useState("");

  const [member3Name, setMember3Name] = useState("");
  const [member3Roll, setMember3Roll] = useState("");

  // Day 2 Events: 'robo_maze', 'robo_soccer'
  const [day2Events, setDay2Events] = useState<string[]>(["robo_maze"]);

  // Upsell Modal
  const [showUpsellModal, setShowUpsellModal] = useState(false);

  // Submission & Payment State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [paymentFailureReason, setPaymentFailureReason] = useState<string | null>(null);
  const [pendingTeamCode, setPendingTeamCode] = useState<string | null>(null);
  const [isPaymentConfirmed, setIsPaymentConfirmed] = useState(false);

  // Confirmed Data (Only populated upon verified payment)
  const [confirmedData, setConfirmedData] = useState<{
    teamCode: string;
    teamName: string;
    totalAmount: number;
    day2Events: string[];
    member1Name: string;
    member1Roll: string;
    member2Name?: string;
    member2Roll?: string;
    member3Name?: string;
    member3Roll?: string;
    paymentId?: string;
  } | null>(null);

  const [copiedCode, setCopiedCode] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  // Calculations
  const isBothDay2 = day2Events.length >= 2;
  const baseFee = isBothDay2 ? 400 : 300;
  const gatewayFee = isBothDay2 ? 10 : 8; // 2.36% pass-through
  const totalAmount = baseFee + gatewayFee;

  // Toggle Day 2 Event
  const toggleDay2 = (trackKey: string) => {
    if (day2Events.includes(trackKey)) {
      if (day2Events.length === 1) {
        // Must have at least 1
        return;
      }
      setDay2Events(day2Events.filter((k) => k !== trackKey));
    } else {
      setDay2Events([...day2Events, trackKey]);
    }
  };

  // Step 1 Validation
  const handleNextFromStep1 = () => {
    setErrorMessage(null);
    if (!teamName.trim()) {
      setErrorMessage("Please enter your Team Name.");
      return;
    }
    const cleanPhone = primaryPhone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      setErrorMessage("Please enter a valid 10-digit WhatsApp number.");
      return;
    }
    if (!primaryEmail.trim() || !primaryEmail.includes("@")) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }
    if (!member1Name.trim() || !member1Roll.trim()) {
      setErrorMessage("Team Leader / Member 1 Name and Roll Number are required.");
      return;
    }
    if (member2Name.trim() && !member2Roll.trim()) {
      setErrorMessage("Member 2 Roll Number is required when Member 2 Name is entered.");
      return;
    }
    if (member3Name.trim() && !member3Roll.trim()) {
      setErrorMessage("Member 3 Roll Number is required when Member 3 Name is entered.");
      return;
    }
    setStep(2);
  };

  // Step 2 Proceed (with Upsell Check)
  const handleProceedToReview = () => {
    setErrorMessage(null);
    if (day2Events.length === 0) {
      setErrorMessage("Please select at least one Day 2 competition track.");
      return;
    }
    if (day2Events.length === 1) {
      setShowUpsellModal(true);
    } else {
      setStep(3);
    }
  };

  // Programmatic Razorpay Checkout SDK Loader
  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (typeof window === "undefined") {
        resolve(false);
        return;
      }
      if ((window as any).Razorpay) {
        resolve(true);
        return;
      }
      const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
      if (existing) {
        existing.addEventListener("load", () => resolve(true));
        existing.addEventListener("error", () => resolve(false));
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  // Helper for drawing rounded rectangles in Canvas safely without path leakage
  const drawRoundedRect = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number
  ) => {
    ctx.beginPath();
    if (typeof (ctx as any).roundRect === "function") {
      (ctx as any).roundRect(x, y, width, height, radius);
    } else {
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + width - radius, y);
      ctx.arcTo(x + width, y, x + width, y + radius, radius);
      ctx.lineTo(x + width, y + height - radius);
      ctx.arcTo(x + width, y + height, x + width - radius, y + height, radius);
      ctx.lineTo(x + radius, y + height);
      ctx.arcTo(x, y + height, x, y + height - radius, radius);
      ctx.lineTo(x, y + radius);
      ctx.arcTo(x, y, x + radius, y, radius);
    }
    ctx.closePath();
  };

  // Complete Reset of Form & State (Start Over from Scratch)
  const handleResetAll = () => {
    setTeamName("");
    setPrimaryPhone("");
    setPrimaryEmail("");
    setMember1Name("");
    setMember1Roll("");
    setMember2Name("");
    setMember2Roll("");
    setMember3Name("");
    setMember3Roll("");
    setDay2Events(["robo_maze"]);
    setShowUpsellModal(false);
    setIsSubmitting(false);
    setErrorMessage(null);
    setPaymentFailureReason(null);
    setPendingTeamCode(null);
    setConfirmedData(null);
    setIsPaymentConfirmed(false);
    setStep(1);
  };

  // Initiate Payment & Razorpay Checkout
  const handlePayNow = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    setPaymentFailureReason(null);

    try {
      // Ensure Razorpay script is loaded before creating order
      const isScriptLoaded = await loadRazorpayScript();

      const orderRes = await createRoboxOrder({
        teamName,
        primaryPhone,
        primaryEmail,
        member1Name,
        member1Roll,
        member2Name,
        member2Roll,
        member3Name,
        member3Roll,
        day2Events,
      });

      if (!orderRes.success || !orderRes.teamCode || !orderRes.orderId) {
        setErrorMessage(orderRes.error || "Failed to initialize registration order.");
        setIsSubmitting(false);
        return;
      }

      const currentTeamCode = orderRes.teamCode;
      setPendingTeamCode(currentTeamCode);

      if (!isScriptLoaded || !(window as any).Razorpay) {
        setErrorMessage("Failed to load Razorpay payment SDK. Please disable ad-blockers, check your internet connection, and retry.");
        setIsSubmitting(false);
        return;
      }

      // Sanitize keyId if it has wrapping quotes
      let key = (orderRes.keyId || "").trim();
      if ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'"))) {
        key = key.slice(1, -1).trim();
      }

      let paymentVerified = false;

      const options = {
        key,
        amount: orderRes.amountInPaise,
        currency: "INR",
        name: "Robotics Club SVCE",
        description: `ROBOX 2026 Registration (${currentTeamCode})`,
        order_id: orderRes.orderId,
        prefill: {
          name: member1Name,
          email: primaryEmail,
          contact: primaryPhone.startsWith("+") ? primaryPhone : `+91${primaryPhone.replace(/\D/g, "")}`,
        },
        theme: {
          color: "#0f172a",
        },
        handler: async function (response: any) {
          setIsSubmitting(true);
          const verifyRes = await verifyRoboxPayment({
            teamCode: currentTeamCode,
            razorpayOrderId: response.razorpay_order_id || orderRes.orderId!,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          });

          if (verifyRes.success) {
            paymentVerified = true;
            setIsPaymentConfirmed(true);
            setConfirmedData({
              teamCode: currentTeamCode,
              teamName,
              totalAmount,
              day2Events,
              member1Name,
              member1Roll,
              member2Name,
              member2Roll,
              member3Name,
              member3Roll,
              paymentId: response.razorpay_payment_id,
            });
            setStep(4);
          } else {
            paymentVerified = false;
            setIsPaymentConfirmed(false);
            setConfirmedData(null);
            setPaymentFailureReason(verifyRes.error || "Payment signature verification failed. Please contact club support.");
            setStep(5);
          }
          setIsSubmitting(false);
        },
        modal: {
          ondismiss: function () {
            setIsSubmitting(false);
            // If the user closed or backed out before payment verification completed
            if (!paymentVerified) {
              setStep((currentStep) => {
                if (currentStep !== 4) {
                  setPaymentFailureReason((prev) => prev || "Payment checkout window was closed before completing payment.");
                  return 5;
                }
                return currentStep;
              });
            }
          },
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on("payment.failed", async function (failResponse: any) {
        const failureDesc =
          failResponse.error?.description ||
          failResponse.error?.reason ||
          "Payment was declined by the bank or payment method.";
        paymentVerified = false;
        setIsPaymentConfirmed(false);
        setConfirmedData(null);
        setPaymentFailureReason(failureDesc);
        setIsSubmitting(false);
        setStep(5);
        if (currentTeamCode) {
          await recordRoboxPaymentFailure(currentTeamCode, failureDesc).catch(() => {});
        }
      });
      rzp.open();
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "An unexpected error occurred.");
      setIsSubmitting(false);
    }
  };

  // Generate and Download Canvas PNG Ticket
  const handleDownloadTicket = () => {
    if (!confirmedData) return;
    setIsDownloading(true);

    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 720;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // 1. Background Card with Rounded Corners
      drawRoundedRect(ctx, 20, 20, 1160, 680, 28);
      const gradient = ctx.createLinearGradient(20, 20, 1180, 700);
      gradient.addColorStop(0, "#090d16");
      gradient.addColorStop(0.5, "#0f172a");
      gradient.addColorStop(1, "#1e293b");
      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2;
      ctx.stroke();

      // 2. Gold Accent Top Bar
      ctx.fillStyle = "#eab308";
      ctx.fillRect(48, 20, 1104, 6);

      // 3. Header Section
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 14px sans-serif";
      ctx.fillText("OFFICIAL COMPETITOR PASS", 60, 72);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 44px sans-serif";
      ctx.fillText("ROBOX 2026", 60, 122);

      ctx.fillStyle = "#38bdf8";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText("9–10 DECEMBER 2026  •  OPEN AUDITORIUM, SVCE TIRUPATI", 60, 150);

      // 4. Emerald Pill Badge: "PAID • ₹TOTAL"
      drawRoundedRect(ctx, 920, 58, 220, 48, 24);
      ctx.fillStyle = "#052e16";
      ctx.fill();
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#34d399";
      ctx.font = "bold 18px sans-serif";
      ctx.fillText(`PAID • ₹${confirmedData.totalAmount}`, 955, 89);

      // 5. Divider Line
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(60, 175);
      ctx.lineTo(1140, 175);
      ctx.stroke();

      // 6. Team Identifier Code Box
      drawRoundedRect(ctx, 60, 195, 1080, 115, 18);
      ctx.fillStyle = "#1e293b";
      ctx.fill();
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 13px sans-serif";
      ctx.fillText("OFFICIAL TEAM IDENTIFIER CODE", 88, 230);

      ctx.fillStyle = "#facc15";
      ctx.font = "bold 44px monospace";
      ctx.fillText(confirmedData.teamCode, 88, 282);

      // 7. Team Details Grid
      // Left: Team Name
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 13px sans-serif";
      ctx.fillText("TEAM NAME", 60, 345);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 26px sans-serif";
      ctx.fillText(confirmedData.teamName, 60, 378);

      // Right: Registered Tracks
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 13px sans-serif";
      ctx.fillText("REGISTERED TRACKS", 600, 345);

      ctx.fillStyle = "#38bdf8";
      ctx.font = "bold 20px sans-serif";
      const tracksText = `Robo Rush (Day 1) + ${confirmedData.day2Events.map((t) => (t === "robo_maze" ? "Robo Maze" : "Robo Soccer")).join(" + ")}`;
      ctx.fillText(tracksText, 600, 378);

      // 8. Team Members Box
      drawRoundedRect(ctx, 60, 410, 1080, 135, 16);
      ctx.fillStyle = "#1e293b";
      ctx.fill();
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 13px sans-serif";
      ctx.fillText("TEAM ROSTER & IDENTIFICATION", 85, 438);

      ctx.fillStyle = "#ffffff";
      ctx.font = "18px sans-serif";
      ctx.fillText(`1. ${confirmedData.member1Name} (${confirmedData.member1Roll}) - Leader`, 85, 472);

      if (confirmedData.member2Name) {
        ctx.fillStyle = "#cbd5e1";
        ctx.fillText(`2. ${confirmedData.member2Name} (${confirmedData.member2Roll})`, 85, 502);
      }
      if (confirmedData.member3Name) {
        ctx.fillStyle = "#cbd5e1";
        ctx.fillText(`3. ${confirmedData.member3Name} (${confirmedData.member3Roll})`, 85, 532);
      }

      // 9. Member Cashback Alert Card
      drawRoundedRect(ctx, 60, 565, 1080, 50, 12);
      ctx.fillStyle = "rgba(245, 158, 11, 0.1)";
      ctx.fill();
      ctx.strokeStyle = "rgba(245, 158, 11, 0.4)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = "#fde047";
      ctx.font = "14px sans-serif";
      ctx.fillText("⭐ Robotics Club Member Cashback: Visit registration desk on Dec 9 with member ID to receive your ₹50 cash rebate.", 85, 596);

      // 10. Watermark Footer
      ctx.fillStyle = "#64748b";
      ctx.font = "13px sans-serif";
      ctx.fillText("Official Entry Pass • Sri Venkateswara College of Engineering (Autonomous), Tirupati • Organised by SVCE Robotics Club", 60, 650);

      const dataUrl = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `ROBOX_2026_${confirmedData.teamCode}.png`;
      a.click();
    } catch (err) {
      console.error("Error generating canvas badge", err);
    } finally {
      setIsDownloading(false);
    }
  };

  // WhatsApp Share
  const handleWhatsAppShare = () => {
    if (!confirmedData) return;
    const tracksText = `Robo Rush + ${confirmedData.day2Events.map((t) => (t === "robo_maze" ? "Robo Maze" : "Robo Soccer")).join(" + ")}`;
    const msg = `🤖 *ROBOX 2026 REGISTRATION CONFIRMED!*\n\nTeam: *${confirmedData.teamName}*\nTeam ID: *${confirmedData.teamCode}*\nTracks: ${tracksText}\nDates: 9–10 December 2026\nVenue: Open Auditorium, SVCE Tirupati\n\nSee you on the battlefield!`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank");
  };

  return (
    <div id="register" className="relative rounded-3xl border border-slate-200 bg-white shadow-xl overflow-hidden">
      {/* Razorpay Script */}
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />

      {/* Header Accent Bar */}
      <div className="h-2 bg-gradient-to-r from-amber-400 via-blue-600 to-indigo-600" />

      <div className="p-6 sm:p-8 md:p-10">
        {/* Progress Tracker (when on steps 1, 2, 3) */}
        {(step === 1 || step === 2 || step === 3) && (
          <div className="mb-8">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2">
              <span className={step >= 1 ? "text-blue-600 font-bold" : ""}>1. Team Details</span>
              <span className={step >= 2 ? "text-blue-600 font-bold" : ""}>2. Competition Tracks</span>
              <span className={step >= 3 ? "text-blue-600 font-bold" : ""}>3. Review & Pay</span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all duration-300"
                style={{ width: step === 1 ? "33%" : step === 2 ? "66%" : "100%" }}
              />
            </div>
          </div>
        )}

        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-6 flex items-start space-x-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs sm:text-sm text-red-700">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-500" />
            <p className="flex-1 font-medium">{errorMessage}</p>
          </div>
        )}

        {/* =========================================================================
            STEP 1: TEAM & MEMBER DETAILS
           ========================================================================= */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Team & Contact Details
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Enter your team identity and roster. Individual participation (1 member) up to 3 members allowed.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-1">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Team Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Mecha Titans"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 min-h-[48px]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  WhatsApp Contact <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="tel"
                    placeholder="10-digit Mobile Number"
                    value={primaryPhone}
                    onChange={(e) => setPrimaryPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-3 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 min-h-[48px]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    placeholder="student@svce.edu.in"
                    value={primaryEmail}
                    onChange={(e) => setPrimaryEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-3 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 min-h-[48px]"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Member Roster Inputs */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-4">
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4 text-slate-700" />
                <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Participating Members (1 to 3 Students)
                </h4>
              </div>

              {/* Member 1 (Mandatory) */}
              <div className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
                <div className="text-xs font-bold text-blue-600 mb-2">Member 1 (Team Leader / Primary) *</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Full Name *"
                    value={member1Name}
                    onChange={(e) => setMember1Name(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm focus:border-slate-900 focus:outline-none min-h-[44px]"
                    required
                  />
                  <input
                    type="text"
                    placeholder="College Roll Number *"
                    value={member1Roll}
                    onChange={(e) => setMember1Roll(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm focus:border-slate-900 focus:outline-none min-h-[44px]"
                    required
                  />
                </div>
              </div>

              {/* Member 2 (Optional) */}
              <div className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
                <div className="text-xs font-bold text-slate-500 mb-2">Member 2 (Optional)</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Full Name (optional)"
                    value={member2Name}
                    onChange={(e) => setMember2Name(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm focus:border-slate-900 focus:outline-none min-h-[44px]"
                  />
                  <input
                    type="text"
                    placeholder="Roll Number (required if Member 2 named)"
                    value={member2Roll}
                    onChange={(e) => setMember2Roll(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm focus:border-slate-900 focus:outline-none min-h-[44px]"
                  />
                </div>
              </div>

              {/* Member 3 (Optional) */}
              <div className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
                <div className="text-xs font-bold text-slate-500 mb-2">Member 3 (Optional)</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Full Name (optional)"
                    value={member3Name}
                    onChange={(e) => setMember3Name(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm focus:border-slate-900 focus:outline-none min-h-[44px]"
                  />
                  <input
                    type="text"
                    placeholder="Roll Number (required if Member 3 named)"
                    value={member3Roll}
                    onChange={(e) => setMember3Roll(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm focus:border-slate-900 focus:outline-none min-h-[44px]"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleNextFromStep1}
                className="flex items-center justify-center space-x-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-bold text-white hover:bg-slate-800 transition-colors w-full sm:w-auto min-h-[48px]"
              >
                <span>Continue to Competition Selection</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* =========================================================================
            STEP 2: COMPETITION SELECTION & DYNAMIC PRICING
           ========================================================================= */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Select Competition Tracks
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Day 1 (Robo Rush) is mandatory for every team. Select at least one Day 2 competition track.
              </p>
            </div>

            {/* Day 1 Card - Locked */}
            <div className="rounded-2xl border-2 border-emerald-500/50 bg-emerald-50/30 p-4 sm:p-5">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      Day 1 • 9 Dec
                    </span>
                    <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      MANDATORY INCLUDED
                    </span>
                  </div>
                  <h4 className="text-base sm:text-lg font-bold text-slate-900">
                    Robo Rush
                  </h4>
                  <p className="text-xs text-slate-600 max-w-xl">
                    4-wheel robot car track with obstacles, speed gates, and tactical penalty zones. Teams race for the fastest qualifying lap.
                  </p>
                </div>
                <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0" />
              </div>
            </div>

            {/* Day 2 Options */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Day 2 Tracks (10 Dec 2026) — Choose 1 or Both
                </h4>
                <span className="text-[11px] font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-md border border-amber-200">
                  Select Both for only ₹100 extra!
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Track A: Robo Maze */}
                <div
                  onClick={() => toggleDay2("robo_maze")}
                  className={`cursor-pointer rounded-2xl border-2 p-4 sm:p-5 transition-all select-none ${
                    day2Events.includes("robo_maze")
                      ? "border-blue-600 bg-blue-50/40 shadow-sm"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="rounded-md bg-blue-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-700">
                        Day 2 Track A
                      </span>
                      <h5 className="text-base font-bold text-slate-900 mt-1">
                        Robo Maze
                      </h5>
                    </div>
                    <div
                      className={`h-5 w-5 rounded-full border flex items-center justify-center ${
                        day2Events.includes("robo_maze")
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-slate-300"
                      }`}
                    >
                      {day2Events.includes("robo_maze") && <Check className="h-3 w-3 stroke-[3]" />}
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 mt-2">
                    Labyrinth course navigation. Manually maneuver through turns and pop the checkpoint balloons in record time.
                  </p>
                </div>

                {/* Track B: Robo Soccer */}
                <div
                  onClick={() => toggleDay2("robo_soccer")}
                  className={`cursor-pointer rounded-2xl border-2 p-4 sm:p-5 transition-all select-none ${
                    day2Events.includes("robo_soccer")
                      ? "border-blue-600 bg-blue-50/40 shadow-sm"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="rounded-md bg-blue-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-700">
                        Day 2 Track B
                      </span>
                      <h5 className="text-base font-bold text-slate-900 mt-1">
                        Robo Soccer
                      </h5>
                    </div>
                    <div
                      className={`h-5 w-5 rounded-full border flex items-center justify-center ${
                        day2Events.includes("robo_soccer")
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-slate-300"
                      }`}
                    >
                      {day2Events.includes("robo_soccer") && <Check className="h-3 w-3 stroke-[3]" />}
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 mt-2">
                    2-bot head-to-head elimination. Tackle opponents, defend your goal line, and score winning goals.
                  </p>
                </div>
              </div>
            </div>

            {/* Dynamic Price Preview */}
            <div className="rounded-2xl border border-slate-200 bg-slate-900 text-white p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-slate-400">Total Team Registration</p>
                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl font-black text-white">₹{baseFee}</span>
                  <span className="text-xs text-slate-400">+ ₹{gatewayFee} gateway processing</span>
                </div>
                <p className="text-[11px] text-amber-300 mt-0.5">
                  Fee is charged per team ({member2Name ? "2" : member3Name ? "3" : "1"} members), not per participant.
                </p>
              </div>

              <div className="flex space-x-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex items-center justify-center space-x-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-xs font-bold text-slate-300 hover:bg-slate-700 min-h-[48px]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={handleProceedToReview}
                  className="flex-1 sm:flex-none flex items-center justify-center space-x-2 rounded-xl bg-amber-400 hover:bg-amber-300 px-6 py-3 text-xs sm:text-sm font-bold text-slate-950 transition-colors min-h-[48px]"
                >
                  <span>Review & Pay (₹{totalAmount})</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            STEP 3: REVIEW & PAYMENT GATEWAY INTEGRATION
           ========================================================================= */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Review & Confirm Registration
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Verify your team information before opening secure checkout.
              </p>
            </div>

            {/* Official Member Cashback Highlight */}
            <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 sm:p-5">
              <div className="flex items-start space-x-3">
                <Award className="h-6 w-6 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-amber-950">
                    Official Robotics Club Member Notice
                  </h4>
                  <p className="text-xs text-amber-900 leading-relaxed">
                    If you or your teammates are official members of the Robotics Club, you will receive a{" "}
                    <strong>₹50 physical cashback</strong> directly at the Robotics Club registration desk upon physical verification at the venue on competition day.
                  </p>
                </div>
              </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Team Roster Card */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Team Roster: <span className="text-slate-900">{teamName}</span>
                </h4>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                  <li className="flex justify-between border-b border-slate-200 pb-1.5">
                    <span className="font-medium">1. {member1Name} (Leader)</span>
                    <span className="font-mono text-slate-500">{member1Roll}</span>
                  </li>
                  {member2Name && (
                    <li className="flex justify-between border-b border-slate-200 pb-1.5">
                      <span className="font-medium">2. {member2Name}</span>
                      <span className="font-mono text-slate-500">{member2Roll}</span>
                    </li>
                  )}
                  {member3Name && (
                    <li className="flex justify-between border-b border-slate-200 pb-1.5">
                      <span className="font-medium">3. {member3Name}</span>
                      <span className="font-mono text-slate-500">{member3Roll}</span>
                    </li>
                  )}
                </ul>
                <div className="text-[11px] text-slate-500 pt-1">
                  Dispatch Phone: <span className="font-mono font-semibold text-slate-800">{primaryPhone}</span>
                </div>
              </div>

              {/* Fee Breakdown Card */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Payment Summary
                </h4>
                <div className="space-y-1.5 text-xs sm:text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>Base Registration ({isBothDay2 ? "All 3 Tracks" : "2 Tracks"})</span>
                    <span className="font-bold text-slate-900">₹{baseFee}.00</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Payment Gateway Fee (2.36% pass-through)</span>
                    <span className="font-bold text-slate-900">₹{gatewayFee}.00</span>
                  </div>
                  <div className="border-t border-slate-200 pt-2 flex justify-between text-base font-black text-slate-900">
                    <span>Total Amount Payable</span>
                    <span className="text-blue-600">₹{totalAmount}.00</span>
                  </div>
                </div>
                <div className="flex items-center space-x-1.5 text-[11px] text-slate-500 pt-1">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <span>Secured by Razorpay • Instant Pass Issuance</span>
                </div>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                disabled={isSubmitting}
                className="w-full sm:w-auto flex items-center justify-center space-x-1.5 rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50 min-h-[48px]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Tracks</span>
              </button>

              <button
                type="button"
                onClick={handlePayNow}
                disabled={isSubmitting}
                className="w-full sm:w-auto flex items-center justify-center space-x-2 rounded-xl bg-slate-900 hover:bg-slate-800 px-8 py-3.5 text-sm font-bold text-white transition-all shadow-md hover:shadow-lg disabled:opacity-60 min-h-[48px]"
              >
                {isSubmitting ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    <span>Processing Payment...</span>
                  </>
                ) : (
                  <>
                    <span>Proceed to Pay ₹{totalAmount}</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* =========================================================================
            STEP 4: CONFIRMED COMPETITOR PASS & DOWNLOAD / SHARE
            FAILSAFE: Renders ONLY when payment is explicitly confirmed
           ========================================================================= */}
        {step === 4 && isPaymentConfirmed && confirmedData && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="text-center space-y-2">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Team Registration Confirmed!
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                Your team is officially registered for ROBOX 2026. Keep your Team ID ready at the Open Auditorium on 9 Dec.
              </p>
            </div>

            {/* Official Competitor Badge Pass */}
            <div className="rounded-3xl border-2 border-slate-900 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white p-6 sm:p-8 shadow-2xl relative overflow-hidden">
              <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 h-64 w-64 rounded-full bg-blue-600/10 blur-3xl pointer-events-none" />

              {/* Pass Top Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-700 pb-4 gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Official Competitor Pass
                  </span>
                  <div className="text-lg font-bold text-white">ROBOX 2026</div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="rounded-md bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/40">
                    PAID • ₹{confirmedData.totalAmount}
                  </span>
                </div>
              </div>

              {/* Unique Team Code Highlight */}
              <div className="my-6 rounded-2xl bg-slate-800/80 border border-slate-700 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Team Identifier Code
                  </div>
                  <div className="text-2xl sm:text-3xl font-black font-mono text-amber-400 tracking-wider">
                    {confirmedData.teamCode}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(confirmedData.teamCode);
                    setCopiedCode(true);
                    setTimeout(() => setCopiedCode(false), 2000);
                  }}
                  className="flex items-center space-x-1.5 rounded-xl bg-slate-700 hover:bg-slate-600 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors"
                >
                  {copiedCode ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  <span>{copiedCode ? "Copied" : "Copy Code"}</span>
                </button>
              </div>

              {/* Pass Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div>
                  <div className="text-slate-400 text-[11px] uppercase tracking-wider">Team Name</div>
                  <div className="text-base font-bold text-white">{confirmedData.teamName}</div>
                </div>

                <div>
                  <div className="text-slate-400 text-[11px] uppercase tracking-wider">Registered Tracks</div>
                  <div className="text-xs font-semibold text-blue-300">
                    Robo Rush (Day 1) +{" "}
                    {confirmedData.day2Events.map((t) => (t === "robo_maze" ? "Robo Maze" : "Robo Soccer")).join(" + ")}
                  </div>
                </div>

                <div className="sm:col-span-2 pt-2 border-t border-slate-800">
                  <div className="text-slate-400 text-[11px] uppercase tracking-wider mb-1.5">
                    Team Members
                  </div>
                  <div className="space-y-1 text-xs text-slate-300">
                    <div>1. {confirmedData.member1Name} ({confirmedData.member1Roll}) - Leader</div>
                    {confirmedData.member2Name && (
                      <div>2. {confirmedData.member2Name} ({confirmedData.member2Roll})</div>
                    )}
                    {confirmedData.member3Name && (
                      <div>3. {confirmedData.member3Name} ({confirmedData.member3Roll})</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Member Cashback Reminder */}
              <div className="mt-6 rounded-xl bg-amber-400/10 border border-amber-400/30 p-3 text-[11px] text-amber-200">
                ⭐ <strong>Robotics Club Member Cashback:</strong> Visit the registration desk at the Open Auditorium on Dec 9 with your member ID to receive your <strong>₹50 cash rebate</strong>.
              </div>
            </div>

            {/* Ticket Actions: Download PNG & Share WhatsApp */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleDownloadTicket}
                disabled={isDownloading}
                className="flex items-center justify-center space-x-2 rounded-xl bg-slate-900 hover:bg-slate-800 px-5 py-3.5 text-xs sm:text-sm font-bold text-white transition-colors min-h-[48px]"
              >
                <Download className="h-4 w-4" />
                <span>{isDownloading ? "Generating Ticket..." : "Download Ticket (PNG)"}</span>
              </button>

              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="flex items-center justify-center space-x-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-3.5 text-xs sm:text-sm font-bold text-white transition-colors min-h-[48px]"
              >
                <Share2 className="h-4 w-4" />
                <span>Share Pass on WhatsApp</span>
              </button>
            </div>
          </div>
        )}

        {/* =========================================================================
            STEP 5: SWEET PAYMENT FAILED / INCOMPLETE SCREEN
           ========================================================================= */}
        {step === 5 && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="text-center space-y-3">
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 shadow-xs">
                <XCircle className="h-9 w-9" />
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Payment Incomplete or Failed
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                Your transaction could not be completed, or the checkout was exited before confirmation. No registration pass has been generated.
              </p>
            </div>

            {/* Error Detail Card */}
            <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-5 sm:p-6 space-y-4">
              <div className="flex items-start space-x-3 text-xs sm:text-sm text-rose-800">
                <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-bold text-rose-900">Failure Reason:</div>
                  <div className="font-medium text-rose-700">
                    {paymentFailureReason || "The payment transaction was cancelled, declined, or exited."}
                  </div>
                </div>
              </div>

              <div className="border-t border-rose-200/60 pt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700">
                {pendingTeamCode && (
                  <div>
                    <span className="text-slate-500 font-medium">Attempted Team ID:</span>
                    <div className="font-bold font-mono text-slate-900">{pendingTeamCode}</div>
                  </div>
                )}
                <div>
                  <span className="text-slate-500 font-medium">Registration Fee:</span>
                  <div className="font-bold text-slate-900">
                    ₹{totalAmount}.00 ({isBothDay2 ? "All 3 Arenas" : "2 Arenas"})
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-slate-500 border-t border-rose-200/60 pt-2">
                🔒 <strong>Payment Protection:</strong> If any amount was debited by your bank or UPI app, Razorpay and your bank will automatically refund it within 2–5 business days.
              </div>
            </div>

            {/* Actions: Try Again vs Start Over */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <button
                type="button"
                onClick={() => {
                  setErrorMessage(null);
                  setPaymentFailureReason(null);
                  setStep(3); // Go back to Review & Pay to retry immediately with same team details
                }}
                className="w-full sm:w-auto flex items-center justify-center space-x-2 rounded-xl bg-slate-900 hover:bg-slate-800 px-7 py-3.5 text-sm font-bold text-white transition-all shadow-md hover:shadow-lg min-h-[48px]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Try Payment Again (₹{totalAmount})</span>
              </button>

              <button
                type="button"
                onClick={handleResetAll}
                className="w-full sm:w-auto flex items-center justify-center space-x-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-6 py-3.5 text-sm font-bold text-slate-700 transition-colors min-h-[48px]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Start Over from Scratch</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* =========================================================================
          UPSELL MODAL: Add 2nd Competition Track for ₹100 Extra!
         ========================================================================= */}
      {showUpsellModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs animate-in fade-in">
          <div
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4 border border-slate-100 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
              <Flame className="h-6 w-6" />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                Upgrade to All 3 Arenas?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                You’ve selected one Day 2 competition track. For just{" "}
                <strong className="text-slate-900">₹100 extra</strong> (₹400 total), your team can compete in both{" "}
                <strong className="text-blue-600">Robo Maze</strong> and{" "}
                <strong className="text-blue-600">Robo Soccer</strong>!
              </p>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-3.5 text-xs text-amber-900">
              ⚡ Double your trophy chances and test your bot across all obstacle layouts and head-to-head matches.
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setDay2Events(["robo_maze", "robo_soccer"]);
                  setShowUpsellModal(false);
                  setStep(3);
                }}
                className="w-full flex items-center justify-center space-x-2 rounded-xl bg-amber-400 hover:bg-amber-300 px-4 py-3 text-xs sm:text-sm font-bold text-slate-950 transition-colors min-h-[46px]"
              >
                <span>Yes! Add Both Events for ₹100 Extra</span>
                <Sparkles className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowUpsellModal(false);
                  setStep(3);
                }}
                className="w-full flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-600 transition-colors min-h-[44px]"
              >
                No, continue with 1 Event (₹300)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
