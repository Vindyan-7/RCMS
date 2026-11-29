import { PublicHeader } from "@/components/public/public-header";
import { PublicFooter } from "@/components/public/public-footer";

export const metadata = {
  title: "Shipping and Delivery Policy | Robotics Tech Store",
  description: "Shipping timelines, delivery coverage across India, courier partners, and order tracking information.",
};

export default function ShippingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
      <PublicHeader />

      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs space-y-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Fulfillment Details</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">Shipping &amp; Delivery Policy</h1>
            <p className="text-xs text-slate-500 mt-1">Last Updated: November 2026</p>
          </div>

          <section className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">1. Order Processing Time</h2>
            <p>
              All hardware kits, chassis parts, sensors, and components ordered on our platform are packed and dispatched within <strong>24 to 48 hours</strong> (excluding public holidays and Sundays) from our Tirupati operations center.
            </p>
          </section>

          <section className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">2. Delivery Timelines &amp; Coverage</h2>
            <p>
              We ship across all serviceable pin codes in India through registered courier partners (India Post Speed Post, Blue Dart, DTDC, and Delhivery). Standard domestic delivery takes:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Within Andhra Pradesh &amp; Southern States:</strong> 2 to 3 business days.</li>
              <li><strong>Rest of India:</strong> 3 to 5 business days.</li>
              <li><strong>Campus / Local Pickup:</strong> Same-day pickup available at SVCE Campus, Karakambadi Road, Tirupati.</li>
            </ul>
          </section>

          <section className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">3. Shipping Charges</h2>
            <p>
              Standard shipping is free on kit bundles above ₹999. For individual minor hardware components, a flat nominal delivery fee of ₹40–₹60 is applied at checkout.
            </p>
          </section>

          <section className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">4. Tracking Your Parcel</h2>
            <p>
              Once your shipment is handed over to the courier partner, an email containing your Courier AWB / Consignment Tracking Number will be dispatched to your registered email address.
            </p>
          </section>

          <section className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">5. Digital Products Delivery</h2>
            <p>
              Digital educational modules (CAD schematics, circuit diagrams, and firmware code repositories) are delivered <strong>instantaneously</strong> via email and online dashboard download immediately upon successful payment confirmation.
            </p>
          </section>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
