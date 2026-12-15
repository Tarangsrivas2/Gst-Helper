import type { ReactNode } from "react";
import type { Severity } from "../types";

export const Card = ({ title, children, className = "", tour }: { title?: string; children: ReactNode; className?: string; tour?: string }) => (
  <section data-tour={tour} className={`glass-card rounded-3xl p-5 shadow-sm transition-all ${className}`}>
    {title && <h2 className="mb-4 text-base font-semibold text-navy">{title}</h2>}
    {children}
  </section>
);

export const Btn = ({ children, variant = "primary", ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "purple" }) => {
  let vClass = "bg-coral text-white shadow-md shadow-coral/25 hover:bg-coral-hover hover:shadow-lg hover:shadow-coral/35";
  if (variant === "ghost") {
    vClass = "border border-navy/25 bg-white text-navy hover:bg-navy-tint hover:border-navy/45 shadow-sm";
  } else if (variant === "purple") {
    vClass = "bg-gradient-to-r from-coral to-coral-dark text-white shadow-md shadow-coral/25 hover:shadow-coral/35";
  }
  return (
    <button
      {...p}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${vClass} ${p.className ?? ""}`}
    >
      {children}
    </button>
  );
};

const SEV: Record<Severity, string> = {
  error: "bg-coral/15 text-coral-dark border border-coral/40",
  warning: "bg-coral/10 text-coral-hover border border-coral/30",
  info: "bg-navy/10 text-navy border border-navy/20",
};

export const SevBadge = ({ s }: { s: Severity }) => (
  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${SEV[s]}`}>
    {s}
  </span>
);

export const StatusBanner = ({ status }: { status: "ok" | "needs_review" | "blocked" }) => {
  const m = {
    ok: ["bg-navy-tint border-navy/25 text-navy", "Processed with no errors or review items. Still verify before filing."],
    needs_review: ["bg-coral/10 border-coral/40 text-navy", "Files were generated but items need MANUAL REVIEW. See Error Reports before uploading anything to the portal."],
    blocked: ["bg-coral/15 border-coral text-navy", "No GST JSON could be generated. Fix the errors listed in Error Reports and try again."],
  }[status];
  return (
    <div role="status" className={`rounded-2xl border p-4 text-sm backdrop-blur-md ${m[0]}`}>
      <strong className="mr-1">{status === "ok" ? "OK" : status === "needs_review" ? "Needs review" : "Blocked"}:</strong>
      {m[1]}
    </div>
  );
};

export const Th = ({ children, right }: { children: ReactNode; right?: boolean }) => (
  <th className={`border-b border-navy/15 pb-2.5 pt-1 px-3 text-xs font-semibold tracking-wider uppercase text-navy/65 ${right ? "text-right" : "text-left"}`}>
    {children}
  </th>
);

export const Td = ({ children, right, bold }: { children: ReactNode; right?: boolean; bold?: boolean }) => (
  <td className={`border-b border-navy/10 py-3 px-3 text-sm ${right ? "text-right tabular-nums" : ""} ${bold ? "font-semibold text-navy" : "text-navy/85"}`}>
    {children}
  </td>
);

export const Empty = ({ children }: { children: ReactNode }) => (
  <p className="text-sm text-navy/65 py-3">{children}</p>
);

