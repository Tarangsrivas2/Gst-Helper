import { go } from "../router";
import { useAuth } from "../auth";

export function AccountantDashboard() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-navy/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="rounded-full bg-coral/15 border border-coral/30 text-coral-dark text-[10px] font-bold px-3 py-1 uppercase tracking-wider">
            Accountant & CA Practice Portal
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-navy mt-2">
            Welcome, {user?.name || "Chartered Accountant"} 💼
          </h2>
          <p className="text-xs sm:text-sm text-navy/70 mt-1">
            {user?.businessOrFirmName || "Chartered Accountancy Practice"} • Multi-Client Filing Overview
          </p>
        </div>

        <div className="flex gap-2.5">
          <button
            onClick={() => go("upload")}
            className="rounded-xl bg-coral hover:bg-coral-hover px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-coral/25 hover:shadow-lg transition-all"
          >
            + New Client Batch Filing
          </button>
          <button
            onClick={() => go("dashboard")}
            className="rounded-xl border border-navy/25 bg-white px-4 py-2.5 text-xs font-bold text-navy hover:bg-navy-tint transition-all shadow-sm"
          >
            Switch to Standard View
          </button>
        </div>
      </div>

      {/* CA Client Portfolio Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-3xl p-5 border border-navy/10">
          <p className="text-xs font-semibold text-navy/65">Active Clients</p>
          <h3 className="text-2xl font-black text-navy mt-1">18</h3>
          <p className="text-[11px] text-navy/75 font-semibold mt-1">All GSTINs isolated & validated</p>
        </div>
        <div className="glass-card rounded-3xl p-5 border border-navy/10">
          <p className="text-xs font-semibold text-navy/65">Returns Pending (June 2026)</p>
          <h3 className="text-2xl font-black text-coral mt-1">3</h3>
          <p className="text-[11px] text-navy/55 font-medium mt-1">Due by 11th & 20th of the month</p>
        </div>
        <div className="glass-card rounded-3xl p-5 border border-navy/10">
          <p className="text-xs font-semibold text-navy/65">Reconciled Turnover</p>
          <h3 className="text-2xl font-black text-navy mt-1">₹1.84 Cr</h3>
          <p className="text-[11px] text-coral-hover font-semibold mt-1">Across Amazon, Flipkart & Meesho</p>
        </div>
        <div className="glass-card rounded-3xl p-5 border border-navy/10">
          <p className="text-xs font-semibold text-navy/65">ITC Claimed via 2B</p>
          <h3 className="text-2xl font-black text-navy mt-1">₹26.4 L</h3>
          <p className="text-[11px] text-navy/75 font-semibold mt-1">100% matched without zero overwrites</p>
        </div>
      </div>

      {/* Client List Table */}
      <div className="glass-panel rounded-3xl p-6 border border-navy/10">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-navy">Assigned Client Accounts</h3>
          <span className="text-xs text-navy/65">Showing recent 3 client workspaces</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-navy/15 text-navy/60 uppercase font-semibold">
                <th className="pb-3 px-3">Client Trade Name</th>
                <th className="pb-3 px-3">Client GSTIN</th>
                <th className="pb-3 px-3">Platforms</th>
                <th className="pb-3 px-3">Filing Period</th>
                <th className="pb-3 px-3">Status</th>
                <th className="pb-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/10">
              <tr>
                <td className="py-3 px-3 font-bold text-navy">Tarang Enterprises</td>
                <td className="py-3 px-3 font-mono text-navy/75">09ABCDE1234F1ZY</td>
                <td className="py-3 px-3 text-navy/75">Amazon, Flipkart, Meesho</td>
                <td className="py-3 px-3 text-navy/75 font-medium">062026 (June 2026)</td>
                <td className="py-3 px-3"><span className="rounded-full bg-navy/10 border border-navy/20 text-navy px-2 py-0.5 font-bold">Ready</span></td>
                <td className="py-3 px-3 text-right">
                  <button onClick={() => go("results")} className="text-coral-hover font-bold hover:underline">Open Workspace →</button>
                </td>
              </tr>
              <tr>
                <td className="py-3 px-3 font-bold text-navy">Apex Global Traders</td>
                <td className="py-3 px-3 font-mono text-navy/75">27AABCT8821B1Z2</td>
                <td className="py-3 px-3 text-navy/75">Amazon MTR, Flipkart</td>
                <td className="py-3 px-3 text-navy/75 font-medium">062026 (June 2026)</td>
                <td className="py-3 px-3"><span className="rounded-full bg-coral/15 border border-coral/35 text-coral-dark px-2 py-0.5 font-bold">Review Needed</span></td>
                <td className="py-3 px-3 text-right">
                  <button onClick={() => go("errors")} className="text-coral-hover font-bold hover:underline">Check Issues →</button>
                </td>
              </tr>
              <tr>
                <td className="py-3 px-3 font-bold text-navy">Vanguard E-Commerce</td>
                <td className="py-3 px-3 font-mono text-navy/75">33AAECP4400R1Z8</td>
                <td className="py-3 px-3 text-navy/75">Meesho TCS Orders</td>
                <td className="py-3 px-3 text-navy/75 font-medium">062026 (June 2026)</td>
                <td className="py-3 px-3"><span className="rounded-full bg-navy-tint border border-navy/20 text-navy px-2 py-0.5 font-bold">In Progress</span></td>
                <td className="py-3 px-3 text-right">
                  <button onClick={() => go("upload")} className="text-coral-hover font-bold hover:underline">Upload 2B →</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
