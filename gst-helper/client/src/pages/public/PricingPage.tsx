import { useState } from "react";
import { go } from "../../router";

export function PricingPage() {
  const [yearly, setYearly] = useState(true);

  const PLANS = [
    {
      name: "Free Plan",
      desc: "Perfect for new sellers testing reconciliation and verifying marketplace report formats.",
      monthlyPrice: "₹0",
      yearlyPrice: "₹0",
      period: "forever",
      badge: "Get Started",
      highlight: false,
      features: [
        "1 GSTIN Profile",
        "Up to 2 Marketplace Reports / Month",
        "Amazon MTR, Flipkart & Meesho Support",
        "Portal-compliant GSTR-1 & 3B JSON",
        "Basic State Code Verification",
        "Community Support",
      ],
      cta: "Get Started Free",
      roleTarget: "register",
    },
    {
      name: "Starter Plan",
      desc: "Designed for active single-GSTIN e-commerce brands with regular monthly filings.",
      monthlyPrice: "₹499",
      yearlyPrice: "₹399",
      period: "per month",
      badge: "Popular",
      highlight: true,
      features: [
        "Everything in Free Plan",
        "Unlimited Monthly Uploads",
        "GSTR-2B Full ITC Reconciliation",
        "Period Auto-Sync & Mismatch Resolver",
        "Interactive Financial Analytics & Charts",
        "Priority Error Diagnosis & Guidance",
      ],
      cta: "Start 14-Day Free Trial",
      roleTarget: "register",
    },
    {
      name: "Professional Plan",
      desc: "For multi-state sellers requiring dedicated handling of interstate supplies and high turnover.",
      monthlyPrice: "₹1,199",
      yearlyPrice: "₹999",
      period: "per month",
      badge: "Growing Brands",
      highlight: false,
      features: [
        "Up to 5 GSTIN Profiles",
        "Batch Uploads & 40 MB File Handling",
        "Historical Filing Archives (12 Months)",
        "Odd-Paisa Balance Corrections",
        "Detailed Platform-Wise Auditing",
        "Email & Chat Priority Support",
      ],
      cta: "Upgrade to Professional",
      roleTarget: "register",
    },
    {
      name: "Accountant Plan",
      desc: "Tailored for Chartered Accountants and consulting firms managing dozens of seller accounts.",
      monthlyPrice: "₹2,499",
      yearlyPrice: "₹1,999",
      period: "per month",
      badge: "CA / Practitioner",
      highlight: false,
      features: [
        "Unlimited Client GSTINs",
        "CA Multi-Client Portal Access",
        "Instant Cross-GSTIN Leakage Safeguards",
        "Batch Client Return Generation",
        "Custom CA Firm Branding on Reports",
        "Dedicated Account Specialist",
      ],
      cta: "Sign Up as Accountant",
      roleTarget: "register",
    },
  ];

  return (
    <div className="space-y-16 px-4 sm:px-8 py-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="rounded-full bg-coral/10 border border-coral/25 px-3.5 py-1 text-xs font-bold text-coral-dark uppercase tracking-wider">
          Transparent Pricing
        </span>
        <h1 className="text-4xl sm:text-5xl font-black text-navy tracking-tight">
          Simple, Predictable Plans for <span className="bg-gradient-to-r from-coral via-coral-hover to-navy bg-clip-text text-transparent">Every Stage of Growth</span>
        </h1>
        <p className="text-base text-navy/75 leading-relaxed">
          No hidden fees or per-transaction commissions. Upgrade, downgrade, or cancel at any time.
        </p>

        {/* Monthly / Yearly Toggle */}
        <div className="inline-flex items-center gap-3 rounded-2xl glass-card p-1.5 border border-navy/15 mt-4">
          <button
            onClick={() => setYearly(false)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${!yearly ? "bg-coral text-white shadow-md shadow-coral/25" : "text-navy/75 hover:text-navy"}`}
          >
            Monthly Billing
          </button>
          <button
            onClick={() => setYearly(true)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-all flex items-center gap-1.5 ${yearly ? "bg-coral text-white shadow-md shadow-coral/25" : "text-navy/75 hover:text-navy"}`}
          >
            Annual Billing
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${yearly ? "bg-white text-navy" : "bg-navy text-white"}`}>
              Save 20%
            </span>
          </button>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
        {PLANS.map((plan) => (
          <div
            key={plan.name}
            className={`glass-card glass-card-hover rounded-3xl p-6 border flex flex-col justify-between relative transition-all ${
              plan.highlight
                ? "border-coral shadow-xl shadow-coral/15 ring-2 ring-coral/30"
                : "border-navy/10 shadow-sm"
            }`}
          >
            {plan.highlight && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-coral px-3 py-1 text-[10px] font-extrabold text-white uppercase tracking-wider shadow-sm">
                Most Popular
              </span>
            )}

            <div className="space-y-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-coral-hover">{plan.badge}</span>
                <h3 className="text-xl font-bold text-navy mt-1">{plan.name}</h3>
                <p className="text-xs text-navy/65 mt-1.5 leading-snug">{plan.desc}</p>
              </div>

              <div className="pt-2 pb-4 border-b border-navy/10">
                <span className="text-3xl font-black text-navy">
                  {yearly ? plan.yearlyPrice : plan.monthlyPrice}
                </span>
                <span className="text-xs font-medium text-navy/65 ml-1.5">{plan.period}</span>
                {yearly && plan.monthlyPrice !== "₹0" && (
                  <p className="text-[10px] text-coral-hover font-semibold mt-0.5">Billed annually</p>
                )}
              </div>

              <ul className="space-y-2.5 text-xs text-navy/85">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <span className="text-coral font-bold shrink-0">✓</span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-6">
              <button
                onClick={() => go(plan.roleTarget as "register")}
                className={`w-full rounded-xl py-2.5 text-xs font-bold transition-all shadow-sm ${
                  plan.highlight
                    ? "bg-coral hover:bg-coral-hover text-white shadow-coral/30 hover:shadow-md"
                    : "bg-white hover:bg-navy-tint text-navy border border-navy/25"
                }`}
              >
                {plan.cta}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Comparison & Trust Note */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 text-center border border-navy/10 max-w-3xl mx-auto space-y-3">
        <h4 className="text-base font-bold text-navy">Need Custom Volume or Firm Licensing?</h4>
        <p className="text-xs text-navy/75 leading-relaxed">
          For large CA partnerships filing returns for hundreds of sellers, or enterprise businesses requiring bespoke API integrations, contact our technical team for custom deployment.
        </p>
        <button
          onClick={() => go("contact")}
          className="rounded-xl border border-navy/25 bg-white px-4 py-2 text-xs font-bold text-navy hover:bg-navy-tint hover:text-coral shadow-sm transition-all"
        >
          Contact Enterprise Support &rarr;
        </button>
      </div>
    </div>
  );
}
