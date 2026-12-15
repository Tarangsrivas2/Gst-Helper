import { useState } from "react";
import { go } from "../../router";
import { useAuth } from "../../auth";

export function RegisterPage() {
  const { register } = useAuth();
  const [role, setRole] = useState<"BUSINESS_USER" | "ACCOUNTANT">("BUSINESS_USER");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [businessOrFirmName, setBusinessOrFirmName] = useState("");
  const [businessType, setBusinessType] = useState("Private Limited / LLP");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await register({
        fullName,
        email,
        mobile,
        password,
        role,
        businessOrFirmName,
        businessType: role === "BUSINESS_USER" ? businessType : undefined,
      });

      if (!res.success) {
        setError(res.error || "Registration failed.");
        setLoading(false);
        return;
      }

      setSuccess(true);
      setLoading(false);
    } catch {
      setError("An unexpected error occurred during registration.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg space-y-6">
        {/* Header Icon */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-coral to-coral-dark text-white font-black text-xl shadow-lg shadow-coral/25">
            GST
          </div>
          <h1 className="text-2xl font-black text-navy tracking-tight">Create Your GSTHelper Account</h1>
          <p className="text-xs text-navy/65 font-medium">Get started with automated marketplace GST return filings</p>
        </div>

        {/* Register Glass Card */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-navy/10 shadow-xl relative">
          {success ? (
            <div className="text-center py-8 space-y-4">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-coral/15 text-coral text-2xl font-bold">
                ✓
              </div>
              <h3 className="text-xl font-bold text-navy">Registration Successful!</h3>
              <p className="text-xs text-navy/75 max-w-sm mx-auto leading-relaxed">
                Your account has been created successfully. You can now sign in with your email (<b>{email}</b>) to access your dashboard.
              </p>
              <div className="pt-2">
                <button
                  onClick={() => go("login")}
                  className="rounded-xl bg-coral hover:bg-coral-hover px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-coral/25 hover:shadow-lg transition-all"
                >
                  Proceed to Login →
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              {error && (
                <div className="rounded-xl bg-coral/10 border border-coral/40 p-3 text-xs text-navy flex items-start gap-2">
                  <span className="font-bold shrink-0 text-coral">!</span>
                  <span>{error}</span>
                </div>
              )}

              {/* Account Category Toggle */}
              <div>
                <label className="block text-xs font-bold text-navy mb-2">Select Your User Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole("BUSINESS_USER")}
                    className={`rounded-xl p-3 text-left border transition-all ${
                      role === "BUSINESS_USER"
                        ? "border-coral bg-coral/10 ring-2 ring-coral/25 text-navy font-bold"
                        : "border-navy/20 bg-white text-navy/75 font-medium"
                    }`}
                  >
                    <span className="block text-xs font-bold">Business User</span>
                    <span className="block text-[10px] text-navy/65 font-normal">Sellers, D2C & Companies</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole("ACCOUNTANT")}
                    className={`rounded-xl p-3 text-left border transition-all ${
                      role === "ACCOUNTANT"
                        ? "border-coral bg-coral/10 ring-2 ring-coral/25 text-navy font-bold"
                        : "border-navy/20 bg-white text-navy/75 font-medium"
                    }`}
                  >
                    <span className="block text-xs font-bold">Accountant / CA</span>
                    <span className="block text-[10px] text-navy/65 font-normal">Firms, CAs & Tax Pros</span>
                  </button>
                </div>
              </div>

              {/* Full Name & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-navy mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Tarang Srivastava"
                    className="w-full rounded-xl border border-navy/20 bg-white px-3.5 py-2.5 text-xs text-navy placeholder-navy/45 focus:outline-none focus:border-coral focus:ring-2 focus:ring-coral/30"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-navy mb-1">Work Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full rounded-xl border border-navy/20 bg-white px-3.5 py-2.5 text-xs text-navy placeholder-navy/45 focus:outline-none focus:border-coral focus:ring-2 focus:ring-coral/30"
                  />
                </div>
              </div>

              {/* Mobile Number & Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-navy mb-1">Mobile Number</label>
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border border-navy/20 bg-white px-3.5 py-2.5 text-xs text-navy placeholder-navy/45 focus:outline-none focus:border-coral focus:ring-2 focus:ring-coral/30"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-navy mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create secure password"
                    className="w-full rounded-xl border border-navy/20 bg-white px-3.5 py-2.5 text-xs text-navy placeholder-navy/45 focus:outline-none focus:border-coral focus:ring-2 focus:ring-coral/30"
                  />
                </div>
              </div>

              {/* Role-Specific Fields */}
              {role === "BUSINESS_USER" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-navy mb-1">Business Name</label>
                    <input
                      type="text"
                      required
                      value={businessOrFirmName}
                      onChange={(e) => setBusinessOrFirmName(e.target.value)}
                      placeholder="e.g. Acme Retailers LLP"
                      className="w-full rounded-xl border border-navy/20 bg-white px-3.5 py-2.5 text-xs text-navy placeholder-navy/45 focus:outline-none focus:border-coral focus:ring-2 focus:ring-coral/30"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-navy mb-1">Business Type</label>
                    <select
                      value={businessType}
                      onChange={(e) => setBusinessType(e.target.value)}
                      className="w-full rounded-xl border border-navy/20 bg-white px-3.5 py-2.5 text-xs text-navy focus:outline-none focus:border-coral focus:ring-2 focus:ring-coral/30"
                    >
                      <option>Private Limited / LLP</option>
                      <option>Sole Proprietorship</option>
                      <option>Partnership Firm</option>
                      <option>E-commerce Seller</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-navy mb-1">CA Firm / Practice Name</label>
                  <input
                    type="text"
                    required
                    value={businessOrFirmName}
                    onChange={(e) => setBusinessOrFirmName(e.target.value)}
                    placeholder="e.g. S.K. Agrawal & Co. Chartered Accountants"
                    className="w-full rounded-xl border border-navy/20 bg-white px-3.5 py-2.5 text-xs text-navy placeholder-navy/45 focus:outline-none focus:border-coral focus:ring-2 focus:ring-coral/30"
                  />
                </div>
              )}

              <p className="text-[11px] text-navy/65 leading-snug pt-1">
                By registering, you agree to GSTHelper's Terms of Service and Privacy Policy. Super Admin access is restricted and cannot be created publicly.
              </p>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-coral hover:bg-coral-hover py-3 text-xs font-bold text-white shadow-md shadow-coral/25 hover:shadow-lg disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                {loading ? "Creating Account..." : "Complete Registration & Access Workspace →"}
              </button>
            </form>
          )}
        </div>

        {/* Footer Link */}
        <p className="text-center text-xs text-navy/75">
          Already registered?{" "}
          <button
            onClick={() => go("login")}
            className="font-bold text-coral-hover hover:underline"
          >
            Sign in to your account
          </button>
        </p>
      </div>
    </div>
  );
}
