import { Metadata } from "next";
import Link from "next/link";
import { PublicHeader } from "@/components/public/public-header";
import { PublicFooter } from "@/components/public/public-footer";
import { RoboxRegistrationClient } from "@/components/robox/robox-registration-client";
import { ArrowLeft, Flame, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "ROBOX 2026 Registration Portal | Robotics Club SVCE",
  description:
    "Official team registration portal for ROBOX 2026. Register your 1 to 3 member team for Robo Rush, Robo Maze, and Robo Soccer.",
};

export default function RoboxRegistrationPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900">
      <PublicHeader />

      <main className="flex-1 py-10 sm:py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Top Breadcrumb & Return to Overview */}
          <div className="flex items-center justify-between">
            <Link
              href="/robox"
              className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors py-1 px-2.5 rounded-lg hover:bg-slate-200/60 min-h-[40px]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to ROBOX 2026 Overview</span>
            </Link>

            <div className="inline-flex items-center space-x-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 px-3 py-1 text-xs font-bold text-amber-700">
              <Flame className="h-3.5 w-3.5 text-amber-600" />
              <span>Official Team Entry</span>
            </div>
          </div>

          {/* Heading */}
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              ROBOX 2026 Registration
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Complete your team details, select competition arenas, and receive your official competitor pass.
            </p>
          </div>

          {/* Registration Wizard Component */}
          <RoboxRegistrationClient />
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
