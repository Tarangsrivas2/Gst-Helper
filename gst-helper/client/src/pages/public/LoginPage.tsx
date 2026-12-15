import { useState } from "react";
import { go } from "../../router";
import { useAuth } from "../../auth";

export function LoginPage() {
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await login(identifier, password, rememberMe);
      if (!res.success) {
        setError(res.error || "Login failed. Please check credentials.");
        setLoading(false);
        return;
      }

      // Role-based trusted redirection strictly from backend/auth response
      if (res.role === "SUPER_ADMIN") {
        go("admin-dashboard");
      } else if (res.role === "ACCOUNTANT") {
        go("accountant-dashboard");
      } else {
        go("dashboard");
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
      setLoading(false);
    }
  };

  const fillDemo = (email: string, pass: string) => {
    setIdentifier(email);
    setPassword(pass);
    setError(null);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        {/* Header Icon */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-coral to-coral-dark text-white font-black text-xl shadow-lg shadow-coral/25">
            GST
          </div>
          <h1 className="text-2xl font-black text-navy tracking-tight">Sign In to GSTHelper</h1>
          <p className="text-xs text-navy/65 font-medium">Access your role-based GST workspace</p>
        </div>

        {/* Login Glass Card */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-navy/10 shadow-xl relative">
          {error && (
            <div className="mb-4 rounded-xl bg-coral/10 border border-coral/40 p-3 text-xs text-navy flex items-start gap-2">
              <span className="font-bold shrink-0 text-coral">!</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-navy mb-1">Email Address or Mobile Number</label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="name@business.com or mobile"
                className="w-full rounded-xl border border-navy/20 bg-white px-3.5 py-2.5 text-xs text-navy placeholder-navy/45 focus:outline-none focus:border-coral focus:ring-2 focus:ring-coral/30"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-navy">Password</label>
                <button
                  type="button"
                  onClick={() => alert("Password reset instructions have been dispatched to your verified email.")}
                  className="text-[11px] font-semibold text-coral-hover hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-navy/20 bg-white px-3.5 py-2.5 pr-10 text-xs text-navy placeholder-navy/45 focus:outline-none focus:border-coral focus:ring-2 focus:ring-coral/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-xs text-navy/55 hover:text-navy"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 text-navy/75 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-navy/30 accent-coral focus:ring-coral/40"
                />
                <span>Remember me</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-coral hover:bg-coral-hover py-3 text-xs font-bold text-white shadow-md shadow-coral/25 hover:shadow-lg disabled:opacity-50 transition-all flex items-center justify-center gap-2"
            >
              {loading ? "Authenticating..." : "Sign In to Workspace →"}
            </button>
          </form>

          {/* Quick Demo Credentials Pill Shortcuts */}
          <div className="mt-6 pt-4 border-t border-navy/10 text-[11px] text-navy/65 space-y-2">
            <p className="font-bold text-navy text-center">Quick Demo Login Shortcuts:</p>
            <div className="grid grid-cols-3 gap-1.5 text-center">
              <button
                type="button"
                onClick={() => fillDemo("business@gsthelper.in", "Password@123")}
                className="rounded-lg bg-navy-tint hover:bg-navy/10 p-1.5 text-navy font-semibold border border-navy/15 text-[10px]"
              >
                Business User
              </button>
              <button
                type="button"
                onClick={() => fillDemo("ca@gsthelper.in", "Password@123")}
                className="rounded-lg bg-coral/10 hover:bg-coral/20 p-1.5 text-coral-dark font-semibold border border-coral/25 text-[10px]"
              >
                Accountant / CA
              </button>
              <button
                type="button"
                onClick={() => fillDemo("admin@gsthelper.in", "AdminSecret@2026")}
                className="rounded-lg bg-coral/15 hover:bg-coral/25 p-1.5 text-coral-dark font-semibold border border-coral/35 text-[10px]"
              >
                Super Admin
              </button>
            </div>
          </div>
        </div>

        {/* Footer Link */}
        <p className="text-center text-xs text-navy/75">
          Don't have an account yet?{" "}
          <button
            onClick={() => go("register")}
            className="font-bold text-coral-hover hover:underline"
          >
            Create an Account Free
          </button>
        </p>
      </div>
    </div>
  );
}
