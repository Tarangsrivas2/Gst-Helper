import { go } from "../../router";

export function HomePage() {
  return (
    <div className="space-y-24 px-4 sm:px-8 py-8 max-w-7xl mx-auto">
      {/* 1. HERO SECTION */}
      <section className="relative pt-6 pb-12 lg:pt-12 text-center lg:text-left">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Hero Left Content */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-coral/30 bg-white px-4 py-1.5 text-xs font-semibold text-navy shadow-sm backdrop-blur-md">
              <span className="flex h-2 w-2 rounded-full bg-coral animate-pulse"></span>
              Modern GST Automation for Indian Sellers & CAs
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-navy leading-[1.12]">
              Your Complete <span className="bg-gradient-to-r from-coral via-coral-hover to-navy bg-clip-text text-transparent">GST Management</span> Solution.
            </h1>

            <p className="text-base sm:text-lg text-navy/75 font-medium max-w-2xl leading-relaxed">
              Simplify GST compliance, manage invoices, calculate taxes, prepare returns, and monitor your business finances — all from one powerful platform.
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                onClick={() => go("register")}
                className="rounded-2xl bg-coral hover:bg-coral-hover px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-coral/30 hover:shadow-2xl hover:shadow-coral/40 hover:-translate-y-0.5 transition-all"
              >
                Get Started Free &rarr;
              </button>
              <button
                onClick={() => go("features")}
                className="glass-card rounded-2xl px-6 py-3.5 text-sm font-bold text-navy border border-navy/25 hover:text-coral hover:bg-navy-tint transition-all shadow-sm"
              >
                Explore Features
              </button>
            </div>

            {/* Quick trust metrics */}
            <div className="pt-6 border-t border-navy/15 grid grid-cols-3 gap-4 text-center lg:text-left">
              <div>
                <p className="text-2xl font-black text-navy">100%</p>
                <p className="text-xs font-medium text-navy/65">Accurate Tax Rounding</p>
              </div>
              <div>
                <p className="text-2xl font-black text-navy">₹0 Overdraft</p>
                <p className="text-xs font-medium text-navy/65">Auto GSTR-2B ITC Match</p>
              </div>
              <div>
                <p className="text-2xl font-black text-navy">Multi-Channel</p>
                <p className="text-xs font-medium text-navy/65">Amazon, Flipkart & Meesho</p>
              </div>
            </div>
          </div>

          {/* Hero Right: Floating Glass Cards & Visual Composition */}
          <div className="lg:col-span-5 relative flex justify-center items-center">
            {/* Ambient Back Glow */}
            <div className="absolute h-72 w-72 bg-gradient-to-tr from-coral/15 via-navy/10 to-coral/15 rounded-full blur-3xl -z-10 animate-pulse"></div>

            <div className="w-full max-w-md space-y-4">
              {/* Main Floating Glass Hero Card */}
              <div className="glass-panel rounded-3xl p-6 shadow-2xl relative border border-navy/15">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-coral to-coral-dark text-white font-bold text-xs shadow-md">
                      GST
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-navy">Return Consolidation</h3>
                      <p className="text-[10px] text-navy/60">June 2026 Return Period</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-navy-tint px-2.5 py-0.5 text-[11px] font-bold text-navy border border-navy/20">
                    Ready to Upload
                  </span>
                </div>

                {/* Simulated Progress bar */}
                <div className="space-y-2 py-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-navy/75">Reconciliation Match</span>
                    <span className="text-coral-hover">96.5%</span>
                  </div>
                  <div className="h-2 w-full bg-navy/10 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-navy to-coral rounded-full w-[96.5%]"></div>
                  </div>
                </div>

                {/* Sub cards */}
                <div className="grid grid-cols-2 gap-2.5 mt-3 pt-3 border-t border-navy/10">
                  <div className="rounded-xl bg-navy-tint p-2.5 border border-navy/10">
                    <span className="text-[10px] text-navy/60 font-medium">GSTR-1 (B2CS)</span>
                    <p className="text-sm font-extrabold text-navy">₹3,12,400</p>
                  </div>
                  <div className="rounded-xl bg-navy-tint p-2.5 border border-navy/10">
                    <span className="text-[10px] text-navy/60 font-medium">GSTR-3B ITC (Table 4)</span>
                    <p className="text-sm font-extrabold text-coral-hover">₹44,772</p>
                  </div>
                </div>
              </div>

              {/* Second Floating Glass Card (Offset) */}
              <div className="glass-card rounded-2xl p-4 shadow-lg flex items-center justify-between border border-navy/15 transform translate-x-3 -translate-y-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-coral/15 text-coral text-sm font-bold">
                    ✓
                  </div>
                  <div>
                    <p className="text-xs font-bold text-navy">Portal-Ready JSON Generated</p>
                    <p className="text-[10px] text-navy/60">Zero errors · Verified POS & tax rates</p>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-coral-hover">Instant</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. HOW GSTHELPER WORKS (4 CONNECTED STEPS) */}
      <section className="space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="rounded-full bg-coral/10 border border-coral/25 px-3.5 py-1 text-xs font-bold text-coral-dark uppercase tracking-wider">
            Simple 4-Step Process
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy">
            How GSTHelper Works
          </h2>
          <p className="text-sm sm:text-base text-navy/75">
            From raw platform exports to portal upload in minutes with zero manual formulas.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              num: "01",
              title: "Create Your Account",
              desc: "Sign up as a Business Owner or Chartered Accountant. Choose your workflow and register your GSTIN.",
              icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
            },
            {
              num: "02",
              title: "Add Business Details",
              desc: "Configure return periods, seller GSTINs, and default tax configurations for multi-state operations.",
              icon: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",
            },
            {
              num: "03",
              title: "Manage GST Operations",
              desc: "Drop Amazon MTR, Flipkart sales reports, Meesho sheets, and GSTR-2B JSON. System handles deduplication automatically.",
              icon: "M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12",
            },
            {
              num: "04",
              title: "Track Reports & Compliance",
              desc: "Download verified GSTR-1 and GSTR-3B JSON files. Upload straight to the GST portal with complete confidence.",
              icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
            },
          ].map((s) => (
            <div key={s.num} className="glass-card glass-card-hover rounded-3xl p-6 relative border border-navy/10 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-coral text-white shadow-md shadow-coral/20">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={s.icon} />
                  </svg>
                </div>
                <span className="text-3xl font-black text-navy/10">{s.num}</span>
              </div>
              <h3 className="text-lg font-bold text-navy">{s.title}</h3>
              <p className="text-sm text-navy/75 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. CORE FEATURES HIGHLIGHT */}
      <section className="space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="rounded-full bg-coral/10 border border-coral/25 px-3.5 py-1 text-xs font-bold text-coral-dark uppercase tracking-wider">
            Features
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy">
            Engineered for Precision & Compliance
          </h2>
          <p className="text-sm sm:text-base text-navy/75">
            Everything your finance team and accounting practice needs to prepare returns without human error.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              title: "GST Return Preparation",
              desc: "Consolidates multi-platform sales, nets returns, discounts, and cashback credit notes into single compliant filing payloads.",
              icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
            },
            {
              title: "GSTR-1 & 3B Generation",
              desc: "Official JSON compliant with government portal schema. Populates B2CS, Table 3.1(a), 3.2, and 4 (ITC).",
              icon: "M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2",
            },
            {
              title: "Multi-Platform Sales Tracking",
              desc: "Native format parsers for Amazon MTR CSV, Amazon RTF Excel, Flipkart GSTR/Sales Reports, and Meesho TCS archives.",
              icon: "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z",
            },
            {
              title: "GSTR-2B ITC Matching",
              desc: "Direct JSON reconciliation against your purchase tax credits. Never claim ineligible credits or overwrite portal drafts.",
              icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4",
            },
            {
              title: "Smart Error Reports & Validation",
              desc: "Pre-validates seller GSTIN, Place of Supply codes, retired union territories, and odd-paisa tax splits before submission.",
              icon: "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z",
            },
            {
              title: "CA & Multi-Client Records",
              desc: "Switch between multiple client accounts seamlessly without mixing GSTINs or return periods.",
              icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
            },
          ].map((f) => (
            <div key={f.title} className="glass-card glass-card-hover rounded-3xl p-6 border border-navy/10 space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-coral/15 text-coral">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={f.icon} />
                </svg>
              </div>
              <h3 className="text-base font-bold text-navy">{f.title}</h3>
              <p className="text-sm text-navy/75 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        <div className="text-center pt-4">
          <button
            onClick={() => go("features")}
            className="rounded-2xl border border-navy/25 bg-white px-6 py-3 text-sm font-bold text-navy shadow-sm hover:bg-navy-tint hover:text-coral transition-all"
          >
            View All 12 Platform Capabilities &rarr;
          </button>
        </div>
      </section>

      {/* 4. CALL TO ACTION BANNER */}
      <section className="glass-panel rounded-3xl p-8 sm:p-12 text-center border border-navy/10 relative overflow-hidden">
        <div className="max-w-2xl mx-auto space-y-5">
          <h2 className="text-3xl sm:text-4xl font-black text-navy">
            Ready to Streamline Your GST Filing?
          </h2>
          <p className="text-navy/75 text-sm sm:text-base">
            Join hundreds of e-commerce sellers, businesses, and accounting professionals filing accurate GST returns in seconds.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <button
              onClick={() => go("register")}
              className="rounded-2xl bg-coral hover:bg-coral-hover px-8 py-3.5 text-sm font-bold text-white shadow-xl shadow-coral/30 hover:shadow-2xl transition-all"
            >
              Get Started for Free
            </button>
            <button
              onClick={() => go("login")}
              className="glass-card rounded-2xl px-8 py-3.5 text-sm font-bold text-navy border border-navy/25 hover:text-coral hover:bg-navy-tint transition-all shadow-sm"
            >
              Sign In to Your Dashboard
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
