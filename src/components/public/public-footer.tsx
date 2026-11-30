import Link from "next/link";
import { Bot, Shield, UserCheck, Sparkles, Calendar, Trophy, Info, Home, Flame, ShoppingBag, BookOpen, Phone, FileText, RefreshCw, Truck } from "lucide-react";
import { COMPLIANCE_MODE } from "@/config/compliance";

export function PublicFooter() {
  if (COMPLIANCE_MODE) {
    return (
      <footer className="border-t border-slate-200 bg-white text-slate-600">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            {/* Brand Column */}
            <div className="space-y-3 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start space-x-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs">
                  <Bot className="h-5 w-5" />
                </div>
                <span className="text-base font-bold text-slate-900">
                  Robotics Tech Store
                </span>
              </div>
              <p className="text-xs text-slate-500 max-w-sm mx-auto sm:mx-0 leading-relaxed">
                Parandla Robotics &amp; Tech Solutions. Providing high-performance DIY robotics hardware kits, microcontroller boards, sensor shields, and engineering learning modules for students and makers.
              </p>
              <div className="pt-1 text-[11px] text-slate-400">
                Authorized Merchant: <strong>Parandla Sai Vignesh</strong>
              </div>
            </div>

            {/* Quick Links */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider text-center sm:text-left">
                Store Catalog
              </h4>
              <ul className="space-y-1 text-xs">
                <li>
                  <Link href="/" className="flex items-center space-x-2 py-1.5 text-slate-600 hover:text-slate-900">
                    <Home className="h-3.5 w-3.5 text-slate-400" />
                    <span>Home Catalog</span>
                  </Link>
                </li>
                <li>
                  <Link href="/#kits" className="flex items-center space-x-2 py-1.5 text-slate-600 hover:text-slate-900">
                    <ShoppingBag className="h-3.5 w-3.5 text-slate-400" />
                    <span>Hardware Kits &amp; Chassis</span>
                  </Link>
                </li>
                <li>
                  <Link href="/#courses" className="flex items-center space-x-2 py-1.5 text-slate-600 hover:text-slate-900">
                    <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                    <span>Technical Course Guides</span>
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="flex items-center space-x-2 py-1.5 text-slate-600 hover:text-slate-900">
                    <Info className="h-3.5 w-3.5 text-slate-400" />
                    <span>About Our Platform</span>
                  </Link>
                </li>
              </ul>
            </div>

            {/* Customer & Policy Center (Mandatory Razorpay Requirement) */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider text-center sm:text-left">
                Customer Policies
              </h4>
              <ul className="space-y-1 text-xs">
                <li>
                  <Link href="/terms" className="flex items-center space-x-2 py-1.5 text-slate-600 hover:text-blue-600 font-medium">
                    <FileText className="h-3.5 w-3.5 text-slate-400" />
                    <span>Terms and Conditions</span>
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="flex items-center space-x-2 py-1.5 text-slate-600 hover:text-blue-600 font-medium">
                    <Shield className="h-3.5 w-3.5 text-slate-400" />
                    <span>Privacy Policy</span>
                  </Link>
                </li>
                <li>
                  <Link href="/refund" className="flex items-center space-x-2 py-1.5 text-slate-600 hover:text-blue-600 font-medium">
                    <RefreshCw className="h-3.5 w-3.5 text-slate-400" />
                    <span>Refund &amp; Cancellation Policy</span>
                  </Link>
                </li>
                <li>
                  <Link href="/shipping" className="flex items-center space-x-2 py-1.5 text-slate-600 hover:text-blue-600 font-medium">
                    <Truck className="h-3.5 w-3.5 text-slate-400" />
                    <span>Shipping &amp; Delivery Policy</span>
                  </Link>
                </li>
              </ul>
            </div>

            {/* Support & Address */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider text-center sm:text-left">
                Support &amp; Operations
              </h4>
              <div className="space-y-1.5 text-xs text-slate-600">
                <p>
                  <strong>Helpline:</strong>{" "}
                  <a href="tel:+917995856533" className="hover:text-blue-600 font-medium text-slate-900">
                    +91 79958 56533
                  </a>
                </p>
                <p>
                  <strong>Email:</strong>{" "}
                  <a href="mailto:saivigneshparandla142@gmail.com" className="hover:text-blue-600 font-medium text-slate-900">
                    saivigneshparandla142@gmail.com
                  </a>
                </p>
                <p className="text-[11px] text-slate-500 leading-relaxed pt-1">
                  SVCE Campus, Karakambadi Road, Tirupati, Andhra Pradesh — 517507, India.
                </p>
                <p className="text-[11px] text-slate-400 pt-1">
                  Payments encrypted via Razorpay PCI-DSS Level 1 gateway.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-100 pt-4 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-2 text-center sm:text-left">
            <p>© {new Date().getFullYear()} Parandla Robotics &amp; Tech Solutions. All rights reserved.</p>
            <p>100% Genuine Robotics Components &amp; STEM Learning Kits</p>
          </div>
        </div>
      </footer>
    );
  }

  // Normal Mode (ROBOX & Club Portal)
  return (
    <footer className="border-t border-slate-200 bg-white text-slate-600">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-3 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start space-x-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs">
                <Bot className="h-5 w-5" />
              </div>
              <span className="text-base font-bold text-slate-900">
                Robotics Club
              </span>
            </div>
            <p className="text-xs text-slate-500 max-w-sm mx-auto sm:mx-0 leading-relaxed">
              Student Activity Council (SAC) Robotics Club platform. Empowering students in hardware engineering, embedded systems, autonomous robotics, and AI/ML competitions.
            </p>
          </div>

          {/* Quick Navigation */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider text-center sm:text-left">
              Quick Links
            </h4>
            <ul className="space-y-1 text-xs">
              <li>
                <Link
                  href="/"
                  className="flex items-center space-x-2 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg px-2 -mx-2 transition-colors min-h-[44px]"
                >
                  <Home className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>Home Overview</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/robox"
                  className="flex items-center space-x-2 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg px-2 -mx-2 transition-colors min-h-[44px]"
                >
                  <Flame className="h-4 w-4 text-amber-500 shrink-0" />
                  <span className="font-semibold text-slate-800">ROBOX 2026 Event</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/events"
                  className="flex items-center space-x-2 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg px-2 -mx-2 transition-colors min-h-[44px]"
                >
                  <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>Club Events</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/leaderboard"
                  className="flex items-center space-x-2 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg px-2 -mx-2 transition-colors min-h-[44px]"
                >
                  <Trophy className="h-4 w-4 text-amber-500 shrink-0" />
                  <span>Public Leaderboard</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="flex items-center space-x-2 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg px-2 -mx-2 transition-colors min-h-[44px]"
                >
                  <Info className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>About Robotics Club</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Razorpay Compliance Policies */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider text-center sm:text-left">
              Policies &amp; Legal
            </h4>
            <ul className="space-y-1 text-xs">
              <li>
                <Link
                  href="/terms"
                  className="flex items-center space-x-2 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg px-2 -mx-2 transition-colors min-h-[44px]"
                >
                  <FileText className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>Terms &amp; Conditions</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="flex items-center space-x-2 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg px-2 -mx-2 transition-colors min-h-[44px]"
                >
                  <Shield className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>Privacy Policy</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/refund"
                  className="flex items-center space-x-2 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg px-2 -mx-2 transition-colors min-h-[44px]"
                >
                  <RefreshCw className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>Refund &amp; Cancellation</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="flex items-center space-x-2 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg px-2 -mx-2 transition-colors min-h-[44px]"
                >
                  <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>Contact &amp; Grievance</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* System & Portals */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider text-center sm:text-left">
              Portal Access
            </h4>
            <ul className="space-y-1 text-xs">
              <li>
                <Link
                  href="/volunteer"
                  className="flex items-center space-x-2 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg px-2 -mx-2 transition-colors min-h-[44px]"
                >
                  <UserCheck className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>Volunteer Portal</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="flex items-center space-x-2 py-2 text-slate-500 hover:text-slate-900 hover:bg-slate-50 rounded-lg px-2 -mx-2 transition-colors min-h-[44px]"
                >
                  <Shield className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>Admin Sign In</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Compliance & Event Terms for Payment Gateway Verification */}
        <div className="mt-8 border-t border-slate-100 pt-4 text-[11px] text-slate-500 space-y-1">
          <p>
            <strong className="text-slate-700">ROBOX 2026 Terms & Cancellation Policy:</strong> Event registration fees (₹300 for 2 events / ₹400 for 3 events) are non-refundable once the official competitor pass is issued, except in the event of unforeseen cancellation by the organizers.
          </p>
          <p>
            <strong className="text-slate-700">Organizer & Support:</strong> SVCE Robotics Club, Sri Venkateswara College of Engineering (Autonomous), Tirupati. Lead Organizer: Sree Vindyan. For queries: <span className="text-slate-700 font-medium">robotics@svce.ac.in</span>
          </p>
        </div>

        <div className="mt-4 border-t border-slate-100 pt-4 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-2 text-center sm:text-left">
          <p>© {new Date().getFullYear()} Sree Vindyan — Robotics Club. All rights reserved.</p>
          <p className="flex items-center space-x-1">
            <span>Built with precision for Robotics Club Members</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

