import { PublicHeader } from "@/components/public/public-header";
import { PublicFooter } from "@/components/public/public-footer";

export const metadata = {
  title: "Privacy Policy | Robotics Tech Store",
  description: "Privacy policy detailing data protection, customer information handling, and payment security.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
      <PublicHeader />

      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs space-y-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">User Privacy</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">Privacy Policy</h1>
            <p className="text-xs text-slate-500 mt-1">Last Updated: November 2026</p>
          </div>

          <section className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">1. Information We Collect</h2>
            <p>
              When you purchase a robotics kit or register for technical learning modules, we collect basic contact details necessary to process your order: your name, shipping address, mobile phone number, and email address.
            </p>
          </section>

          <section className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">2. How We Use Your Information</h2>
            <p>
              We strictly use your information to fulfill and deliver your orders, generate official invoices, send dispatch/courier tracking notifications, and respond to your customer service requests. We do not sell or rent customer data to third-party advertisers.
            </p>
          </section>

          <section className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">3. Payment Security & PCI Compliance</h2>
            <p>
              We do <strong>not</strong> store or process your credit/debit card numbers, UPI PINs, or net banking passwords on our servers. All financial transactions are securely processed directly by <strong>Razorpay</strong>, an RBI-authorized Payment Aggregator complying with PCI-DSS Level 1 security standards with end-to-end 256-bit SSL encryption.
            </p>
          </section>

          <section className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">4. Data Retention & Cookies</h2>
            <p>
              We retain customer order history for taxation and warranty fulfillment purposes in accordance with Indian regulatory norms. Session cookies are utilized solely to maintain shopping cart states and ensure seamless website navigation.
            </p>
          </section>

          <section className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">5. Contact Our Data Protection Officer</h2>
            <p>
              If you have any questions or wish to request data correction, contact us at:
              <br />
              <strong>Email:</strong> saivigneshparandla142@gmail.com
              <br />
              <strong>Entity:</strong> Parandla Robotics & Tech Solutions, Authorized: Parandla Sai Vignesh, Tirupati, Andhra Pradesh.
            </p>
          </section>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
