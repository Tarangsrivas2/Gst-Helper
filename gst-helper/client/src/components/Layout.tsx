import { useState, type ReactNode } from "react";
import { go, type Page } from "../router";
import { periodLabel } from "../format";
import { useSession } from "../state";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api";
import { useAuth } from "../auth";

interface NavItem {
  id: Page;
  label: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
  { id: "upload", label: "Upload Data", icon: "M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" },
  { id: "results", label: "Reconciliation", icon: "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" },
  { id: "downloads", label: "Reports", icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" },
  { id: "new", label: "GST Calculator", icon: "M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" },
  { id: "errors", label: "Invoice Validator", icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" },
  { id: "processing", label: "History", icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" },
  { id: "help", label: "Settings", icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" },
];

export function Layout({ page, children }: { page: Page; children: ReactNode }) {
  const { period } = useSession();
  const { user, logout } = useAuth();
  const [search, setSearch] = useState("");
  const health = useQuery({ queryKey: ["health"], queryFn: api.health, retry: false });

  const displayName = user?.name || "Tarang Srivastava";
  const displayEmail = user?.email || "tarang@example.com";
  const displayInitials = displayName.charAt(0).toUpperCase();

  return (
    <div className="flex min-h-screen w-full flex-col md:flex-row p-3 md:p-6 gap-5">
      {/* Sidebar */}
      <aside aria-label="Main Navigation" className="glass-panel w-full md:w-64 shrink-0 rounded-3xl p-5 flex flex-col justify-between">
        <div>
          {/* Logo Brand */}
          <div className="flex items-center gap-3.5 px-2 py-2 mb-6">
            <a href="#/home" onClick={(e) => { e.preventDefault(); go("home"); }} className="flex items-center gap-3">
              <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-coral to-coral-dark shadow-lg shadow-coral/30 text-white font-black text-xl tracking-tight">
                GST
                <div className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-navy animate-pulse border-2 border-white"></div>
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-navy leading-none">GST Helper</h1>
                <p className="text-[11px] font-medium text-navy/60 mt-1">Verify • Reconcile • Track</p>
              </div>
            </a>
          </div>

          {/* Active Period Badge if available */}
          {period && (
            <div className="mb-4 rounded-xl border border-coral/30 bg-coral/10 px-3 py-2 text-xs font-semibold text-navy flex items-center justify-between">
              <span>Filing Period:</span>
              <span className="font-bold">{periodLabel(period)}</span>
            </div>
          )}

          {/* Nav Links */}
          <ul className="space-y-1.5">
            {NAV_ITEMS.map(({ id, label, icon }) => {
              const active = page === id;
              return (
                <li key={id}>
                  <a
                    href={`#/${id}`}
                    onClick={(e) => { e.preventDefault(); go(id); }}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3.5 rounded-2xl px-4 py-2.5 text-sm font-medium transition-all ${
                      active
                        ? "bg-coral text-white shadow-md shadow-coral/25 font-semibold"
                        : "text-navy hover:bg-navy-tint hover:text-navy"
                    }`}
                  >
                    <svg className={`h-5 w-5 shrink-0 ${active ? "text-white" : "text-navy/70"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={active ? 2.2 : 1.8} d={icon} />
                    </svg>
                    <span>{label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Sidebar Footer: Pro Plan Card + User Profile */}
        <div className="mt-8 space-y-4">
          <div className="relative overflow-hidden rounded-2xl bg-navy-tint p-4 border border-navy/15 backdrop-blur-md">
            <div className="flex items-center gap-1.5 text-xs font-bold text-coral-hover">
              <span>👑</span> Pro Plan
            </div>
            <p className="text-[11px] text-navy/70 mt-1 mb-2.5 leading-snug">
              Unlock advanced features & export reports
            </p>
            <button
              onClick={() => go("pricing")}
              className="w-full rounded-xl bg-coral hover:bg-coral-hover py-2 text-xs font-semibold text-white shadow-sm shadow-coral/30 transition-colors"
            >
              Upgrade &rarr;
            </button>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-navy/15 px-1">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-white font-bold text-sm shadow-sm">
                {displayInitials}
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-navy leading-tight">{displayName}</p>
                <p className="text-[10px] text-navy/60 truncate max-w-[110px]">{displayEmail}</p>
              </div>
            </div>
            <button
              onClick={logout}
              title="Sign Out to Website"
              className="text-navy/60 hover:text-coral text-xs font-bold p-1"
            >
              ⎋
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col gap-5 min-w-0">
        {/* Top Header Bar */}
        <header className="glass-panel rounded-3xl px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-navy/55">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              type="text"
              placeholder="Search invoices, GSTIN, or PAN..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl border border-navy/20 bg-white py-2 pl-9 pr-12 text-sm text-navy placeholder-navy/45 focus:outline-none focus:border-coral focus:ring-2 focus:ring-coral/30"
            />
            <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-[11px] font-semibold text-navy/55">
              ⌘ K
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => go("home")}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-2xl border border-navy/25 bg-white px-3 py-2 text-xs font-bold text-navy hover:bg-navy-tint transition-all shadow-sm"
            >
              Public Site ↗
            </button>

            <button aria-label="Notifications" className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-white border border-navy/20 text-navy hover:text-coral transition-all shadow-sm">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-coral"></span>
            </button>

            <div className="flex items-center gap-2 rounded-2xl bg-navy-tint border border-navy/20 px-3.5 py-2 text-xs font-semibold text-navy shadow-sm">
              <span className="h-2 w-2 rounded-full bg-coral animate-pulse"></span>
              <span>{health.data ? "Server Online" : health.isLoading ? "Connecting..." : "Offline"}</span>
            </div>
          </div>
        </header>

        {/* Page Content Body */}
        <div className="flex-1 space-y-5">
          {children}
        </div>

        {/* Footer Disclaimer */}
        <footer className="text-center py-2 text-xs text-navy/55">
          GST Helper only prepares JSON files for you to upload yourself on the GST portal. It does not file any return, and it is not tax advice.
        </footer>
      </main>
    </div>
  );
}


