import { PublicHeader } from "@/components/public/public-header";
import { PublicFooter } from "@/components/public/public-footer";

export const metadata = {
  title: "Terms and Conditions | Robotics Tech Store",
  description: "Terms and conditions for purchasing robotics hardware kits, STEM educational components, and digital learning modules.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
      <PublicHeader />

      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs space-y-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Legal Agreement</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">Terms and Conditions</h1>
            <p className="text-xs text-slate-500 mt-1">Last Updated: November 2026</p>
          </div>

          <section className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">1. Introduction & Acceptance</h2>
            <p>
              Welcome to <strong>Parandla Robotics & Tech Solutions</strong> (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;), operated by authorized proprietor <strong>Parandla Sai Vignesh</strong>. By accessing our website, purchasing robotics hardware kits, microcontrollers, sensor components, or enrolling in educational technical modules, you agree to comply with and be bound by these Terms and Conditions.
            </p>
          </section>

          <section className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">2. Products & Educational Kits</h2>
            <p>
              We provide DIY robotics hardware kits, autonomous rover components, embedded development shields, and digital engineering documentation for educational, prototyping, and academic purposes. All product specifications, images, and prices are listed accurately in Indian Rupees (INR).
            </p>
          </section>

          <section className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">3. Orders, Pricing & Payments</h2>
            <p>
              All prices are inclusive of applicable taxes unless specified otherwise. We utilize secure, certified third-party payment gateways (Razorpay) supporting UPI (GPay, PhonePe, Paytm), Debit/Credit Cards, and Net Banking. Once your transaction is confirmed, you will receive an official payment confirmation and invoice via email.
            </p>
          </section>

          <section className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">4. Shipping & Fulfillment</h2>
            <p>
              Physical kits and hardware components are processed within 24–48 hours and delivered via standard domestic couriers within 3–5 business days. Digital learning modules, schematics, and firmware source files are accessible immediately upon confirmed payment.
            </p>
          </section>

          <section className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">5. Limitation of Liability</h2>
            <p>
              Our hardware kits are intended for learning, experimentation, and educational robotics. We are not liable for any damages resulting from improper wiring, external over-voltage, reverse polarity, or unauthorized modification of components.
            </p>
          </section>

          <section className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">6. Governing Law & Jurisdiction</h2>
            <p>
              These Terms and Conditions shall be governed by and construed in accordance with the laws of India, under the jurisdiction of the courts of Tirupati, Andhra Pradesh.
            </p>
          </section>

          <div className="border-t border-slate-200 pt-6 text-xs text-slate-500">
            For questions regarding these Terms, contact our support team at <strong className="text-slate-800">saivigneshparandla142@gmail.com</strong>.
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
