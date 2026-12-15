import { go } from "../../router";

const ALL_FEATURES = [
  {
    title: "GST Calculator",
    desc: "Calculate CGST, SGST, IGST, and UTGST across 0%, 5%, 12%, 18%, 28%, and special rates with odd-paisa split safeguards.",
    icon: "M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z",
  },
  {
    title: "GST Invoice Generator",
    desc: "Generate professional tax invoices compliant with Rule 46 of the CGST Rules, with automatic state code determination.",
    icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
  },
  {
    title: "Sales Management",
    desc: "Seamless consolidation of multi-channel e-commerce sales from Amazon, Flipkart, Meesho, and direct offline B2B/B2C.",
    icon: "M13 7h8m0 0v8m0-8l-8 8-4-4-6 6",
  },
  {
    title: "Purchase Management",
    desc: "Track vendor invoices, input tax credit eligibility, and maintain clean audit records for tax assessment.",
    icon: "M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z",
  },
  {
    title: "GST Return Preparation",
    desc: "Automated engine that groups transactions by state, rate, and supply type without manual spreadsheet errors.",
    icon: "M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2",
  },
  {
    title: "GSTR-1 Preparation",
    desc: "Generates portal-compliant JSON containing Table 7 B2C (Small), B2C (Large), and interstate breakdown tables.",
    icon: "M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
  },
  {
    title: "GSTR-3B Preparation",
    desc: "Derives Table 3.1(a) taxable supplies, Table 3.2 unregistered interstate supplies, and Table 4 eligible ITC automatically.",
    icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01",
  },
  {
    title: "GST Reports & Summaries",
    desc: "Interactive financial views, total turnover metrics, platform-by-platform summaries, and download history.",
    icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
  },
  {
    title: "Customer Management",
    desc: "Maintain customer GSTIN records, verify state tax jurisdiction codes, and track customer invoice payment statuses.",
    icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
  },
  {
    title: "Vendor Management",
    desc: "Organize supplier data, monitor GSTR-2B compliance, and flag vendors who fail to upload their outward invoices.",
    icon: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",
  },
  {
    title: "Financial Analytics",
    desc: "Visualize monthly tax liabilities, input tax credit trends, sales distribution by state, and refund patterns.",
    icon: "M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z",
  },
  {
    title: "Multi-Client Management",
    desc: "Built for CAs and tax consultants. Maintain isolated workspaces per client GSTIN without cross-contamination.",
    icon: "M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z",
  },
];

export function FeaturesPage() {
  return (
    <div className="space-y-16 px-4 sm:px-8 py-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="rounded-full bg-coral/10 border border-coral/25 px-3.5 py-1 text-xs font-bold text-coral-dark uppercase tracking-wider">
          Complete Feature Suite
        </span>
        <h1 className="text-4xl sm:text-5xl font-black text-navy tracking-tight">
          Everything You Need for <span className="bg-gradient-to-r from-coral via-coral-hover to-navy bg-clip-text text-transparent">Flawless GST Compliance</span>
        </h1>
        <p className="text-base text-navy/75 leading-relaxed">
          GSTHelper replaces complex Excel sheets and manual reconciliations with a modern, automated platform built strictly to GST portal standards.
        </p>
      </div>

      {/* Grid of 12 Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ALL_FEATURES.map((f) => (
          <div
            key={f.title}
            className="glass-card glass-card-hover rounded-3xl p-6 border border-navy/10 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-coral text-white shadow-md shadow-coral/20">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={f.icon} />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-navy">{f.title}</h3>
              <p className="text-sm text-navy/75 leading-relaxed">{f.desc}</p>
            </div>
            <button
              onClick={() => go("register")}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-coral-hover hover:text-coral-dark transition-colors pt-2"
            >
              Get Started with {f.title} &rarr;
            </button>
          </div>
        ))}
      </div>

      {/* Bottom CTA */}
      <div className="glass-panel rounded-3xl p-8 text-center border border-navy/10 space-y-4">
        <h3 className="text-2xl font-bold text-navy">Experience the Full Platform</h3>
        <p className="text-sm text-navy/75 max-w-xl mx-auto">
          Start for free today. Upload reports from any marketplace and prepare returns without waiting for manual accounting cycles.
        </p>
        <button
          onClick={() => go("register")}
          className="rounded-2xl bg-coral hover:bg-coral-hover px-7 py-3 text-sm font-bold text-white shadow-lg shadow-coral/30 hover:shadow-xl transition-all"
        >
          Start Filing Returns &rarr;
        </button>
      </div>
    </div>
  );
}
