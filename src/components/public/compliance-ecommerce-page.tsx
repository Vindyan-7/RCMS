"use client";

import Link from "next/link";
import {
  ShoppingBag,
  Cpu,
  Zap,
  ArrowRight,
  ShieldCheck,
  Truck,
  CheckCircle2,
  Star,
  BookOpen,
  Layers,
  Sparkles,
  Phone,
  Mail,
  ChevronRight,
  PackageCheck,
  RefreshCw,
} from "lucide-react";

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviewsCount: number;
  badge?: string;
  description: string;
  features: string[];
}

const HARDWARE_KITS: Product[] = [
  {
    id: "kit-4wd-rover",
    name: "Autonomous 4WD Robot Rover Chassis Kit",
    category: "Robotics Hardware Kit",
    price: 899,
    originalPrice: 1299,
    rating: 4.9,
    reviewsCount: 124,
    badge: "Best Seller",
    description: "Complete heavy-duty DIY mobile robotics platform designed for autonomous navigation, obstacle avoidance, and academic prototyping.",
    features: [
      "4x High-Torque BO Gear Motors & Rubber Grip Wheels",
      "Laser-Cut Dual Acrylic Chassis Plates with Mounting Grid",
      "4-Cell AA Battery Holder & SPST Toggle Power Switch",
      "Full Brass Standoffs, Screws & Hardware Assembly Pack",
    ],
  },
  {
    id: "mod-motor-driver",
    name: "Dual H-Bridge Motor Driver Module (L298N Pro)",
    category: "Power Electronics",
    price: 349,
    originalPrice: 499,
    rating: 4.8,
    reviewsCount: 98,
    badge: "In Stock",
    description: "Industrial-grade dual bidirectional motor control module capable of driving two DC motors or one 4-wire two-phase stepper motor.",
    features: [
      "Wide Operating Voltage: 5V to 35V DC",
      "Peak Output Current: 2A Per Channel with Thermal Protection",
      "Built-in 78M05 5V Linear Voltage Regulator",
      "High-Capacity Filter Capacitors & Flyback Protection Diodes",
    ],
  },
  {
    id: "sensor-ultrasonic-pan",
    name: "Ultrasonic Distance Sensor & Servo Pan-Tilt Shield",
    category: "Sensors & Actuators",
    price: 299,
    originalPrice: 449,
    rating: 4.7,
    reviewsCount: 86,
    badge: "In Stock",
    description: "Precision non-contact distance measurement module paired with a 180° micro servo for real-time radar mapping and obstacle avoidance.",
    features: [
      "HC-SR04 Sonar Module (2cm to 400cm Detection Range)",
      "SG90 Micro Servo (180° Sweeping Angle)",
      "Custom Laser-Cut Acrylic Sensor Bracket",
      "4-Pin Female-to-Female Jumper Wires Bundle",
    ],
  },
  {
    id: "board-esp32-starter",
    name: "Embedded Microcontroller Starter Board (ESP32-WROOM)",
    category: "Development Boards",
    price: 549,
    originalPrice: 799,
    rating: 4.9,
    reviewsCount: 142,
    badge: "Popular",
    description: "High-performance IoT and robotics controller featuring dual Xtensa 32-bit cores, integrated Wi-Fi, Bluetooth BLE, and Type-C programming.",
    features: [
      "Dual-Core 240MHz Processor with 4MB Flash Memory",
      "Integrated 802.11 b/g/n Wi-Fi & Bluetooth 4.2 BR/EDR/BLE",
      "Modern Type-C USB Interface with CP2102 UART Bridge",
      "Breadboard-Friendly 30-Pin Dual Row Header",
    ],
  },
  {
    id: "sensor-line-array",
    name: "5-Channel High-Precision Infrared Line Tracking Array",
    category: "Sensors",
    price: 399,
    originalPrice: 599,
    rating: 4.8,
    reviewsCount: 76,
    badge: "In Stock",
    description: "Integrated 5-sensor reflective infrared array engineered for competitive line following rovers, maze navigation, and edge detection.",
    features: [
      "5x High-Sensitivity TCRT5000 IR Phototransistors",
      "Onboard Comparator with Sensitivity Adjustment Potentiometer",
      "Individual LED Status Indicators for Each Channel",
      "Standard 5V TTL Digital Signal Output",
    ],
  },
  {
    id: "shield-power-bms",
    name: "Dual 18650 Battery Shield & 5V/3.3V Step-Down Regulator",
    category: "Power Systems",
    price: 249,
    originalPrice: 399,
    rating: 4.7,
    reviewsCount: 65,
    badge: "In Stock",
    description: "Reliable power distribution board providing regulated dual voltage rails with over-discharge and reverse polarity protection.",
    features: [
      "Dual 18650 Lithium-Ion Cell Enclosure with Spring Contacts",
      "Simultaneous 5V (2A Max) and 3.3V (1A Max) Regulated Rails",
      "Hardware Power Cutoff Switch & Output LED Indicator",
      "Direct Pin Headers for Microcontroller & Motor Feeds",
    ],
  },
];

