import { go } from "../../router";

export function SolutionsPage() {
  return (
    <div className="space-y-20 px-4 sm:px-8 py-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="rounded-full bg-coral/10 border border-coral/25 px-3.5 py-1 text-xs font-bold text-coral-dark uppercase tracking-wider">
          Tailored Solutions
        </span>
        <h1 className="text-4xl sm:text-5xl font-black text-navy tracking-tight">
          Purpose-Built for Every <span className="bg-gradient-to-r from-coral via-coral-hover to-navy bg-clip-text text-transparent">Tax Workflow</span>
        </h1>
        <p className="text-base text-navy/75 leading-relaxed">
          Whether you manage one high-volume e-commerce brand or handle GST compliance for fifty corporate clients, GSTHelper adapts to your exact scale.
        </p>
      </div>

      {/* 1. Solution: For Business Owners */}
      <div className="glass-panel rounded-3xl p-8 sm:p-10 border border-navy/10 space-y-6">
        <div className="flex flex-col lg:flex-row gap-8 items-start justify-between">
          <div className="space-y-4 max-w-2xl">
            <span className="rounded-full bg-coral/10 border border-coral/25 px-3 py-1 text-xs font-bold text-coral-dark uppercase">
              Business Owners & D2C Brands
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy">
              Total Financial Visibility & Effortless GST Return Preparation
            </h2>
            <p className="text-sm text-navy/75 leading-relaxed">
              Stop juggling divergent sales spreadsheets from Amazon MTR, Flipkart GSTR/Sales reports, and Meesho orders. GSTHelper unifies them into single consolidated returns with automatic credit note offsetting and verified place of supply codes.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {[
                "Consolidated B2CS & B2CL reporting",
                "Automated refund and cancellation netting",
                "Purchase vs ITC reconciliation (GSTR-2B)",
                "Error-checked GSTR-1 & GSTR-3B JSON",
                "Audit-proof data summaries by state",
                "Zero manual math or formula mistakes",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2 text-xs font-semibold text-navy/85">
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-coral/15 text-coral text-[10px]">✓</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <div className="pt-4">
              <button
                onClick={() => go("register")}
                className="rounded-2xl bg-coral hover:bg-coral-hover px-6 py-3 text-xs font-bold text-white shadow-md shadow-coral/25 hover:shadow-lg transition-all"
              >
                Sign Up as Business User &rarr;
              </button>
            </div>
          </div>

          <div className="w-full lg:w-80 glass-card rounded-2xl p-5 border border-navy/10 shadow-lg space-y-3">
            <h4 className="text-xs font-bold text-navy uppercase tracking-wider">Business Impact</h4>
            <div className="space-y-2">
              <div className="rounded-xl bg-navy-tint border border-navy/10 p-3">
                <span className="text-[11px] text-navy/65 font-medium">Monthly Filing Time</span>
                <p className="text-xl font-black text-coral-hover">Under 5 Minutes</p>
              </div>
              <div className="rounded-xl bg-navy-tint border border-navy/10 p-3">
                <span className="text-[11px] text-navy/65 font-medium">Reconciliation Accuracy</span>
                <p className="text-xl font-black text-navy">100% Tax Consistency</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Solution: For Accountants & CA Firms */}
      <div className="glass-panel rounded-3xl p-8 sm:p-10 border border-navy/10 space-y-6">
        <div className="flex flex-col lg:flex-row gap-8 items-start justify-between">
          <div className="space-y-4 max-w-2xl">
            <span className="rounded-full bg-navy/10 border border-navy/20 px-3 py-1 text-xs font-bold text-navy uppercase">
              Chartered Accountants & Tax Practitioners
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy">
              High-Velocity Client Workflows & Multi-GSTIN Batch Processing
            </h2>
            <p className="text-sm text-navy/75 leading-relaxed">
              Designed specifically for tax professionals handling dozens of sellers. Strict GSTIN boundary enforcement prevents accidental data leakage across client files, while automated portal rule validations prevent schema rejections upon government portal upload.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {[
                "Strict isolation across multiple client GSTINs",
                "Instant detection of mismatched return periods",
                "Automated GSTR-3B Table 4 ITC safety gates",
                "Odd-paisa CGST/SGST balance validation",
                "Batch upload & ZIP archive expansion",
                "Direct JSON downloads matching portal v3.2.4",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2 text-xs font-semibold text-navy/85">
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-coral/15 text-coral text-[10px]">✓</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <div className="pt-4">
              <button
                onClick={() => go("register")}
                className="rounded-2xl bg-coral hover:bg-coral-hover px-6 py-3 text-xs font-bold text-white shadow-md shadow-coral/25 hover:shadow-lg transition-all"
              >
                Sign Up as Accountant / CA &rarr;
              </button>
            </div>
          </div>

          <div className="w-full lg:w-80 glass-card rounded-2xl p-5 border border-navy/10 shadow-lg space-y-3">
            <h4 className="text-xs font-bold text-navy uppercase tracking-wider">Practice Efficiency</h4>
            <div className="space-y-2">
              <div className="rounded-xl bg-navy-tint border border-navy/10 p-3">
                <span className="text-[11px] text-navy/65 font-medium">Rejection Rate on Portal</span>
                <p className="text-xl font-black text-navy">0.0% Structural Rejections</p>
              </div>
              <div className="rounded-xl bg-navy-tint border border-navy/10 p-3">
                <span className="text-[11px] text-navy/65 font-medium">Throughput</span>
                <p className="text-xl font-black text-coral-hover">Up to 40 Reports / Batch</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Solution: For Freelancers & Small Businesses */}
      <div className="glass-panel rounded-3xl p-8 sm:p-10 border border-navy/10 space-y-6">
        <div className="flex flex-col lg:flex-row gap-8 items-start justify-between">
          <div className="space-y-4 max-w-2xl">
            <span className="rounded-full bg-coral/10 border border-coral/25 px-3 py-1 text-xs font-bold text-coral-dark uppercase">
              Freelancers, Creators & Startups
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy">
              Clear Compliance Without the Enterprise Complexity
            </h2>
            <p className="text-sm text-navy/75 leading-relaxed">
              If you're just getting started with GST registration, GSTHelper provides clean, straightforward tools to calculate correct tax breakdowns, create compliant invoices, and file your monthly or quarterly returns without expensive software overhead.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {[
                "Simple, user-friendly interface with guided tours",
                "Instant GST calculator with reverse charge calculations",
                "Single-file upload support for beginner sellers",
                "Plain-language error reports with row-by-row pointers",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2 text-xs font-semibold text-navy/85">
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-coral/15 text-coral text-[10px]">✓</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <div className="pt-4">
              <button
                onClick={() => go("register")}
                className="rounded-2xl bg-coral hover:bg-coral-hover px-6 py-3 text-xs font-bold text-white shadow-md shadow-coral/25 hover:shadow-lg transition-all"
              >
                Get Started Free &rarr;
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
