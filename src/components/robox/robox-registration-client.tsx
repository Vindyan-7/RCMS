"use client";

import { useState, useRef, useEffect } from "react";
import Script from "next/script";
import Link from "next/link";
import {
  Users,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Flame,
  Shield,
  CreditCard,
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
  Clock,
  Layers,
  Flag,
  Upload,
  Image as ImageIcon,
  QrCode,
  Search,
  Trophy,
} from "lucide-react";
import {
  createRoboxOrder,
  verifyRoboxPayment,
  recordRoboxPaymentFailure,
  submitRoboxUpiRegistrationAction,
} from "@/actions/robox-actions";
import { ROBOX_PRICING, getRoboxFee } from "@/config/robox-pricing";
import {
  ROBOX_UPI_DETAILS,
  RoboxEffectiveState,
} from "@/config/robox-settings";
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

declare global {
  interface Window {
    Razorpay: any;
  }
}

export function RoboxRegistrationClient({
  effectiveState = "UPI_MANUAL",
}: {
  effectiveState?: RoboxEffectiveState;
}) {
  // Step State: 1 = Team Info, 2 = Event Selection, 3 = Review & Pay, 4 = Pass/Submitted, 5 = Payment Failed
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  const isUpiMode = effectiveState === "UPI_MANUAL";
  const isRazorpayMode = effectiveState === "RAZORPAY";

  // Container ref to control top-scrolling on step transition
  const wizardContainerRef = useRef<HTMLDivElement>(null);

  // Input Refs for scrolling directly to mistakes
  const teamNameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const member1NameRef = useRef<HTMLInputElement>(null);
  const member1RollRef = useRef<HTMLInputElement>(null);
  const member2RollRef = useRef<HTMLInputElement>(null);
  const member3RollRef = useRef<HTMLInputElement>(null);
  const day1CardRef = useRef<HTMLDivElement>(null);
  const day2CardRef = useRef<HTMLDivElement>(null);
  const utrInputRef = useRef<HTMLInputElement>(null);
  const screenshotCardRef = useRef<HTMLLabelElement>(null);

  // Field-specific validation errors for inline feedback
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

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

  // Event Selection:
  // Neither Day 1 nor Day 2 is auto-selected; users must actively choose their tracks
  const [day1Selected, setDay1Selected] = useState(false);
  // Day 2 Events: 'robo_maze', 'robo_soccer'
  const [day2Events, setDay2Events] = useState<string[]>([]);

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
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [shareToast, setShareToast] = useState<string | null>(null);
  const [cachedPassBlob, setCachedPassBlob] = useState<Blob | null>(null);
  const [cachedPassFile, setCachedPassFile] = useState<File | null>(null);

  // Manual UPI Screenshot States
  const [upiTransactionId, setUpiTransactionId] = useState("");
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [submittedPendingData, setSubmittedPendingData] = useState<{
    teamCode: string;
    teamName: string;
    totalAmount: number;
    upiTransactionId: string;
    day2Events: string[];
    member1Name: string;
    member1Roll: string;
    member2Name?: string;
    member2Roll?: string;
    member3Name?: string;
    member3Roll?: string;
  } | null>(null);

  // Calculations (Driven centrally from src/config/robox-pricing.ts)
  // UPI Screenshot mode charges ₹0 transaction/gateway fee; Razorpay standby applies gateway fee.
  const { isBoth: isBothDay2, baseFee, gatewayFee, totalAmount } = getRoboxFee(
    day2Events.length,
    isRazorpayMode ? "RAZORPAY" : "UPI_MANUAL"
  );

  // Auto-scroll wizard to the top whenever step changes
  useEffect(() => {
    if (wizardContainerRef.current) {
      const topOffset = wizardContainerRef.current.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top: Math.max(0, topOffset), behavior: "smooth" });
    }
  }, [step]);

  // Clean helper to clear specific field error
  const clearFieldError = (field: string) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  // Live Validity Check for Step 1
  const cleanPhone = primaryPhone.replace(/\D/g, "");
  const isTeamNameValid = teamName.trim().length > 0;
  const isPhoneValid = cleanPhone.length === 10;
  const isEmailValid = primaryEmail.trim().length > 0 && primaryEmail.includes("@") && primaryEmail.includes(".");
  const isMember1NameValid = member1Name.trim().length > 0;
  const isMember1RollValid = member1Roll.trim().length > 0;
  const isMember2Valid = !member2Name.trim() || member2Roll.trim().length > 0;
  const isMember3Valid = !member3Name.trim() || member3Roll.trim().length > 0;

  const isStep1Valid =
    isTeamNameValid &&
    isPhoneValid &&
    isEmailValid &&
    isMember1NameValid &&
    isMember1RollValid &&
    isMember2Valid &&
    isMember3Valid;

  // Live Validity Check for Step 2
  const isStep2Valid = day1Selected && day2Events.length > 0;

  // Live Validity Check for Step 3 (Manual UPI Screenshot)
  const isUtrValid = upiTransactionId.length === UTR_DIGIT_LENGTH;
  const isScreenshotValid = screenshotFile !== null;
  const isStep3UpiValid = isUtrValid && isScreenshotValid;

  // Toggle Day 1 Event
  const toggleDay1 = () => {
    const nextVal = !day1Selected;
    setDay1Selected(nextVal);
    if (nextVal) {
      clearFieldError("day1");
    }
  };

  // Toggle Day 2 Event
  const toggleDay2 = (trackKey: string) => {
    clearFieldError("day2");
    if (day2Events.includes(trackKey)) {
      setDay2Events(day2Events.filter((k) => k !== trackKey));
    } else {
      setDay2Events([...day2Events, trackKey]);
    }
  };

  // Step 1 Validation & Mistake Auto-Scroll
  const handleNextFromStep1 = () => {
    setErrorMessage(null);

    // 1. Team Name Check
    if (!isTeamNameValid) {
      setFieldErrors({ teamName: "Please enter your team name." });
      teamNameRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      teamNameRef.current?.focus();
      return;
    }

    // 2. Phone Check (Strict 10 digits)
    if (!isPhoneValid) {
      setFieldErrors({ primaryPhone: "Please enter a valid 10-digit mobile number." });
      phoneRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      phoneRef.current?.focus();
      return;
    }

    // 3. Email Check
    if (!isEmailValid) {
      setFieldErrors({ primaryEmail: "Please enter a valid email address." });
      emailRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      emailRef.current?.focus();
      return;
    }

    // 4. Member 1 Name & Roll
    if (!isMember1NameValid) {
      setFieldErrors({ member1Name: "Team Leader Name is required." });
      member1NameRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      member1NameRef.current?.focus();
      return;
    }
    if (!isMember1RollValid) {
      setFieldErrors({ member1Roll: "Team Leader Roll Number is required." });
      member1RollRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      member1RollRef.current?.focus();
      return;
    }

    // 5. Member 2 Roll if Member 2 Name entered
    if (member2Name.trim() && !member2Roll.trim()) {
      setFieldErrors({ member2Roll: "Member 2 Roll Number is required when name is entered." });
      member2RollRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      member2RollRef.current?.focus();
      return;
    }

    // 6. Member 3 Roll if Member 3 Name entered
    if (member3Name.trim() && !member3Roll.trim()) {
      setFieldErrors({ member3Roll: "Member 3 Roll Number is required when name is entered." });
      member3RollRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      member3RollRef.current?.focus();
      return;
    }

    // Everything is valid -> move to Step 2
    setFieldErrors({});
    setStep(2);
  };

  // Step 2 Proceed (with Upsell Check & Mistake Auto-Scroll)
  const handleProceedToReview = () => {
    setErrorMessage(null);

    // Check Day 1 selection
    if (!day1Selected) {
      setFieldErrors({ day1: "Please select at least one event on Day 1 (Robo Rush) to proceed." });
      day1CardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    // Check Day 2 selection
    if (day2Events.length === 0) {
      setFieldErrors({ day2: "Please select at least one Day 2 competition track." });
      day2CardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setFieldErrors({});

    // Upsell modal if only 1 Day 2 track selected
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
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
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
    setDay1Selected(false);
    setDay2Events([]);
    setShowUpsellModal(false);
    setIsSubmitting(false);
    setErrorMessage(null);
    setPaymentFailureReason(null);
    setPendingTeamCode(null);
    setConfirmedData(null);
    setIsPaymentConfirmed(false);
    setUpiTransactionId("");
    setScreenshotFile(null);
    setScreenshotPreview(null);
    setSubmittedPendingData(null);
    setCachedPassBlob(null);
    setCachedPassFile(null);
    setShareToast(null);
    setFieldErrors({});
    setStep(1);
  };

  // Manual UPI Screenshot Selection + Client-side Compression
  const handleScreenshotChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setErrorMessage(null);
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setErrorMessage("Please upload a valid JPG, PNG, or WEBP payment screenshot.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage("Screenshot file is too large (max 10MB before compression).");
      return;
    }

    const compressed = await compressPaymentScreenshot(file);
    setScreenshotFile(compressed);
    clearFieldError("screenshot");
    const reader = new FileReader();
    reader.onload = () => setScreenshotPreview(String(reader.result || ""));
    reader.readAsDataURL(compressed);
  };

  // Submit Registration via Manual UPI Screenshot & UTR (Click-to-Guide Validation)
  const handleSubmitUpiRegistration = async () => {
    setErrorMessage(null);

    // 1. Validate 12-digit UTR & auto-scroll/focus if incomplete
    if (!isUtrValid) {
      const msg =
        upiTransactionId.length === 0
          ? "Please enter your 12-digit UPI Transaction / UTR Reference ID."
          : `Check UTR — entered ${upiTransactionId.length}/${UTR_DIGIT_LENGTH} digits. It must be exact 12 digits.`;
      setFieldErrors({ upiTransactionId: msg });
      utrInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      utrInputRef.current?.focus();
      return;
    }

    // 2. Validate payment screenshot & auto-scroll if missing
    if (!isScreenshotValid || !screenshotFile) {
      setFieldErrors({
        screenshot: `Please upload your ₹${totalAmount} UPI payment screenshot to complete registration.`,
      });
      screenshotCardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setFieldErrors({});
    const cleanUtr = upiTransactionId;

    setIsSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("teamName", teamName.trim());
      fd.append("primaryPhone", primaryPhone.trim());
      fd.append("primaryEmail", primaryEmail.trim());
      fd.append("member1Name", member1Name.trim());
      fd.append("member1Roll", member1Roll.trim());
      fd.append("member2Name", member2Name.trim());
      fd.append("member2Roll", member2Roll.trim());
      fd.append("member3Name", member3Name.trim());
      fd.append("member3Roll", member3Roll.trim());
      fd.append("day2Events", JSON.stringify(day2Events));
      fd.append("upiTransactionId", cleanUtr);
      fd.append("screenshot", screenshotFile);

      const res = await submitRoboxUpiRegistrationAction(fd);
      if (!res.success || !res.teamCode) {
        setErrorMessage(res.error || "Could not submit your registration. Please check details and retry.");
        setIsSubmitting(false);
        return;
      }

      setSubmittedPendingData({
        teamCode: res.teamCode,
        teamName: teamName.trim(),
        totalAmount: res.totalAmount || totalAmount,
        upiTransactionId: res.upiTransactionId || cleanUtr.toUpperCase(),
        day2Events: [...day2Events],
        member1Name: member1Name.trim(),
        member1Roll: member1Roll.trim().toUpperCase(),
        member2Name: member2Name.trim() || undefined,
        member2Roll: member2Roll.trim().toUpperCase() || undefined,
        member3Name: member3Name.trim() || undefined,
        member3Roll: member3Roll.trim().toUpperCase() || undefined,
      });
      setStep(4);
    } catch (err: any) {
      setErrorMessage(err.message || "Unexpected error while submitting registration.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Initiate Payment & Razorpay Checkout
  const handlePayNow = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    setPaymentFailureReason(null);

    try {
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
        setErrorMessage("Failed to load Razorpay payment SDK. Please disable ad-blockers, check your connection, and retry.");
        setIsSubmitting(false);
        return;
      }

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
          contact: cleanPhone,
        },
        theme: {
          color: "#0f172a",
        },
        handler: async function (response: any) {
          setIsSubmitting(true);
          const verifyRes = await verifyRoboxPayment({
            razorpayPaymentId: response.razorpay_payment_id,
            razorpayOrderId: response.razorpay_order_id,
            razorpaySignature: response.razorpay_signature,
            teamCode: currentTeamCode,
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

  // Pre-generate pass image blob and File object as soon as confirmedData arrives in Step 4
  useEffect(() => {
    if (step === 4 && confirmedData) {
      generateRoboxPassBlob(confirmedData)
        .then((blob) => {
          if (blob) {
            setCachedPassBlob(blob);
            setCachedPassFile(
              new File([blob], `ROBOX_Pass_${confirmedData.teamCode}.png`, {
                type: "image/png",
              })
            );
          }
        })
        .catch((err) => {
          console.warn("Pass pre-generation failed:", err);
        });
    }
  }, [step, confirmedData]);

  // Download Ticket PNG (shared canvas helper)
  const handleDownloadTicket = () => {
    if (!confirmedData) return;
    setIsDownloading(true);
    downloadRoboxPassPng(confirmedData);
    setIsDownloading(false);
  };

  // WhatsApp Share (shared helper)
  const handleWhatsAppShare = async () => {
    if (!confirmedData) return;
    setIsSharing(true);
    setShareToast(null);
    const { toastMessage } = await shareRoboxPassOnWhatsApp(
      confirmedData,
      cachedPassBlob,
      cachedPassFile
    );
    if (toastMessage) {
      setShareToast(toastMessage);
    }
    setIsSharing(false);
  };

  // ---------------------------------------------------------------------------
  // STATUS GATES (OFF: Opening Soon / Closed, or Auto-Completed after Dec 12)
  // ---------------------------------------------------------------------------
  if (effectiveState === "COMPLETED") {
    return (
      <div
        id="register"
        className="relative rounded-3xl border border-slate-200 bg-white shadow-xl overflow-hidden scroll-mt-24"
      >
        <div className="h-2 bg-gradient-to-r from-emerald-500 via-blue-600 to-amber-400" />
        <div className="p-8 sm:p-12 text-center space-y-5">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 shadow-xs">
            <Trophy className="h-8 w-8" />
          </div>
          <div className="space-y-2 max-w-lg mx-auto">
            <span className="inline-block rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              11–12 December 2026 • Concluded
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              ROBOX 2026 Event Has Been Completed!
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Thank you to every competing team, volunteer, and supporter who made ROBOX 2026 unforgettable! View all official winners, final timings, and tournament brackets on our results report page.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/robox#leaderboards"
              className="inline-flex items-center justify-center space-x-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 px-6 py-3 text-xs sm:text-sm font-black transition-colors shadow-md"
            >
              <Trophy className="h-4 w-4" />
              <span>View Official Winners &amp; Rankings</span>
            </Link>
            <a
              href="#team-lookup"
              className="inline-flex items-center justify-center space-x-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 px-6 py-3 text-xs sm:text-sm font-bold transition-colors"
            >
              <Search className="h-4 w-4 text-blue-600" />
              <span>Lookup Team Record</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (effectiveState === "OPENING_SOON" || effectiveState === "CLOSED") {
    const isOpeningSoon = effectiveState === "OPENING_SOON";
    return (
      <div
        id="register"
        className="relative rounded-3xl border border-slate-200 bg-white shadow-xl overflow-hidden scroll-mt-24"
      >
        <div className="h-2 bg-gradient-to-r from-amber-400 via-orange-500 to-slate-700" />
        <div className="p-8 sm:p-12 text-center space-y-5">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 shadow-xs">
            <Clock className="h-8 w-8" />
          </div>
          <div className="space-y-2 max-w-lg mx-auto">
            <span className="inline-block rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-700">
              {isOpeningSoon ? "Launching Shortly" : "Registrations Paused / Closed"}
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {isOpeningSoon
                ? "Registrations Will Open Soon!"
                : "Registrations Are Closed — Stay Tuned for the Event!"}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {isOpeningSoon
                ? "Team entries for ROBOX 2026 (11–12 Dec 2026) are opening shortly. Keep your 1–3 member team details ready and check back soon!"
                : "Team registrations for ROBOX 2026 are currently closed. Already submitted your team? Enter your Team Code below to check confirmation status or download your Competitor Pass."}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/robox"
              className="inline-flex items-center justify-center space-x-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 text-xs sm:text-sm font-bold transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to ROBOX Overview</span>
            </Link>
            <a
              href="#team-lookup"
              className="inline-flex items-center justify-center space-x-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 px-6 py-3 text-xs sm:text-sm font-bold transition-colors"
            >
              <Search className="h-4 w-4 text-blue-600" />
              <span>Check Team Confirmation</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={wizardContainerRef}
      id="register"
      className="relative rounded-3xl border border-slate-200 bg-white shadow-xl overflow-hidden scroll-mt-24"
    >
      {/* Razorpay Script */}
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />

      {/* Header Accent Bar */}
      <div className="h-2 bg-gradient-to-r from-amber-400 via-blue-600 to-indigo-600" />

      <div className="p-5 sm:p-8 md:p-10">
        {/* =========================================================================
            MILESTONE CHECKPOINT PROGRESS STEPPER (Steps 1, 2, 3)
           ========================================================================= */}
        {step <= 3 && (
          <div className="mb-8">
            <div className="relative flex items-center justify-between">
              {/* Connecting Background Line */}
              <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-1 bg-slate-200 z-0" />
              {/* Connecting Active Filled Line */}
              <div
                className="absolute left-6 top-1/2 -translate-y-1/2 h-1 bg-amber-400 transition-all duration-300 z-0"
                style={{
                  width: step === 1 ? "0%" : step === 2 ? "50%" : "100%",
                }}
              />

              {/* Checkpoint 1: Team Info */}
              <div className="relative z-10 flex flex-col items-center">
                <div
                  className={`h-9 w-9 sm:h-10 sm:w-10 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm transition-all duration-300 ${
                    step > 1
                      ? "bg-emerald-500 text-white shadow-xs ring-4 ring-emerald-100"
                      : step === 1
                      ? "bg-amber-400 text-slate-950 font-black shadow-md ring-4 ring-amber-100 scale-105"
                      : "bg-slate-200 text-slate-600 border border-slate-300"
                  }`}
                >
                  {step > 1 ? <Check className="h-4 w-4 stroke-[3]" /> : "1"}
                </div>
                <span className={`text-[10px] sm:text-xs font-semibold mt-1.5 ${step === 1 ? "text-slate-900 font-bold" : "text-slate-500"}`}>
                  Team Info
                </span>
              </div>

              {/* Checkpoint 2: Tracks */}
              <div className="relative z-10 flex flex-col items-center">
                <div
                  className={`h-9 w-9 sm:h-10 sm:w-10 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm transition-all duration-300 ${
                    step > 2
                      ? "bg-emerald-500 text-white shadow-xs ring-4 ring-emerald-100"
                      : step === 2
                      ? "bg-amber-400 text-slate-950 font-black shadow-md ring-4 ring-amber-100 scale-105"
                      : "bg-slate-200 text-slate-600 border border-slate-300"
                  }`}
                >
                  {step > 2 ? <Check className="h-4 w-4 stroke-[3]" /> : "2"}
                </div>
                <span className={`text-[10px] sm:text-xs font-semibold mt-1.5 ${step === 2 ? "text-slate-900 font-bold" : "text-slate-500"}`}>
                  Select Tracks
                </span>
              </div>

              {/* Checkpoint 3: Payment */}
              <div className="relative z-10 flex flex-col items-center">
                <div
                  className={`h-9 w-9 sm:h-10 sm:w-10 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm transition-all duration-300 ${
                    step === 3
                      ? "bg-amber-400 text-slate-950 font-black shadow-md ring-4 ring-amber-100 scale-105"
                      : "bg-slate-200 text-slate-600 border border-slate-300"
                  }`}
                >
                  3
                </div>
                <span className={`text-[10px] sm:text-xs font-semibold mt-1.5 ${step === 3 ? "text-slate-900 font-bold" : "text-slate-500"}`}>
                  Review & Pay
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Global Error Alert */}
        {errorMessage && (
          <div className="mb-6 flex items-start space-x-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs sm:text-sm text-red-700 animate-in fade-in">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-500 mt-0.5" />
            <p className="flex-1 font-medium">{errorMessage}</p>
          </div>
        )}

        {/* =========================================================================
            STEP 1: TEAM & MEMBER DETAILS
           ========================================================================= */}
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Team & Contact Details
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Provide your team name and WhatsApp contact. All event updates and pass badges will be tied to this primary contact.
              </p>
            </div>

            {/* Team Info Card */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 sm:p-6 space-y-4">
              {/* Team Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Team Name <span className="text-red-500">*</span>
                </label>
                <input
                  ref={teamNameRef}
                  type="text"
                  value={teamName}
                  onChange={(e) => {
                    setTeamName(e.target.value);
                    clearFieldError("teamName");
                  }}
                  placeholder="e.g. RoverX, MechaWolves"
                  className={`w-full rounded-xl border bg-white px-4 py-3 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none transition-all ${
                    fieldErrors.teamName
                      ? "border-rose-500 ring-2 ring-rose-300 bg-rose-50/30"
                      : "border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  }`}
                />
                {fieldErrors.teamName && (
                  <p className="text-xs font-bold text-rose-600 flex items-center gap-1 mt-1">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {fieldErrors.teamName}
                  </p>
                )}
              </div>

              {/* Contact Info (2 Columns) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* WhatsApp Phone */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      WhatsApp Contact <span className="text-red-500">*</span>
                    </label>
                    <span
                      className={`text-[10px] font-mono font-semibold ${
                        cleanPhone.length === 10 ? "text-emerald-600" : "text-slate-400"
                      }`}
                    >
                      {cleanPhone.length}/10 digits
                    </span>
                  </div>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <input
                      ref={phoneRef}
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={primaryPhone}
                      onChange={(e) => {
                        const numsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
                        setPrimaryPhone(numsOnly);
                        clearFieldError("primaryPhone");
                      }}
                      placeholder="10-digit number"
                      className={`w-full rounded-xl border bg-white pl-10 pr-4 py-3 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none transition-all ${
                        fieldErrors.primaryPhone
                          ? "border-rose-500 ring-2 ring-rose-300 bg-rose-50/30"
                          : "border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                      }`}
                    />
                  </div>
                  {fieldErrors.primaryPhone && (
                    <p className="text-xs font-bold text-rose-600 flex items-center gap-1 mt-1">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {fieldErrors.primaryPhone}
                    </p>
                  )}
                </div>

                {/* Email Address */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Primary Email <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <input
                      ref={emailRef}
                      type="email"
                      value={primaryEmail}
                      onChange={(e) => {
                        setPrimaryEmail(e.target.value);
                        clearFieldError("primaryEmail");
                      }}
                      placeholder="e.g. leader@gmail.com"
                      className={`w-full rounded-xl border bg-white pl-10 pr-4 py-3 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none transition-all ${
                        fieldErrors.primaryEmail
                          ? "border-rose-500 ring-2 ring-rose-300 bg-rose-50/30"
                          : "border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                      }`}
                    />
                  </div>
                  {fieldErrors.primaryEmail && (
                    <p className="text-xs font-bold text-rose-600 flex items-center gap-1 mt-1">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {fieldErrors.primaryEmail}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Team Roster */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Team Members (1 to 3 allowed)
                </h4>
                <span className="text-xs text-slate-500">Cross-department teams allowed</span>
              </div>

              {/* Member 1 (Leader - Mandatory) */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                    1
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Team Leader (Member 1) <span className="text-red-500">*</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <input
                      ref={member1NameRef}
                      type="text"
                      value={member1Name}
                      onChange={(e) => {
                        setMember1Name(e.target.value);
                        clearFieldError("member1Name");
                      }}
                      placeholder="Full Name *"
                      className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none transition-all ${
                        fieldErrors.member1Name
                          ? "border-rose-500 ring-2 ring-rose-300 bg-rose-50/30"
                          : "border-slate-300 focus:border-blue-600"
                      }`}
                    />
                    {fieldErrors.member1Name && (
                      <p className="text-[11px] font-bold text-rose-600">{fieldErrors.member1Name}</p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <input
                      ref={member1RollRef}
                      type="text"
                      value={member1Roll}
                      onChange={(e) => {
                        setMember1Roll(e.target.value.toUpperCase());
                        clearFieldError("member1Roll");
                      }}
                      placeholder="Roll Number (e.g. 22CS045) *"
                      className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none transition-all uppercase ${
                        fieldErrors.member1Roll
                          ? "border-rose-500 ring-2 ring-rose-300 bg-rose-50/30"
                          : "border-slate-300 focus:border-blue-600"
                      }`}
                    />
                    {fieldErrors.member1Roll && (
                      <p className="text-[11px] font-bold text-rose-600">{fieldErrors.member1Roll}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Member 2 (Optional) */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 text-[10px] font-bold text-slate-700">
                    2
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Member 2 (Optional)
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={member2Name}
                    onChange={(e) => setMember2Name(e.target.value)}
                    placeholder="Full Name (Optional)"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                  />
                  <div className="space-y-1">
                    <input
                      ref={member2RollRef}
                      type="text"
                      value={member2Roll}
                      onChange={(e) => {
                        setMember2Roll(e.target.value.toUpperCase());
                        clearFieldError("member2Roll");
                      }}
                      placeholder="Roll Number"
                      className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none transition-all uppercase ${
                        fieldErrors.member2Roll
                          ? "border-rose-500 ring-2 ring-rose-300 bg-rose-50/30"
                          : "border-slate-300 focus:border-blue-600"
                      }`}
                    />
                    {fieldErrors.member2Roll && (
                      <p className="text-[11px] font-bold text-rose-600">{fieldErrors.member2Roll}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Member 3 (Optional) */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 text-[10px] font-bold text-slate-700">
                    3
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Member 3 (Optional)
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={member3Name}
                    onChange={(e) => setMember3Name(e.target.value)}
                    placeholder="Full Name (Optional)"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                  />
                  <div className="space-y-1">
                    <input
                      ref={member3RollRef}
                      type="text"
                      value={member3Roll}
                      onChange={(e) => {
                        setMember3Roll(e.target.value.toUpperCase());
                        clearFieldError("member3Roll");
                      }}
                      placeholder="Roll Number"
                      className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none transition-all uppercase ${
                        fieldErrors.member3Roll
                          ? "border-rose-500 ring-2 ring-rose-300 bg-rose-50/30"
                          : "border-slate-300 focus:border-blue-600"
                      }`}
                    />
                    {fieldErrors.member3Roll && (
                      <p className="text-[11px] font-bold text-rose-600">{fieldErrors.member3Roll}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Step 1 Actions: Dynamic High Contrast vs Translucent Button */}
            <div className="flex justify-end pt-4">
              <button
                type="button"
                onClick={handleNextFromStep1}
                className={
                  isStep1Valid
                    ? "w-full sm:w-auto flex items-center justify-center space-x-2 rounded-xl bg-amber-400 hover:bg-amber-300 px-8 py-3.5 text-sm font-black text-slate-950 transition-all duration-200 shadow-lg shadow-amber-400/40 ring-4 ring-amber-300/50 hover:scale-[1.02] cursor-pointer min-h-[48px]"
                    : "w-full sm:w-auto flex items-center justify-center space-x-2 rounded-xl bg-slate-200 text-slate-500 border border-slate-300 px-8 py-3.5 text-sm font-bold opacity-45 cursor-pointer hover:opacity-75 transition-all min-h-[48px]"
                }
              >
                <span>Continue to Select Tracks</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* =========================================================================
            STEP 2: COMPETITION TRACKS (DAY 1 vs DAY 2 WITH EXPLICIT SEPARATION)
           ========================================================================= */}
        {step === 2 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Select Competition Arenas
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Select your Day 1 foundation arena, then choose one or both Day 2 arenas.
              </p>
            </div>

            {/* DAY 1 SECTION */}
            <div ref={day1CardRef} className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-200 flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  Day 1 Competition • 11 Dec 2026
                </span>
                <span className="text-xs font-bold text-slate-500">
                  {day1Selected ? (
                    <span className="text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="h-4 w-4" /> Selected
                    </span>
                  ) : (
                    "Tap Card to Select"
                  )}
                </span>
              </div>

              {/* Day 1: Robo Rush Card (Clickable Toggle) */}
              <div
                onClick={toggleDay1}
                className={`cursor-pointer rounded-2xl border-2 p-5 transition-all select-none ${
                  day1Selected
                    ? "border-emerald-600 bg-emerald-50/40 shadow-sm ring-2 ring-emerald-400/30"
                    : fieldErrors.day1
                    ? "border-rose-500 bg-rose-50/30 ring-2 ring-rose-400/30"
                    : "border-slate-200 hover:border-slate-300 bg-white"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                        Day 1 Arena
                      </span>
                      <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                        FOUNDATION OBSTACLE RUN
                      </span>
                    </div>
                    <h4 className="text-base sm:text-lg font-bold text-slate-900 mt-1">
                      Robo Rush (Obstacle Time Trial)
                    </h4>
                    <p className="text-xs text-slate-600 max-w-xl">
                      4-wheel robot car track with speed gates, tight turns, and tactical penalty zones. Teams race for the fastest qualifying lap.
                    </p>
                  </div>
                  <div
                    className={`h-6 w-6 rounded-full border flex items-center justify-center shrink-0 mt-1 ${
                      day1Selected
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    {day1Selected && <Check className="h-4 w-4 stroke-[3]" />}
                  </div>
                </div>
              </div>

              {fieldErrors.day1 && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-bold text-rose-700 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{fieldErrors.day1}</span>
                </div>
              )}
            </div>

            {/* PROMINENT VISUAL DIVIDER BETWEEN DAY 1 AND DAY 2 */}
            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t-2 border-dashed border-slate-300" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-white px-4 text-xs font-black uppercase tracking-widest text-blue-700 border border-blue-200 rounded-full py-1 shadow-xs flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5" />
                  Day 2 Competitions • 12 Dec 2026
                </span>
              </div>
            </div>

            {/* DAY 2 SECTION */}
            <div ref={day2CardRef} className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Choose 1 or Both Day 2 Arenas
                </h4>
                <span className="text-[11px] font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-md border border-amber-200">
                  Select Both for only ₹{ROBOX_PRICING.UPGRADE_DIFFERENCE} extra!
                </span>
              </div>

              {/* Warning if Day 2 selected without Day 1 */}
              {!day1Selected && day2Events.length > 0 && (
                <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 text-xs font-medium text-amber-900 flex items-center gap-2 animate-in fade-in">
                  <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>
                    <strong>Note:</strong> Please also select Day 1 (Robo Rush) above to qualify your team registration.
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Track A: Robo Maze */}
                <div
                  onClick={() => toggleDay2("robo_maze")}
                  className={`cursor-pointer rounded-2xl border-2 p-4 sm:p-5 transition-all select-none ${
                    day2Events.includes("robo_maze")
                      ? "border-blue-600 bg-blue-50/40 shadow-sm ring-2 ring-blue-400/20"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="rounded-md bg-blue-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-700">
                        Day 2 Arena A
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
                    Labyrinth course navigation. Maneuver through turns and pop the checkpoint balloons in record time.
                  </p>
                </div>

                {/* Track B: Robo Soccer */}
                <div
                  onClick={() => toggleDay2("robo_soccer")}
                  className={`cursor-pointer rounded-2xl border-2 p-4 sm:p-5 transition-all select-none ${
                    day2Events.includes("robo_soccer")
                      ? "border-blue-600 bg-blue-50/40 shadow-sm ring-2 ring-blue-400/20"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="rounded-md bg-blue-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-700">
                        Day 2 Arena B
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
                    2-bot head-to-head clash in turf arena. Tackle opponents, defend your goal line, and score winning goals.
                  </p>
                </div>
              </div>

              {fieldErrors.day2 && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-bold text-rose-700 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{fieldErrors.day2}</span>
                </div>
              )}
            </div>

            {/* Dynamic Price Preview */}
            <div className="rounded-2xl border border-slate-200 bg-slate-900 text-white p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-slate-400">Total Team Registration Fee</p>
                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl font-black text-white">₹{baseFee}</span>
                  {gatewayFee > 0 && (
                    <span className="text-xs text-slate-400">+ ₹{gatewayFee} gateway processing</span>
                  )}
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
                  className={
                    isStep2Valid
                      ? "flex-1 sm:flex-none flex items-center justify-center space-x-2 rounded-xl bg-amber-400 hover:bg-amber-300 px-6 py-3.5 text-xs sm:text-sm font-black text-slate-950 transition-all shadow-lg shadow-amber-400/40 ring-4 ring-amber-300/50 hover:scale-[1.02] cursor-pointer min-h-[48px]"
                      : "flex-1 sm:flex-none flex items-center justify-center space-x-2 rounded-xl bg-slate-700 text-slate-400 border border-slate-600 px-6 py-3.5 text-xs sm:text-sm font-bold opacity-50 cursor-pointer hover:opacity-75 transition-all min-h-[48px]"
                  }
                >
                  <span>Review & Pay (₹{totalAmount})</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            STEP 3: REVIEW & CHECKOUT
           ========================================================================= */}
        {step === 3 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Review Registration Details
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Please verify your team roster and selected competition tracks before completing payment.
              </p>
            </div>

            {/* Summary Card */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 sm:p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-slate-200">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Team Name
                  </span>
                  <p className="text-base font-bold text-slate-900 mt-0.5">{teamName}</p>
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    WhatsApp & Email
                  </span>
                  <p className="text-xs sm:text-sm font-semibold text-slate-900 mt-0.5">
                    +91 {cleanPhone} • {primaryEmail}
                  </p>
                </div>
              </div>

              {/* Roster Summary */}
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Confirmed Members
                </span>
                <div className="mt-2 space-y-1.5 text-xs sm:text-sm font-semibold text-slate-800">
                  <div className="flex items-center space-x-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                    <span>
                      {member1Name} ({member1Roll}) <span className="text-blue-600 font-bold">• Leader</span>
                    </span>
                  </div>
                  {member2Name && (
                    <div className="flex items-center space-x-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                      <span>
                        {member2Name} ({member2Roll})
                      </span>
                    </div>
                  )}
                  {member3Name && (
                    <div className="flex items-center space-x-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                      <span>
                        {member3Name} ({member3Roll})
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Chosen Arenas */}
              <div className="pt-3 border-t border-slate-200">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Selected Arenas
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  <span className="rounded-lg bg-emerald-100 text-emerald-800 px-2.5 py-1 text-xs font-bold">
                    Robo Rush (Day 1)
                  </span>
                  {day2Events.map((t) => (
                    <span key={t} className="rounded-lg bg-blue-100 text-blue-800 px-2.5 py-1 text-xs font-bold">
                      {t === "robo_maze" ? "Robo Maze (Day 2)" : "Robo Soccer (Day 2)"}
                    </span>
                  ))}
                </div>
              </div>

              {/* Pricing Breakdown */}
              <div className="pt-3 border-t border-slate-200 flex justify-between items-center text-xs text-slate-600">
                <span>Base Registration Fee</span>
                <span className="font-bold text-slate-900">₹{baseFee}.00</span>
              </div>
              <div className="flex justify-between items-center text-xs text-slate-600">
                <span>
                  {isUpiMode ? "Direct UPI Transaction Fee" : "Gateway Processing Fee (2.36%)"}
                </span>
                {isUpiMode ? (
                  <span className="font-bold text-emerald-600">₹0.00 (Free)</span>
                ) : (
                  <span className="font-bold text-slate-900">₹{gatewayFee}.00</span>
                )}
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-200 text-sm font-bold text-slate-900">
                <span>Total Payable</span>
                <span className="text-lg font-black text-blue-600">₹{totalAmount}.00</span>
              </div>
            </div>

            {/* Member Cashback Reminder */}
            <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 sm:p-5 flex items-start space-x-3">
              <Award className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h5 className="text-xs sm:text-sm font-bold text-amber-950">
                  Robotics Club Members Cashback
                </h5>
                <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
                  Club members receive a <strong>₹{ROBOX_PRICING.MEMBER_CASHBACK} cash rebate</strong> at the Robotics Club desk on competition day upon physical verification of membership.
                </p>
              </div>
            </div>

            {/* DIRECT UPI QR + SCREENSHOT PAYMENT SECTION */}
            {isUpiMode && (
              <div className="rounded-2xl border-2 border-blue-200 bg-blue-50/40 p-5 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-blue-200/70 pb-3">
                  <div className="flex items-center space-x-2">
                    <QrCode className="h-5 w-5 text-blue-600" />
                    <h4 className="text-sm sm:text-base font-black text-slate-900">
                      Step 1: Pay ₹{totalAmount}.00 via PhonePe / GPay / Paytm
                    </h4>
                  </div>
                  <span className="self-start sm:self-auto rounded-full bg-emerald-100 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                    ₹0 Transaction Fee
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  {/* Cropped PhonePe QR */}
                  <div className="flex flex-col items-center space-y-3 rounded-2xl bg-slate-950 p-5 text-center border border-slate-800 shadow-md">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
                      Scan &amp; Pay Exact Amount: ₹{totalAmount}
                    </span>
                    <div className="rounded-xl overflow-hidden border-2 border-slate-700 bg-black p-1">
                      <img
                        src={ROBOX_UPI_DETAILS.qrImagePath}
                        alt="ROBOX 2026 UPI QR Code"
                        className="w-48 h-48 sm:w-52 sm:h-52 object-contain"
                      />
                    </div>
                    <div className="text-xs font-bold text-white tracking-wide">
                      {ROBOX_UPI_DETAILS.receiverName}
                    </div>
                    <a
                      href={ROBOX_UPI_DETAILS.qrImagePath}
                      download="ROBOX_2026_UPI_QR.png"
                      className="inline-flex items-center space-x-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1.5 text-[11px] font-semibold text-slate-200 transition-colors"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download QR Code</span>
                    </a>
                  </div>

                  {/* UPI ID Copy Box + Instructions */}
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 shadow-xs">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Official UPI ID (Tap to Copy)
                      </div>
                      <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                        <span className="font-mono text-sm sm:text-base font-black text-slate-900 select-all">
                          {ROBOX_UPI_DETAILS.upiId}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(ROBOX_UPI_DETAILS.upiId);
                            setCopiedUpi(true);
                            setTimeout(() => setCopiedUpi(false), 2000);
                          }}
                          className="inline-flex items-center space-x-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 text-xs font-bold transition-colors shrink-0"
                        >
                          {copiedUpi ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copy UPI</span>
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Account Holder: <strong className="text-slate-700">{ROBOX_UPI_DETAILS.receiverName}</strong>
                      </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 text-xs text-slate-600">
                      <div className="font-bold text-slate-900">Quick Instructions:</div>
                      <ol className="list-decimal list-inside space-y-1 text-[11px] sm:text-xs">
                        <li>Scan the QR code or send <strong>₹{totalAmount}.00</strong> to <strong>{ROBOX_UPI_DETAILS.upiId}</strong>.</li>
                        <li>Note down the <strong>12-digit UPI Transaction / UTR ID</strong> from your app.</li>
                        <li>Take a clear <strong>payment screenshot</strong> and upload it below.</li>
                      </ol>
                    </div>
                  </div>
                </div>

                {/* Step 2: UTR + Screenshot Proof Inputs */}
                <div className="border-t border-blue-200/70 pt-5 space-y-4">
                  <h4 className="text-sm sm:text-base font-black text-slate-900">
                    Step 2: Enter UTR &amp; Upload Payment Screenshot
                  </h4>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        12-Digit UPI Transaction / UTR ID <span className="text-red-500">*</span>
                      </label>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          isUtrValid
                            ? "bg-emerald-100 text-emerald-700"
                            : upiTransactionId.length > 0
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {isUtrValid
                          ? "✓ 12/12 digits"
                          : `${upiTransactionId.length}/${UTR_DIGIT_LENGTH} digits`}
                      </span>
                    </div>
                    <input
                      ref={utrInputRef}
                      type="text"
                      inputMode="numeric"
                      value={upiTransactionId}
                      onChange={(e) => {
                        setUpiTransactionId(sanitizeTypedUtr(e.target.value));
                        setErrorMessage(null);
                        clearFieldError("upiTransactionId");
                      }}
                      onPaste={(e) => {
                        e.preventDefault();
                        const pasted = e.clipboardData.getData("text");
                        const target = e.currentTarget;
                        const nextVal = resolveUtrPaste(
                          upiTransactionId,
                          pasted,
                          target.selectionStart,
                          target.selectionEnd
                        );
                        setUpiTransactionId(nextVal);
                        setErrorMessage(null);
                        clearFieldError("upiTransactionId");
                      }}
                      placeholder="Paste or type exact 12-digit UTR (e.g., 432198765432)"
                      className={`w-full rounded-xl border bg-white px-4 py-3 text-sm font-mono font-bold text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        fieldErrors.upiTransactionId
                          ? "border-red-500 ring-2 ring-red-500/20 focus:border-red-600 focus:ring-red-500/30"
                          : isUtrValid
                          ? "border-emerald-500 focus:border-emerald-600 focus:ring-emerald-500/20"
                          : "border-slate-300 focus:border-blue-600 focus:ring-blue-500/30"
                      }`}
                    />
                    {fieldErrors.upiTransactionId ? (
                      <p className="text-xs font-bold text-red-600 flex items-center gap-1 pt-0.5">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{fieldErrors.upiTransactionId}</span>
                      </p>
                    ) : upiTransactionId.length > 0 && !isUtrValid ? (
                      <p className="text-[11px] font-semibold text-amber-700 flex items-center gap-1 pt-0.5">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          Check UTR — entered {upiTransactionId.length}/12 digits. Need{" "}
                          {UTR_DIGIT_LENGTH - upiTransactionId.length} more digit
                          {UTR_DIGIT_LENGTH - upiTransactionId.length === 1 ? "" : "s"}.
                        </span>
                      </p>
                    ) : (
                      <p className="text-[11px] text-slate-500">
                        Tip: Copying directly from PhonePe / GPay / Paytm? Just paste it here — full 12 digits are captured cleanly.
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Payment Screenshot (JPG / PNG / WEBP) <span className="text-red-500">*</span>
                      </label>
                      {isScreenshotValid && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                          ✓ Attached
                        </span>
                      )}
                    </div>
                    <label
                      ref={screenshotCardRef}
                      className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed bg-white p-5 cursor-pointer transition-all text-center ${
                        fieldErrors.screenshot
                          ? "border-red-500 bg-red-50/40 ring-2 ring-red-500/20"
                          : isScreenshotValid
                          ? "border-emerald-400 bg-emerald-50/20"
                          : "border-slate-300 hover:border-blue-500 hover:bg-blue-50/20"
                      }`}
                    >
                      {screenshotPreview ? (
                        <div className="flex flex-col sm:flex-row items-center gap-4">
                          <img
                            src={screenshotPreview}
                            alt="Uploaded Payment Screenshot Preview"
                            className="h-28 w-auto rounded-xl border border-slate-200 shadow-xs object-contain"
                          />
                          <div className="text-left space-y-1">
                            <div className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                              <CheckCircle2 className="h-4 w-4" />
                              <span>Screenshot Attached</span>
                            </div>
                            <div className="text-[11px] text-slate-500 truncate max-w-[220px]">
                              {screenshotFile?.name}
                            </div>
                            <div className="text-[11px] font-bold text-blue-600 underline">
                              Click to replace image
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2 py-2">
                          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                            <ImageIcon className="h-6 w-6" />
                          </div>
                          <div className="text-xs sm:text-sm font-bold text-slate-800">
                            Click to upload your ₹{totalAmount} payment screenshot
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Ensure the amount (₹{totalAmount}), status, and UTR number are clearly visible
                          </div>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleScreenshotChange}
                        className="hidden"
                      />
                    </label>
                    {fieldErrors.screenshot && (
                      <p className="text-xs font-bold text-red-600 flex items-center gap-1 pt-0.5">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{fieldErrors.screenshot}</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full sm:w-auto flex items-center justify-center space-x-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-5 py-3 text-xs font-bold text-slate-700 transition-colors min-h-[48px]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Tracks</span>
              </button>

              {isUpiMode ? (
                <div className="w-full sm:w-auto flex flex-col items-stretch sm:items-end gap-1.5">
                  <button
                    type="button"
                    onClick={handleSubmitUpiRegistration}
                    disabled={isSubmitting}
                    className={`w-full sm:w-auto flex items-center justify-center space-x-2 rounded-xl px-8 py-3.5 text-sm font-black transition-all min-h-[48px] disabled:opacity-50 ${
                      isStep3UpiValid
                        ? "bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-xl shadow-amber-400/30 ring-4 ring-amber-300/40 hover:scale-[1.02]"
                        : "bg-slate-200 text-slate-500 hover:bg-slate-300 cursor-pointer"
                    }`}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-950 border-t-transparent" />
                        <span>Uploading Proof &amp; Registering...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4" />
                        <span>Submit Registration (₹{totalAmount})</span>
                      </>
                    )}
                  </button>
                  {!isStep3UpiValid && !isSubmitting && (
                    <span className="text-[11px] text-slate-500 text-center sm:text-right">
                      {!isUtrValid
                        ? "Enter 12-digit UTR & screenshot to activate"
                        : "Attach payment screenshot to activate"}
                    </span>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handlePayNow}
                  disabled={isSubmitting}
                  className="w-full sm:w-auto flex items-center justify-center space-x-2 rounded-xl bg-amber-400 hover:bg-amber-300 px-8 py-3.5 text-sm font-black text-slate-950 transition-all shadow-xl shadow-amber-400/30 ring-4 ring-amber-300/40 hover:scale-[1.02] disabled:opacity-50 min-h-[48px]"
                >
                  {isSubmitting ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-950 border-t-transparent" />
                      <span>Processing Order...</span>
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4" />
                      <span>Pay ₹{totalAmount}.00 via Razorpay</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        )}

        {/* =========================================================================
            STEP 4A: UPI SUBMISSION RECEIPT (PENDING ADMIN VERIFICATION)
           ========================================================================= */}
        {step === 4 && submittedPendingData && !isPaymentConfirmed && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="text-center space-y-2">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 shadow-xs">
                <Clock className="h-8 w-8" />
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Submission Received!
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                Your payment screenshot &amp; UTR are queued for quick verification by our Robotics Club team. Save your Team Identifier Code below!
              </p>
            </div>

            <div className="rounded-3xl border-2 border-slate-800 bg-slate-950 text-white p-6 sm:p-8 shadow-xl space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    ROBOX 2026 Entry Reference
                  </span>
                  <h4 className="text-xl font-black text-white">{submittedPendingData.teamName}</h4>
                </div>
                <span className="self-start sm:self-auto rounded-md bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-300 border border-amber-500/40">
                  ⏳ PENDING VERIFICATION
                </span>
              </div>

              {/* Copiable Team Code */}
              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Your Team Identifier Code
                  </div>
                  <div className="text-2xl sm:text-3xl font-black font-mono text-amber-400 tracking-wider">
                    {submittedPendingData.teamCode}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(submittedPendingData.teamCode);
                    setCopiedCode(true);
                    setTimeout(() => setCopiedCode(false), 2000);
                  }}
                  className="inline-flex items-center space-x-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors"
                >
                  {copiedCode ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  <span>{copiedCode ? "Copied!" : "Copy Code"}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs border-b border-slate-800 pb-5">
                <div>
                  <div className="text-slate-400 text-[11px] uppercase tracking-wider">Leader</div>
                  <div className="text-sm font-bold text-white mt-0.5">
                    {submittedPendingData.member1Name} ({submittedPendingData.member1Roll})
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 text-[11px] uppercase tracking-wider">Submitted UTR / Amount</div>
                  <div className="text-xs font-mono font-semibold text-blue-300 mt-0.5">
                    {submittedPendingData.upiTransactionId} • ₹{submittedPendingData.totalAmount}.00
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-blue-500/10 border border-blue-400/30 p-3.5 text-xs text-blue-100 leading-relaxed">
                <strong>Next Step:</strong> Once an admin approves your screenshot, enter{" "}
                <strong className="font-mono text-amber-300">{submittedPendingData.teamCode}</strong> in{" "}
                <strong>Search Your Team Confirmation</strong> below to unlock &amp; download your Official Competitor Pass PNG!
              </div>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => downloadRoboxPendingReceiptPng(submittedPendingData)}
                className="w-full sm:w-auto flex items-center justify-center space-x-2 rounded-xl bg-slate-900 hover:bg-slate-800 px-6 py-3.5 text-sm font-bold text-white transition-colors shadow-md min-h-[48px]"
              >
                <Download className="h-4 w-4" />
                <span>Download Receipt PNG</span>
              </button>

              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `🤖 Submitted our team *${submittedPendingData.teamName}* for *ROBOX 2026*!\n\nTeam Code: *${submittedPendingData.teamCode}*\nCheck confirmation status here:\nhttps://robotics-beta-ashen.vercel.app/robox/registration?team=${submittedPendingData.teamCode}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto flex items-center justify-center space-x-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-6 py-3.5 text-sm font-bold text-white transition-colors shadow-md min-h-[48px]"
              >
                <Share2 className="h-4 w-4" />
                <span>Share Team Code on WhatsApp</span>
              </a>

              <a
                href="#team-lookup"
                className="w-full sm:w-auto flex items-center justify-center space-x-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-5 py-3.5 text-xs sm:text-sm font-bold text-white transition-colors shadow-md min-h-[48px]"
              >
                <Search className="h-4 w-4" />
                <span>Check Confirmation</span>
              </a>

              <button
                type="button"
                onClick={handleResetAll}
                className="w-full sm:w-auto flex items-center justify-center space-x-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-5 py-3.5 text-xs font-bold text-slate-700 transition-colors min-h-[48px]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Register Another Team</span>
              </button>
            </div>
          </div>
        )}

        {/* =========================================================================
            STEP 4B: CONFIRMED COMPETITOR PASS (RAZORPAY INSTANT CONFIRMATION)
            FAILSAFE: Renders ONLY when payment is explicitly confirmed
           ========================================================================= */}
        {step === 4 && isPaymentConfirmed && confirmedData && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="text-center space-y-2">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 shadow-xs">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Registration Confirmed!
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                Your team is officially registered for ROBOX 2026. Keep this competitor pass safe.
              </p>
            </div>

            {/* Official Competitor Card */}
            <div className="relative rounded-3xl border-2 border-slate-800 bg-slate-950 text-white p-6 sm:p-8 shadow-2xl overflow-hidden">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Official Competitor Pass
                  </span>
                  <h4 className="text-2xl font-black text-white tracking-tight">ROBOX 2026</h4>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="rounded-md bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/40">
                    ✓ PAID & VERIFIED
                  </span>
                </div>
              </div>

              {/* Team ID */}
              <div className="my-6 rounded-2xl bg-slate-900 border border-slate-800 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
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
                  className="inline-flex items-center space-x-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors"
                >
                  {copiedCode ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  <span>{copiedCode ? "Copied!" : "Copy Code"}</span>
                </button>
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs border-b border-slate-800 pb-6">
                <div>
                  <div className="text-slate-400 text-[11px] uppercase tracking-wider">Team Name</div>
                  <div className="text-sm font-bold text-white mt-0.5">{confirmedData.teamName}</div>
                </div>
                <div>
                  <div className="text-slate-400 text-[11px] uppercase tracking-wider">Registered Tracks</div>
                  <div className="text-xs font-semibold text-blue-300 mt-0.5">
                    Robo Rush + {confirmedData.day2Events.map((t) => (t === "robo_maze" ? "Robo Maze" : "Robo Soccer")).join(" + ")}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 text-[11px] uppercase tracking-wider mb-1.5">
                    Team Roster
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
                <div>
                  <div className="text-slate-400 text-[11px] uppercase tracking-wider">Venue & Dates</div>
                  <div className="text-xs text-slate-300 mt-0.5">
                    11–12 Dec 2026 • SVCE Open Auditorium
                  </div>
                </div>
              </div>

              {/* Member Cashback Notice */}
              <div className="mt-6 rounded-xl bg-amber-400/10 border border-amber-400/30 p-3 text-[11px] text-amber-200">
                ⭐ <strong>Club Cashback:</strong> Present this pass at the desk on 11 Dec with your Club ID to receive ₹{ROBOX_PRICING.MEMBER_CASHBACK} rebate.
              </div>
            </div>

            {/* Share Feedback Toast */}
            {shareToast && (
              <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-xs font-bold text-emerald-900 flex items-center gap-2.5 shadow-sm animate-in fade-in duration-200">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                <span className="flex-1">{shareToast}</span>
              </div>
            )}

            {/* Ticket Actions: Download PNG & Share on WhatsApp with Image */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleDownloadTicket}
                disabled={isDownloading}
                className="w-full sm:w-auto flex items-center justify-center space-x-2 rounded-xl bg-slate-900 hover:bg-slate-800 px-6 py-3.5 text-sm font-bold text-white transition-colors shadow-md min-h-[48px]"
              >
                <Download className="h-4 w-4" />
                <span>{isDownloading ? "Generating Pass..." : "Download Pass PNG"}</span>
              </button>

              <button
                type="button"
                onClick={handleWhatsAppShare}
                disabled={isSharing}
                className="w-full sm:w-auto flex items-center justify-center space-x-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-6 py-3.5 text-sm font-bold text-white transition-colors shadow-md min-h-[48px]"
              >
                <Share2 className="h-4 w-4" />
                <span>{isSharing ? "Preparing Share..." : "Share Pass on WhatsApp"}</span>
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
                Your transaction could not be completed, or checkout was closed before confirmation. No registration pass has been generated.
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
                <strong className="text-slate-900">₹{ROBOX_PRICING.UPGRADE_DIFFERENCE} extra</strong> (₹{ROBOX_PRICING.BASE_FEE_BOTH_DAY2} total), your team can compete in both{" "}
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
                <span>Yes! Add Both Events for ₹{ROBOX_PRICING.UPGRADE_DIFFERENCE} Extra</span>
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
                No, continue with 1 Event (₹{ROBOX_PRICING.BASE_FEE_SINGLE_DAY2})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