const DIGITAL_COURSES = [
  {
    id: "course-autonomous-rover",
    title: "Autonomous Mobile Robotics: CAD Blueprints & Code Suite",
    level: "Beginner to Intermediate",
    price: 499,
    originalPrice: 999,
    format: "Instant Digital Download (ZIP / PDF / C++)",
    description: "Complete engineering schematics, 3D printable STL chassis models, wiring pinout charts, and verified Arduino/C++ obstacle avoidance firmware.",
    highlights: [
      "Full Schematic Wiring Diagram (Fritzing & PDF)",
      "Ready-to-Flash Arduino & ESP32 Control Sketches",
      "Ultrasonic Radar Scanning & Decision-Tree Logic",
      "Lifetime Updates & Email Technical Support",
    ],
  },
  {
    id: "course-line-kinematics",
    title: "Line Tracking & PID Kinematics Master Guide",
    level: "Intermediate",
    price: 399,
    originalPrice: 799,
    format: "Instant Digital Download (Code & Algorithms)",
    description: "Learn mathematical Proportional-Integral-Derivative (PID) steering algorithms to make your 4-wheel rover track complex lines at competition speeds.",
    highlights: [
      "Step-by-Step PID Controller Tuning Guide",
      "Sensor Calibration & Threshold Normalization Code",
      "Motor Differential Steering Math Walkthrough",
      "Cross-Intersection & Sharp 90° Turn Strategies",
    ],
  },
  {
    id: "course-embedded-iot",
    title: "ESP32 Wi-Fi Telemetry & Web Dashboard Control Pack",
    level: "Intermediate to Advanced",
    price: 599,
    originalPrice: 1199,
    format: "Instant Digital Download (Web App + Firmware)",
    description: "Build an asynchronous web dashboard hosted directly inside your ESP32 to wirelessly steer your robot and monitor real-time sensor metrics.",
    highlights: [
      "Self-Hosted ESPAsyncWebServer Source Code",
      "Responsive Touch Joystick Mobile Web Controller",
      "Live Battery Voltage & Distance Radar Gauge",
      "WebSocket Low-Latency Bidirectional Protocol",
    ],
  },
];

