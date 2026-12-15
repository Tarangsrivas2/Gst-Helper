import { useState } from "react";
import { go } from "../router";
import { useAuth } from "../auth";

export function PublicNavbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);

  const getDashboardRoute = () => {
    if (!user) return "login";
    if (user.role === "SUPER_ADMIN") return "admin-dashboard";
    if (user.role === "ACCOUNTANT") return "accountant-dashboard";
    return "dashboard";
  };

  return (
    <header className="sticky top-0 z-50 px-4 py-3 sm:px-8">
      <div className="glass-panel mx-auto max-w-7xl rounded-2xl px-5 py-3 transition-all">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <a
            href="#/home"
            onClick={(e) => { e.preventDefault(); go("home"); }}
            className="flex items-center gap-3 group"
          >
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-coral to-coral-dark shadow-md shadow-coral/25 text-white font-black text-lg">
              GST
              <div className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-navy animate-pulse border-2 border-white"></div>
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-navy group-hover:text-coral transition-colors">
                GSTHelper
              </span>
              <span className="hidden sm:block text-[10px] font-semibold text-navy/60 tracking-wider uppercase -mt-0.5">
                Verify • Reconcile • Track
              </span>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            <a
              href="#/home"
              onClick={(e) => { e.preventDefault(); go("home"); }}
              className="rounded-xl px-3.5 py-2 text-sm font-semibold text-navy hover:text-coral hover:bg-navy-tint transition-all"
            >
              Home
            </a>
            <a
              href="#/features"
              onClick={(e) => { e.preventDefault(); go("features"); }}
              className="rounded-xl px-3.5 py-2 text-sm font-semibold text-navy hover:text-coral hover:bg-navy-tint transition-all"
            >
              Features
            </a>

            {/* Solutions Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setSolutionsOpen(!solutionsOpen)}
                onBlur={() => setTimeout(() => setSolutionsOpen(false), 200)}
                className="flex items-center gap-1 rounded-xl px-3.5 py-2 text-sm font-semibold text-navy hover:text-coral hover:bg-navy-tint transition-all"
              >
                Solutions
                <svg className={`h-4 w-4 transition-transform ${solutionsOpen ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {solutionsOpen && (
                <div className="glass-card absolute left-0 mt-2 w-72 rounded-2xl p-2.5 shadow-2xl z-50 border border-navy/15">
                  <a
                    href="#/solutions"
                    onClick={(e) => { e.preventDefault(); go("solutions"); setSolutionsOpen(false); }}
                    className="flex flex-col rounded-xl p-2.5 hover:bg-coral/10 transition-colors"
                  >
                    <span className="text-xs font-bold text-navy">For Business Owners</span>
                    <span className="text-[11px] text-navy/65">Invoices, sales, purchases & return filing</span>
                  </a>
                  <a
                    href="#/solutions"
                    onClick={(e) => { e.preventDefault(); go("solutions"); setSolutionsOpen(false); }}
                    className="flex flex-col rounded-xl p-2.5 hover:bg-coral/10 transition-colors"
                  >
                    <span className="text-xs font-bold text-navy">For Accountants & CA Firms</span>
                    <span className="text-[11px] text-navy/65">Multi-client batches, compliance tracking</span>
                  </a>
                  <a
                    href="#/solutions"
                    onClick={(e) => { e.preventDefault(); go("solutions"); setSolutionsOpen(false); }}
                    className="flex flex-col rounded-xl p-2.5 hover:bg-coral/10 transition-colors"
                  >
                    <span className="text-xs font-bold text-navy">For Freelancers & Small Businesses</span>
                    <span className="text-[11px] text-navy/65">Simple GST calculation & instant filings</span>
                  </a>
                </div>
              )}
            </div>

            <a
              href="#/pricing"
              onClick={(e) => { e.preventDefault(); go("pricing"); }}
              className="rounded-xl px-3.5 py-2 text-sm font-semibold text-navy hover:text-coral hover:bg-navy-tint transition-all"
            >
              Pricing
            </a>
            <a
              href="#/about"
              onClick={(e) => { e.preventDefault(); go("about"); }}
              className="rounded-xl px-3.5 py-2 text-sm font-semibold text-navy hover:text-coral hover:bg-navy-tint transition-all"
            >
              About Us
            </a>
            <a
              href="#/contact"
              onClick={(e) => { e.preventDefault(); go("contact"); }}
              className="rounded-xl px-3.5 py-2 text-sm font-semibold text-navy hover:text-coral hover:bg-navy-tint transition-all"
            >
              Contact Us
            </a>
          </nav>

          {/* Action CTAs */}
          <div className="hidden sm:flex items-center gap-3">
            {isAuthenticated && user ? (
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => go(getDashboardRoute())}
                  className="rounded-xl bg-coral hover:bg-coral-hover px-4 py-2 text-xs font-bold text-white shadow-md shadow-coral/25 hover:shadow-lg transition-all"
                >
                  Dashboard ({user.role === "SUPER_ADMIN" ? "Admin" : user.role === "ACCOUNTANT" ? "CA Portal" : "Business"}) &rarr;
                </button>
                <button
                  onClick={logout}
                  className="rounded-xl border border-navy/25 bg-white px-3 py-2 text-xs font-semibold text-navy hover:bg-navy-tint hover:text-coral transition-all"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={() => go("login")}
                  className="rounded-xl border border-navy/25 bg-white px-4 py-2 text-xs font-bold text-navy shadow-sm hover:bg-navy-tint hover:text-coral transition-all"
                >
                  Log In
                </button>
                <button
                  onClick={() => go("register")}
                  className="rounded-xl bg-coral hover:bg-coral-hover px-4 py-2 text-xs font-bold text-white shadow-md shadow-coral/25 hover:shadow-lg hover:shadow-coral/35 transition-all"
                >
                  Get Started Free
                </button>
              </>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden rounded-xl bg-white p-2 text-navy hover:bg-navy-tint border border-navy/20 shadow-sm"
            aria-label="Toggle Navigation Menu"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-4 pt-3 border-t border-navy/15 flex flex-col gap-2">
            <button onClick={() => { go("home"); setMobileMenuOpen(false); }} className="text-left py-1.5 px-3 rounded-lg text-sm font-semibold text-navy hover:bg-navy-tint">Home</button>
            <button onClick={() => { go("features"); setMobileMenuOpen(false); }} className="text-left py-1.5 px-3 rounded-lg text-sm font-semibold text-navy hover:bg-navy-tint">Features</button>
            <button onClick={() => { go("solutions"); setMobileMenuOpen(false); }} className="text-left py-1.5 px-3 rounded-lg text-sm font-semibold text-navy hover:bg-navy-tint">Solutions</button>
            <button onClick={() => { go("pricing"); setMobileMenuOpen(false); }} className="text-left py-1.5 px-3 rounded-lg text-sm font-semibold text-navy hover:bg-navy-tint">Pricing</button>
            <button onClick={() => { go("about"); setMobileMenuOpen(false); }} className="text-left py-1.5 px-3 rounded-lg text-sm font-semibold text-navy hover:bg-navy-tint">About Us</button>
            <button onClick={() => { go("contact"); setMobileMenuOpen(false); }} className="text-left py-1.5 px-3 rounded-lg text-sm font-semibold text-navy hover:bg-navy-tint">Contact Us</button>
            <div className="pt-2 flex flex-col gap-2 border-t border-navy/15">
              {isAuthenticated ? (
                <>
                  <button onClick={() => { go(getDashboardRoute()); setMobileMenuOpen(false); }} className="w-full rounded-xl bg-coral hover:bg-coral-hover py-2.5 text-xs font-bold text-white text-center">Open Dashboard</button>
                  <button onClick={() => { logout(); setMobileMenuOpen(false); }} className="w-full rounded-xl border border-navy/25 bg-white py-2.5 text-xs font-semibold text-navy text-center">Sign Out</button>
                </>
              ) : (
                <>
                  <button onClick={() => { go("login"); setMobileMenuOpen(false); }} className="w-full rounded-xl bg-white py-2.5 text-xs font-bold text-navy text-center border border-navy/25">Log In</button>
                  <button onClick={() => { go("register"); setMobileMenuOpen(false); }} className="w-full rounded-xl bg-coral hover:bg-coral-hover py-2.5 text-xs font-bold text-white text-center">Get Started Free</button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
