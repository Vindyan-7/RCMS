import { PublicHeader } from "@/components/public/public-header";
import { PublicFooter } from "@/components/public/public-footer";

export const metadata = {
  title: "Refund and Cancellation Policy | Robotics Tech Store",
  description: "Official cancellation, replacement, and refund policy for robotics kits and digital learning packages.",
};

export default function RefundPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
      <PublicHeader />

      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs space-y-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600">Customer Protection</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">Refund &amp; Cancellation Policy</h1>
            <p className="text-xs text-slate-500 mt-1">Last Updated: November 2026</p>
          </div>

          <section className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">1. Order Cancellation</h2>
            <p>
              Customers may cancel a physical hardware order prior to dispatch (typically within 12 hours of order placement) by emailing <strong>saivigneshparandla142@gmail.com</strong> with their Order Reference ID. If cancelled before shipment, 100% of the purchase amount will be refunded. Once a parcel has been handed over to the courier partner, cancellation is no longer feasible.
            </p>
          </section>

          <section className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">2. 7-Day Replacement for Damaged or Defective Goods</h2>
            <p>
              Every robotics component and kit undergoes rigorous physical quality checks prior to packing. However, in the rare event that a component arrives broken, non-functional, or damaged in transit, customers are eligible for a <strong>free replacement within 7 calendar days</strong> of package delivery.
            </p>
            <p>
              To initiate a replacement, email us photographs/videos of the defective component along with your receipt. We will dispatch replacement parts at zero additional shipping cost.
            </p>
          </section>

          <section className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">3. Refund Processing Timelines</h2>
            <p>
              Approved refunds are initiated within <strong>24–48 hours</strong> through the original payment method via our gateway partner (Razorpay). Depending on your bank or card issuer, the credited amount will reflect in your account within <strong>5–7 business days</strong>.
            </p>
          </section>

          <section className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">4. Digital Course &amp; Guide Modules</h2>
            <p>
              Digital educational modules (CAD schematics, source code files, and downloadable tutorials) that have been accessed or downloaded are generally non-refundable unless there is a verifiable technical defect in the file deliverable.
            </p>
          </section>

          <div className="border-t border-slate-200 pt-6 text-xs text-slate-500">
            For refund or cancellation assistance, email our dedicated grievance desk at <strong className="text-slate-800">saivigneshparandla142@gmail.com</strong> or call <strong className="text-slate-800">+91 79958 56533</strong>.
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
