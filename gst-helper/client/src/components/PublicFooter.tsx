import { go } from "../router";

export function PublicFooter() {
  return (
    <footer className="mt-20 border-t border-navy/10 bg-navy-tint/80 backdrop-blur-xl pt-16 pb-12 px-4 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-navy/15">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-coral to-coral-dark text-white font-black text-lg shadow-md shadow-coral/20">
                GST
              </div>
              <span className="text-xl font-extrabold text-navy tracking-tight">GSTHelper</span>
            </div>
            <p className="text-sm text-navy/75 max-w-sm leading-relaxed">
              India's modern automated GST return preparation and marketplace reconciliation platform. Seamlessly transform seller reports from Amazon, Flipkart, and Meesho into error-free GSTR-1 and GSTR-3B filings.
            </p>
            <div className="pt-2 flex items-center gap-3 text-xs text-navy/65 font-semibold">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-navy border border-navy/15">
                <span className="h-2 w-2 rounded-full bg-coral animate-pulse"></span>
                Compliant with GST Portal v3.2.4 Schema
              </span>
            </div>
          </div>

          {/* Product Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold tracking-wider uppercase text-navy">Product</h4>
            <ul className="space-y-2 text-sm text-navy/75">
              <li><button onClick={() => go("features")} className="hover:text-coral transition-colors">Features</button></li>
              <li><button onClick={() => go("pricing")} className="hover:text-coral transition-colors">Pricing</button></li>
              <li><button onClick={() => go("new")} className="hover:text-coral transition-colors">GST Calculator</button></li>
              <li><button onClick={() => go("upload")} className="hover:text-coral transition-colors">GST Return Generator</button></li>
              <li><button onClick={() => go("errors")} className="hover:text-coral transition-colors">Invoice Validator</button></li>
            </ul>
          </div>

          {/* Resources Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold tracking-wider uppercase text-navy">Resources</h4>
            <ul className="space-y-2 text-sm text-navy/75">
              <li><button onClick={() => go("help")} className="hover:text-coral transition-colors">Help Center & Docs</button></li>
              <li><button onClick={() => go("features")} className="hover:text-coral transition-colors">GST Guides & Rules</button></li>
              <li><button onClick={() => go("solutions")} className="hover:text-coral transition-colors">Marketplace Integrations</button></li>
              <li><button onClick={() => go("about")} className="hover:text-coral transition-colors">Frequently Asked Questions</button></li>
            </ul>
          </div>

          {/* Company & Legal */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold tracking-wider uppercase text-navy">Company & Legal</h4>
            <ul className="space-y-2 text-sm text-navy/75">
              <li><button onClick={() => go("about")} className="hover:text-coral transition-colors">About GSTHelper</button></li>
              <li><button onClick={() => go("contact")} className="hover:text-coral transition-colors">Contact Support</button></li>
              <li><button onClick={() => go("about")} className="hover:text-coral transition-colors">Privacy Policy</button></li>
              <li><button onClick={() => go("about")} className="hover:text-coral transition-colors">Terms of Service</button></li>
              <li><button onClick={() => go("help")} className="hover:text-coral transition-colors">Statutory Disclaimer</button></li>
            </ul>
          </div>
        </div>

        {/* Bottom Sub-bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-navy/65">
          <p>© {new Date().getFullYear()} GSTHelper India. All rights reserved.</p>
          <p className="text-center sm:text-right text-navy/55">
            GSTHelper prepares upload-ready JSON packages for GST compliance. It is not an affiliate of the Goods and Services Tax Network (GSTN).
          </p>
        </div>
      </div>
    </footer>
  );
}
