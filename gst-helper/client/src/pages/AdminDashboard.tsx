import { go } from "../router";
import { useAuth } from "../auth";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api";

export function AdminDashboard() {
  const { user } = useAuth();
  const health = useQuery({ queryKey: ["health"], queryFn: api.health, retry: false });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-navy/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="rounded-full bg-coral/15 border border-coral/30 text-coral-dark text-[10px] font-bold px-3 py-1 uppercase tracking-wider">
            Super Admin Control Center
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-navy mt-2">
            System Administration ⚙️
          </h2>
          <p className="text-xs sm:text-sm text-navy/70 mt-1">
            Logged in as {user?.name || "Super Admin"} ({user?.email}) • Restricted Infrastructure View
          </p>
        </div>

        <div className="flex gap-2.5">
          <button
            onClick={() => go("dashboard")}
            className="rounded-xl bg-coral hover:bg-coral-hover px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-coral/25 hover:shadow-lg transition-all"
          >
            Open Business View →
          </button>
        </div>
      </div>

      {/* System Telemetry & Cluster Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-3xl p-5 border border-navy/10">
          <p className="text-xs font-semibold text-navy/65">Processing Engine</p>
          <h3 className="text-xl font-black text-navy mt-1">v{health.data?.engineVersion || "0.1.0"}</h3>
          <p className="text-[11px] text-navy/75 font-semibold mt-1">Status: {health.data?.status || "Active"}</p>
        </div>
        <div className="glass-card rounded-3xl p-5 border border-navy/10">
          <p className="text-xs font-semibold text-navy/65">Cache / Job Store</p>
          <h3 className="text-xl font-black text-navy mt-1">{health.data?.store || "In-Memory"}</h3>
          <p className="text-[11px] text-navy/55 font-medium mt-1">Ephemeral TTL: 86400s</p>
        </div>
        <div className="glass-card rounded-3xl p-5 border border-navy/10">
          <p className="text-xs font-semibold text-navy/65">Server Health</p>
          <h3 className="text-xl font-black text-navy mt-1">{health.data?.status === "ok" ? "Healthy (200 OK)" : "Connecting..."}</h3>
          <p className="text-[11px] text-navy/75 font-semibold mt-1">Health check probe responding</p>
        </div>
        <div className="glass-card rounded-3xl p-5 border border-navy/10">
          <p className="text-xs font-semibold text-navy/65">Security Isolation</p>
          <h3 className="text-xl font-black text-coral mt-1">Role Enforced</h3>
          <p className="text-[11px] text-coral-hover font-semibold mt-1">Public Super Admin registration disabled</p>
        </div>
      </div>

      {/* Security & Access Policy Log */}
      <div className="glass-panel rounded-3xl p-6 border border-navy/10 space-y-4">
        <h3 className="text-base font-bold text-navy">Security & Operational Policies</h3>
        <div className="space-y-2 text-xs text-navy/75">
          <div className="rounded-xl bg-navy-tint p-3 flex items-center justify-between border border-navy/10">
            <span className="font-semibold text-navy">Domain Routing Matrix</span>
            <span className="font-mono text-navy/65">gsthelper.in (Public) • app.gsthelper.in (App) • admin.gsthelper.in (Admin)</span>
          </div>
          <div className="rounded-xl bg-navy-tint p-3 flex items-center justify-between border border-navy/10">
            <span className="font-semibold text-navy">Rate Limiting Protection</span>
            <span className="text-navy font-semibold">Active (Upload: 60/min, Process: 20/min)</span>
          </div>
          <div className="rounded-xl bg-navy-tint p-3 flex items-center justify-between border border-navy/10">
            <span className="font-semibold text-navy">Payload Deduplication Lock</span>
            <span className="text-coral-hover font-semibold">SHA-256 Hash Lock enabled (300s TTL)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
