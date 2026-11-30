import { PublicHeader } from "@/components/public/public-header";
import { PublicFooter } from "@/components/public/public-footer";
import { Mail, Phone, MapPin, Clock, ShieldCheck } from "lucide-react";

export const metadata = {
  title: "Contact Us | Robotics Tech Store",
  description: "Official customer contact details, operations center address, and support desk.",
};

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
      <PublicHeader />

      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs space-y-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Customer Support</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">Contact Us</h1>
            <p className="text-xs text-slate-500 mt-1">We are here to assist with kit orders, technical guidance, and shipping queries.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Card 1: Direct Support */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
              <div className="flex items-center space-x-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Email Address</h3>
                  <a href="mailto:saivigneshparandla142@gmail.com" className="text-sm font-bold text-slate-900 hover:text-blue-600 transition-colors">
                    saivigneshparandla142@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-center space-x-3 border-t border-slate-200/60 pt-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Helpline / WhatsApp</h3>
                  <a href="tel:+917995856533" className="text-sm font-bold text-slate-900 hover:text-blue-600 transition-colors">
                    +91 79958 56533
                  </a>
                </div>
              </div>

              <div className="flex items-center space-x-3 border-t border-slate-200/60 pt-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Operating Hours</h3>
                  <p className="text-sm font-semibold text-slate-800">
                    Monday to Saturday • 9:00 AM – 6:00 PM IST
                  </p>
                </div>
              </div>
            </div>

            {/* Card 2: Operating Address */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
              <div className="flex items-start space-x-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 shrink-0 mt-0.5">
                  <MapPin className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Registered Operations Center</h3>
                  <p className="text-sm font-bold text-slate-900">
                    Parandla Robotics &amp; Tech Solutions
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Authorized Individual: Parandla Sai Vignesh<br />
                    Robotics Innovation Hub, Sri Venkateswara College of Engineering (Autonomous),<br />
                    Karakambadi Road, Tirupati, Andhra Pradesh — 517507, India.
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-200/60 pt-4 space-y-2">
                <div className="flex items-center space-x-2 text-xs font-bold text-slate-800">
                  <ShieldCheck className="h-4 w-4 text-blue-600" />
                  <span>Authorized Merchant Partner</span>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Merchant onboarded under Individual / Sole Proprietor account for Hardware &amp; Educational Digital Tech Products.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
