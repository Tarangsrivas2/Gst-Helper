import { go } from "../../router";

export function AboutPage() {
  const FAQS = [
    {
      q: "Does GSTHelper submit returns directly to the GST Portal on my behalf?",
      a: "No. GSTHelper automates data consolidation, mathematical reconciliation, tax computation, and JSON payload building. It generates official, portal-compliant JSON files (GSTR-1 & GSTR-3B) that you upload yourself directly into your GST Portal account using your official credentials.",
    },
    {
      q: "Which e-commerce platforms and reports are supported?",
      a: "GSTHelper natively parses Amazon MTR (Merchant Tax Report CSV) and Amazon GST Ready-to-File (RTF Excel), Flipkart GSTR returns & Sales Reports (with cashback credit notes), Meesho TCS sales & return archives, and official GST Portal GSTR-2B JSON statements.",
    },
    {
      q: "How does GSTHelper handle GSTR-2B and Input Tax Credit (ITC)?",
      a: "When you upload your GSTR-2B JSON file, GSTHelper reconciles inward supplies, isolates reverse-charge mechanisms (RCM), and populates Table 4 of GSTR-3B. If no GSTR-2B is provided, Table 4 is safely omitted so the GST portal's auto-drafted ITC figures are never accidentally overwritten with zeros.",
    },
    {
      q: "What security measures protect my financial and business data?",
      a: "GSTHelper runs with ephemeral processing memory and client-side encryption. Uploaded data is strictly isolated by seller GSTIN to avoid data cross-contamination. We enforce rate-limiting, strict input schema validation, and secure cryptographic hashes.",
    },
  ];

  return (
    <div className="space-y-16 px-4 sm:px-8 py-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="rounded-full bg-coral/10 border border-coral/25 px-3.5 py-1 text-xs font-bold text-coral-dark uppercase tracking-wider">
          About GSTHelper
        </span>
        <h1 className="text-4xl sm:text-5xl font-black text-navy tracking-tight">
          Simplifying Tax Operations for <span className="bg-gradient-to-r from-coral via-coral-hover to-navy bg-clip-text text-transparent">India's Digital Economy</span>
        </h1>
        <p className="text-base text-navy/75 leading-relaxed">
          Built to solve the immense operational headache faced by online sellers and tax professionals reconciling thousands of multi-state marketplace orders every month.
        </p>
      </div>

      {/* Mission & Platform Benefits */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card rounded-3xl p-6 border border-navy/10 space-y-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-coral/15 text-coral font-bold text-lg">
            🎯
          </div>
          <h3 className="text-base font-bold text-navy">Zero Error Tolerance</h3>
          <p className="text-xs text-navy/75 leading-relaxed">
            Eliminates spreadsheet copy-paste errors, retired union territory POS codes (e.g. Daman & Diu POS 25 mapped to 26), and half-paisa rounding discrepancies that trigger portal rejections.
          </p>
        </div>

        <div className="glass-card rounded-3xl p-6 border border-navy/10 space-y-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-navy/10 text-navy font-bold text-lg">
            🛡️
          </div>
          <h3 className="text-base font-bold text-navy">Strict Data Boundary</h3>
          <p className="text-xs text-navy/75 leading-relaxed">
            Every return is keyed strictly to the authenticated seller GSTIN and specific return period (`MMYYYY`). Mismatched GSTINs or periods are halted before processing to prevent cross-contamination.
          </p>
        </div>

        <div className="glass-card rounded-3xl p-6 border border-navy/10 space-y-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-coral/15 text-coral font-bold text-lg">
            ⚡
          </div>
          <h3 className="text-base font-bold text-navy">High-Performance Engine</h3>
          <p className="text-xs text-navy/75 leading-relaxed">
            Processes 50,000+ line-item transaction reports in seconds using streaming parsers and in-memory deduplication caches, giving you instantaneous filing output.
          </p>
        </div>
      </div>

      {/* FAQs Section */}
      <div className="space-y-6 max-w-3xl mx-auto">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-navy">Frequently Asked Questions</h2>
          <p className="text-xs sm:text-sm text-navy/65">Everything you need to know about GSTHelper and compliance workflows.</p>
        </div>

        <div className="space-y-4 pt-4">
          {FAQS.map((faq) => (
            <div key={faq.q} className="glass-card rounded-2xl p-5 border border-navy/10 space-y-2">
              <h3 className="text-sm font-bold text-navy">{faq.q}</h3>
              <p className="text-xs text-navy/75 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Call to Action */}
      <div className="glass-panel rounded-3xl p-8 text-center border border-navy/10 space-y-4 max-w-2xl mx-auto">
        <h3 className="text-2xl font-bold text-navy">Ready to Get Started?</h3>
        <p className="text-xs text-navy/75">
          Try GSTHelper for free on your next return cycle. No credit card required.
        </p>
        <button
          onClick={() => go("register")}
          className="rounded-2xl bg-coral hover:bg-coral-hover px-6 py-3 text-xs font-bold text-white shadow-md shadow-coral/25 hover:shadow-lg transition-all"
        >
          Create Free Account &rarr;
        </button>
      </div>
    </div>
  );
}