export function ComplianceEcommercePage() {
  return (
    <div className="space-y-16 sm:space-y-24">
      {/* =====================================================================
          1. HERO SECTION
         ===================================================================== */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-900 text-white py-14 sm:py-20 lg:py-24 border-b border-slate-800">
        <div className="absolute left-1/2 top-0 -translate-x-1/2 h-[350px] w-[600px] rounded-full bg-blue-600/15 blur-[120px] pointer-events-none" />
        <div className="absolute right-0 top-1/3 h-[250px] w-[400px] rounded-full bg-amber-500/10 blur-[100px] pointer-events-none" />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="inline-flex items-center space-x-2 rounded-full bg-blue-500/10 border border-blue-500/30 px-3.5 py-1 text-xs font-semibold text-blue-300">
            <Sparkles className="h-3.5 w-3.5 text-blue-400" />
            <span>Educational Robotics Components &amp; STEM Hardware Store</span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight text-white leading-tight max-w-4xl mx-auto">
            Hands-On Robotics Hardware &amp;{" "}
            <span className="bg-gradient-to-r from-blue-400 via-sky-300 to-teal-200 bg-clip-text text-transparent">
              DIY STEM Kits
            </span>
          </h1>

          <p className="mx-auto max-w-2xl text-sm sm:text-base md:text-lg text-slate-300 leading-relaxed">
            Equipping engineering students, makers, and innovators with high-performance 4WD robot rover chassis, motor drivers, sensor modules, and comprehensive DIY engineering guides.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <a
              href="#kits"
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white px-8 py-3.5 text-sm sm:text-base font-bold transition-all shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 min-h-[48px]"
            >
              <ShoppingBag className="h-5 w-5" />
              <span>Explore Hardware Kits</span>
            </a>

            <a
              href="#courses"
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-7 py-3.5 text-sm sm:text-base font-semibold transition-all hover:scale-105 min-h-[48px]"
            >
              <BookOpen className="h-5 w-5 text-slate-400" />
              <span>View Learning Modules</span>
            </a>
          </div>

          {/* Quick Value Badges */}
          <div className="mx-auto flex flex-wrap items-center justify-center gap-4 sm:gap-8 pt-6 text-xs text-slate-400">
            <div className="flex items-center space-x-2">
              <Truck className="h-4 w-4 text-emerald-400" />
              <span>Fast 3–5 Day India Shipping</span>
            </div>
            <div className="flex items-center space-x-2">
              <ShieldCheck className="h-4 w-4 text-blue-400" />
              <span>7-Day Replacement Guarantee</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="h-4 w-4 text-amber-400" />
              <span>100% Tested Components</span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. HARDWARE KITS CATALOG
         ===================================================================== */}
      <section id="kits" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10 scroll-mt-24">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Product Catalog</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Popular DIY Robotics Hardware &amp; Shields
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Pre-inspected components, modular chassis, and sensor arrays tailored for engineering labs and hobby projects.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {HARDWARE_KITS.map((item) => (
            <div
              key={item.id}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md">
                    {item.category}
                  </span>
                  {item.badge && (
                    <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </div>

                <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                  {item.name}
                </h3>

                <div className="flex items-center space-x-2 text-xs text-slate-500">
                  <div className="flex items-center text-amber-500">
                    <Star className="h-3.5 w-3.5 fill-amber-400" />
                    <span className="ml-1 font-bold text-slate-800">{item.rating}</span>
                  </div>
                  <span>•</span>
                  <span>({item.reviewsCount} verified buyers)</span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.description}
                </p>

                <div className="border-t border-slate-100 pt-3 space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    What’s Included:
                  </div>
                  <ul className="space-y-1 text-xs text-slate-700">
                    {item.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start space-x-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-400 line-through">₹{item.originalPrice}.00</div>
                  <div className="text-xl font-black text-slate-900">₹{item.price}.00</div>
                </div>

                <Link
                  href="/contact"
                  className="inline-flex items-center space-x-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-4 py-2.5 text-xs font-bold transition-all shadow-xs"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>Order Kit</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          3. DIGITAL LEARNING MODULES
         ===================================================================== */}
      <section id="courses" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10 scroll-mt-24">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Educational Guides</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Comprehensive Digital Guides &amp; Code Blueprints
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Step-by-step schematics, source code files, and Kinematics walk-throughs for embedded robotics development.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DIGITAL_COURSES.map((course) => (
            <div
              key={course.id}
              className="rounded-3xl border border-indigo-100 bg-gradient-to-b from-indigo-50/40 via-white to-white p-6 shadow-xs flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <span className="text-[10px] font-extrabold uppercase tracking-wider bg-indigo-100 text-indigo-800 px-2.5 py-1 rounded-md">
                  {course.level}
                </span>

                <h3 className="text-base font-bold text-slate-900 leading-snug">
                  {course.title}
                </h3>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {course.description}
                </p>

                <div className="rounded-xl bg-slate-50 border border-slate-200/60 p-2.5 text-[11px] text-slate-700 font-medium">
                  📦 <strong>Format:</strong> {course.format}
                </div>

                <ul className="space-y-1.5 text-xs text-slate-700 pt-2">
                  {course.highlights.map((h, i) => (
                    <li key={i} className="flex items-start space-x-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-400 line-through">₹{course.originalPrice}.00</div>
                  <div className="text-xl font-black text-indigo-600">₹{course.price}.00</div>
                </div>

                <Link
                  href="/contact"
                  className="inline-flex items-center space-x-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 text-xs font-bold transition-all shadow-xs"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Get Guide</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          4. STORE VALUE PILLARS & TRUST BADGES
         ===================================================================== */}
      <section className="bg-slate-100 py-12 sm:py-16 border-y border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-2 mb-10 max-w-xl mx-auto">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              Why Engineers &amp; Students Trust Our Store
            </h2>
            <p className="text-xs text-slate-500">
              Built by hands-on robotics engineers for students, makers, and innovators across India.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="rounded-2xl bg-white p-5 border border-slate-200 shadow-xs space-y-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Truck className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Prompt Pan-India Shipping</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Orders packed within 24–48 hours and shipped through Speed Post, Blue Dart &amp; Delhivery with AWB tracking.
              </p>
            </div>

            <div className="rounded-2xl bg-white p-5 border border-slate-200 shadow-xs space-y-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">7-Day Quality Replacement</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Every component is verified on test benches. Defective parts replaced with zero courier surcharge.
              </p>
            </div>

            <div className="rounded-2xl bg-white p-5 border border-slate-200 shadow-xs space-y-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Cpu className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Tested Hardware Modules</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Pre-calibrated sensors and robust motor drivers designed to withstand real student lab experimentation.
              </p>
            </div>

            <div className="rounded-2xl bg-white p-5 border border-slate-200 shadow-xs space-y-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Zap className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Instant Digital Access</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                CAD files, circuit diagrams, and C++/Python source code repositories delivered immediately upon order.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. CUSTOMER FAQ
         ===================================================================== */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Help &amp; Answers</span>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Frequently Asked Questions</h2>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-1.5">
            <h4 className="text-sm font-bold text-slate-900">How long does shipping take?</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Dispatches occur within 24 to 48 hours. Orders across Andhra Pradesh and southern states typically arrive in 2–3 business days. All other states arrive in 3–5 business days. Local campus pickup is also available at SVCE Tirupati.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-1.5">
            <h4 className="text-sm font-bold text-slate-900">What payment modes are supported?</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              We accept all major UPI apps (Google Pay, PhonePe, Paytm, BHIM), Credit/Debit Cards (Visa, Mastercard, RuPay), and Net Banking via our PCI-DSS Level 1 certified gateway partner, Razorpay.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-1.5">
            <h4 className="text-sm font-bold text-slate-900">Can I get technical support for assembling the kit?</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Yes! Every hardware kit comes with detailed circuit schematics and verified starter code. For any wiring assistance or code debugging, you can reach our engineering desk at saivigneshparandla142@gmail.com.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
