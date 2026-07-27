import { Link } from "react-router-dom";
import {
  LocateFixed,
  Brain,
  FileText,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  AlertTriangle,
  Quote,
} from "lucide-react";

function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0B0813] text-white font-sans antialiased selection:bg-purple-500/30 overflow-x-hidden">

      {/* Ambient background glow */}
      <div className="fixed inset-0 bg-gradient-to-br from-purple-950/30 via-[#0d0620]/50 to-[#0B0813] pointer-events-none" />
      <div className="fixed top-[-10%] left-[10%] w-[500px] h-[500px] bg-purple-600/15 rounded-full blur-[150px] pointer-events-none" />
      <div className="fixed bottom-[10%] right-[5%] w-[400px] h-[400px] bg-indigo-600/10 rounded-full blur-[130px] pointer-events-none" />

      {/* HEADER */}
      <header className="border-b border-white/5 bg-[#0B0813]">
        <nav className="max-w-[1280px] mx-auto px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl font-mono font-bold tracking-wide text-[#E4D4FF]">PestAI</span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-[13px] font-mono text-[#C4B5E3]">
            <a href="#features" className="text-[#EADDFF] relative pb-1">
              Features
              <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#9333EA]"></span>
            </a>
            <a href="#solutions" className="transition-colors hover:text-[#EADDFF]">Solutions</a>
            <a href="#about" className="transition-colors hover:text-[#EADDFF]">About</a>
            <a href="#contact" className="transition-colors hover:text-[#EADDFF]">Contact</a>
          </div>

          <div className="flex items-center gap-6">
            <a href="/login" className="text-[13px] font-mono text-[#C4B5E3] transition hover:text-[#EADDFF]">Login</a>
            <Link
              to="/signup"
              className="rounded-lg bg-gradient-to-r from-[#9333EA] to-[#7C3AED] px-6 py-2.5 text-[13px] font-mono font-semibold text-white transition hover:opacity-95 shadow-[0_0_15px_rgba(147,51,234,0.3)]"
            >
              Get Started
            </Link>
          </div>
        </nav>
      </header>

      <main className="relative z-10 max-w-[1280px] mx-auto px-8">

        {/* ═══════════════════ HERO ═══════════════════ */}
        <section className="pt-[51px] pb-20 flex flex-col lg:flex-row gap-12 items-center" style={{ maxWidth: '1280px' }}>
          {/* Left column */}
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#2A2045] bg-[#160F2A] px-4 py-1.5 text-xs font-mono text-[#B49AE8]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#9333EA]"></span>
              Next-Gen Orchard Management
            </div>

            <h1 className="text-4xl lg:text-[52px] font-bold leading-[1.12] tracking-tight text-white">
              Build smarter, more resilient{" "}
              <span className="text-[#B49AE8]">orchards with AI</span>
            </h1>

            <p className="max-w-md text-sm leading-relaxed text-[#8B7FAD]">
              PestAI combines real-time sensory data with advanced biological
              modeling to predict outbreaks before they happen. Scale your
              operations with precision.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#9333EA] to-[#7C3AED] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-95 shadow-[0_0_25px_rgba(147,51,234,0.5)]"
              >
                Deploy Now <ArrowRight className="w-4 h-4" />
              </Link>
              <button className="rounded-lg border border-[#2A2045] bg-transparent px-6 py-3 text-sm font-semibold text-[#C4B5E3] transition hover:bg-white/5 hover:text-white">
                View Demo
              </button>
            </div>
          </div>

          {/* Right column – Dashboard card */}
          <div className="rounded-xl border border-[#2A2045] overflow-hidden relative" style={{ backgroundColor: 'rgba(22, 14, 48, 0.6)' }}>
            <img
              src="/hero_dashboard.png"
              alt="AGRSCOUT Precision Orchard Management Dashboard"
              className="w-full h-full object-cover"
            />
          </div>
        </section>

        {/* ═══════════════ FEATURES ═══════════════ */}
        <section id="features" className="py-20 lg:py-28">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Engineered for Agricultural Excellence
            </h2>
            <p className="text-sm text-[#8B7FAD] leading-relaxed">
              Precision at scale. Our modular platform integrates directly with
              your existing infrastructure to provide actionable insights.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Card 1 – Precision Monitoring */}
            <div className="rounded-xl border border-[#1F1839] bg-[#110D1F] p-7 flex flex-col justify-between min-h-[300px] group hover:border-[#2A2045] transition-colors">
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#1F1839] border border-[#2A2045] flex items-center justify-center mb-6">
                  <LocateFixed className="w-5 h-5 text-[#B49AE8]" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-3">Precision Monitoring</h3>
                <p className="text-[13px] text-[#8B7FAD] leading-relaxed">
                  High-density sensor arrays track micro-climates, canopy density, and trap counts
                  with 99.8% uptime.
                </p>
              </div>
              {/* <div className="flex items-center gap-2 mt-8">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-[11px] font-mono text-emerald-400">System Status: Safe</span>
              </div> */}
            </div>

            {/* Card 2 – AI Outbreak Forecasting */}
            <div className="rounded-xl border border-[#1F1839] bg-[#110D1F] p-7 flex flex-col justify-between min-h-[300px] group hover:border-[#2A2045] transition-colors">
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#1F1839] border border-[#2A2045] flex items-center justify-center mb-6">
                  <Brain className="w-5 h-5 text-[#B49AE8]" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-3">AI Outbreak Forecasting</h3>
                <p className="text-[13px] text-[#8B7FAD] leading-relaxed">
                  Our neural networks analyze historical pest data against current weather patterns to
                  predict risk levels 14 days out.
                </p>
              </div>

            </div>

            {/* Card 3 – Automated IPM Reporting */}
            <div className="rounded-xl border border-[#1F1839] bg-[#110D1F] p-7 flex flex-col justify-between min-h-[300px] group hover:border-[#2A2045] transition-colors">
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#1F1839] border border-[#2A2045] flex items-center justify-center mb-6">
                  <FileText className="w-5 h-5 text-[#B49AE8]" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-3">Automated IPM Reporting</h3>
                <p className="text-[13px] text-[#8B7FAD] leading-relaxed">
                  Generate audit-ready Integrated Pest Management reports instantly. Compliance
                  documentation made effortless.
                </p>
              </div>
              {/* <div className="flex items-center gap-2 mt-8">
                <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                <span className="text-[11px] font-mono text-red-400">Critical: Action Required</span>
              </div> */}
            </div>
          </div>
        </section>

        {/* ═══════════════ TESTIMONIALS ═══════════════ */}
        <section className="pt-16 pb-32">
          <div className="flex flex-col lg:flex-row gap-6 items-start max-w-[1216px] mx-auto">
            {/* Left – Heading */}
            <div className="flex flex-col justify-center">
              <h2 className="text-3xl md:text-4xl font-bold text-white leading-tight mb-6">
                Trusted by the World's Leading Growers
              </h2>
              <div className="flex items-center gap-3 mb-2">
                <div className="flex -space-x-2">
                  <div className="w-8 h-8 rounded-full bg-[#2A2045] border-2 border-[#0B0813]"></div>
                  <div className="w-8 h-8 rounded-full bg-[#1F1839] border-2 border-[#0B0813]"></div>
                  <div className="w-8 h-8 rounded-full bg-[#160F2A] border-2 border-[#0B0813]"></div>
                </div>
                <span className="text-xs text-[#8B7FAD] font-mono">500+ Orchards Globally</span>
              </div>
            </div>

            {/* Testimonial 1 */}
            <div className="rounded-xl border border-[#1F1839] bg-[#110D1F] p-7">
              <Quote className="w-5 h-5 text-[#7C3AED] mb-4 rotate-180" />
              <p className="text-sm text-[#C4B5E3] leading-relaxed mb-8 italic">
                "PestAI reduced our chemical spray applications by 30% in the first season. The
                accuracy of the outbreak predictions is frankly terrifying."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#2A2045] flex items-center justify-center text-xs font-bold text-[#B49AE8]">DT</div>
                <div>
                  <div className="text-sm font-semibold text-white">David Thorne</div>
                  <div className="text-[11px] text-[#8B7FAD]">Manager, Emerald Acres</div>
                </div>
              </div>
            </div>

            {/* Testimonial 2 */}
            <div className="rounded-xl border border-[#1F1839] bg-[#110D1F] p-7">
              <Quote className="w-5 h-5 text-[#7C3AED] mb-4 rotate-180" />
              <p className="text-sm text-[#C4B5E3] leading-relaxed mb-8 italic">
                "The high-resolution heatmaps changed how we deploy our crew. We no longer
                walk the entire 1,000 acres—we only go where the data tells us."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#2A2045] flex items-center justify-center text-xs font-bold text-[#B49AE8]">ER</div>
                <div>
                  <div className="text-sm font-semibold text-white">Elena Rodriguez</div>
                  <div className="text-[11px] text-[#8B7FAD]">Chief Agronomist, SunValley Fruits</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════ CTA ═══════════════ */}
        <section className="py-20 lg:py-24">
          <div className="rounded-2xl border border-[#1F1839] px-8 py-16 text-center max-w-[960px] mx-auto" style={{ backgroundColor: '#110D1F' }}>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Start Managing Your Orchards Smarter
            </h2>
            <p className="mx-auto max-w-lg text-sm text-[#8B7FAD] mb-10 leading-relaxed">
              Join the technological revolution in agriculture. Deploy PestAI and secure your
              harvest against tomorrow's challenges.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-lg bg-[#7C3AED] px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-[#6D28D9]"
              >
                Get Started <ArrowRight className="w-4 h-4" />
              </Link>
              <button className="rounded-lg border border-[#2A2045] bg-transparent px-8 py-3.5 text-sm font-semibold text-[#C4B5E3] transition hover:bg-white/5 hover:text-white">
                Request a Quote
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-white/5 bg-[#0B0813]">
        <div className="max-w-[1280px] mx-auto px-8 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="text-lg font-mono font-bold text-[#E4D4FF]">PestAI</div>
            <div className="hidden md:block w-px h-4 bg-white/10"></div>
            <div className="text-[11px] text-[#8B7FAD]">Precision Agriculture Excellence</div>
          </div>

          <div className="flex items-center gap-6 text-[11px] text-[#8B7FAD]">
            <a href="#" className="hover:text-white transition">Privacy Policy</a>
            <a href="#" className="hover:text-white transition">Terms of Service</a>
            <a href="#" className="hover:text-white transition">Security</a>
            <a href="#" className="hover:text-white transition">Status</a>
          </div>

          <div className="text-[11px] text-[#5A4F73]">
            © 2024 PestAI. Precision Agriculture. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;