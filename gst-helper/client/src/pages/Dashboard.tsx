import { useQueries, useQuery } from "@tanstack/react-query";
import { api } from "../api";
import { Btn, Empty } from "../components/ui";
import { go } from "../router";
import { periodLabel } from "../format";
import { recentJobs, useSession } from "../state";

export function Dashboard({ onTour }: { onTour: () => void }) {
  const health = useQuery({ queryKey: ["health"], queryFn: api.health, retry: false });
  const { resetSession, setJobId, setPeriod } = useSession();
  const recent = recentJobs();
  const jobs = useQueries({
    queries: recent.map((j) => ({
      queryKey: ["job", j.jobId],
      queryFn: () => api.job(j.jobId),
      retry: false,
    })),
  });

  return (
    <div className="space-y-5">
      {/* Welcome Banner Card */}
      <div className="glass-panel relative overflow-hidden rounded-3xl p-6 md:p-8 flex items-center justify-between shadow-sm">
        <div className="relative z-10 max-w-xl">
          <h2 className="text-2xl md:text-3xl font-extrabold text-navy tracking-tight">
            Welcome back, Tarang! 👋
          </h2>
          <p className="mt-1 text-sm md:text-base text-navy/70 font-medium">
            Here's your GST overview for this month.
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <Btn onClick={() => { resetSession(); go("upload"); }}>
              Upload Data
            </Btn>
            <Btn variant="ghost" onClick={onTour}>
              Guided Tour
            </Btn>
          </div>
        </div>

        {/* 3D Decorative GST Document Icon Graphic */}
        <div className="hidden lg:flex items-center justify-center relative w-48 h-32">
          <div className="absolute inset-0 bg-gradient-to-r from-coral/15 via-navy/5 to-coral/15 rounded-full blur-2xl"></div>
          <div className="relative flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-white via-navy-tint to-white p-4 shadow-xl border border-navy/15 transform rotate-6 hover:rotate-0 transition-transform duration-300">
            <div className="flex items-center gap-1.5 text-xs font-black tracking-widest text-coral uppercase">
              GST
            </div>
            <div className="my-1.5 space-y-1 w-12">
              <div className="h-1 bg-navy/20 rounded"></div>
              <div className="h-1 bg-coral/50 rounded w-4/5"></div>
              <div className="h-1 bg-navy/20 rounded w-2/3"></div>
            </div>
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-coral text-white text-[10px] shadow-sm">
              ✓
            </div>
          </div>
        </div>
      </div>

      {/* 4 Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Purchases */}
        <div className="glass-card glass-card-hover rounded-3xl p-5 relative overflow-hidden">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-coral text-white shadow-md shadow-coral/25">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-medium text-navy/65">Total Purchases</p>
              <h3 className="text-xl font-extrabold text-navy">₹2,48,750</h3>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs mt-3 pt-2 border-t border-navy/10">
            <span className="font-semibold text-navy flex items-center gap-0.5">
              ↑ 12% <span className="text-navy/55 font-normal">vs last month</span>
            </span>
            {/* Sparkline Graphic */}
            <svg className="h-5 w-16 text-coral" fill="none" viewBox="0 0 60 20" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2 14 L15 12 L30 16 L45 8 L58 5" />
            </svg>
          </div>
        </div>

        {/* Card 2: Total Sales */}
        <div className="glass-card glass-card-hover rounded-3xl p-5 relative overflow-hidden">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-navy text-white shadow-md shadow-navy/20">
              <span className="font-extrabold text-base">₹</span>
            </div>
            <div>
              <p className="text-xs font-medium text-navy/65">Total Sales</p>
              <h3 className="text-xl font-extrabold text-navy">₹3,12,400</h3>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs mt-3 pt-2 border-t border-navy/10">
            <span className="font-semibold text-navy flex items-center gap-0.5">
              ↑ 8% <span className="text-navy/55 font-normal">vs last month</span>
            </span>
            <svg className="h-5 w-16 text-navy" fill="none" viewBox="0 0 60 20" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2 16 L15 13 L30 14 L45 7 L58 4" />
            </svg>
          </div>
        </div>

        {/* Card 3: Matched Records */}
        <div className="glass-card glass-card-hover rounded-3xl p-5 relative overflow-hidden">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-navy-tint border border-navy/20 text-navy shadow-md shadow-navy/10">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-medium text-navy/65">Matched Records</p>
              <h3 className="text-xl font-extrabold text-navy">96.5%</h3>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs mt-3 pt-2 border-t border-navy/10">
            <span className="font-semibold text-navy flex items-center gap-0.5">
              ↑ 0.5% <span className="text-navy/55 font-normal">vs last month</span>
            </span>
            <svg className="h-5 w-16 text-navy/70" fill="none" viewBox="0 0 60 20" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2 15 L20 12 L35 14 L48 9 L58 6" />
            </svg>
          </div>
        </div>

        {/* Card 4: Issues Found */}
        <div className="glass-card glass-card-hover rounded-3xl p-5 relative overflow-hidden">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-coral-dark to-coral text-white shadow-md shadow-coral/25">
              <span className="font-extrabold text-lg">!</span>
            </div>
            <div>
              <p className="text-xs font-medium text-navy/65">Issues Found</p>
              <h3 className="text-xl font-extrabold text-navy">
                {jobs[0]?.data?.counts?.errors ?? 12}
              </h3>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs mt-3 pt-2 border-t border-navy/10">
            <span className="font-semibold text-coral-hover flex items-center gap-0.5">
              ↓ 3% <span className="text-navy/55 font-normal">vs last month</span>
            </span>
            <svg className="h-5 w-16 text-coral" fill="none" viewBox="0 0 60 20" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2 5 L16 11 L32 8 L46 14 L58 16" />
            </svg>
          </div>
        </div>
      </div>

      {/* Middle Row: GST Overview Chart & Reconciliation Status Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* GST Overview Chart (2 cols) */}
        <div className="glass-panel rounded-3xl p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="text-coral">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </span>
              <h3 className="font-bold text-navy text-base">GST Overview</h3>
            </div>
            <select aria-label="Select Overview Timeline" className="rounded-xl border border-navy/20 bg-white px-3 py-1.5 text-xs font-semibold text-navy shadow-sm focus:outline-none focus:border-coral">
              <option>This Month</option>
              <option>Last Quarter</option>
              <option>FY 2026-27</option>
            </select>
          </div>

          {/* SVG Smooth Curve Area Chart */}
          <div className="relative pt-6 pb-2">
            {/* Tooltip Tag */}
            <div className="absolute top-0 left-[42%] -translate-x-1/2 rounded-xl bg-navy backdrop-blur-md px-2.5 py-1 text-[11px] font-bold text-white shadow-lg">
              ₹2.4L <span className="font-normal text-white/75">Purchases</span>
            </div>

            <svg className="w-full h-44 overflow-visible" viewBox="0 0 500 150">
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FF3D8B" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#FF3D8B" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1="0" y1="30" x2="500" y2="30" stroke="rgba(15, 27, 61, 0.1)" strokeDasharray="4 4" />
              <line x1="0" y1="75" x2="500" y2="75" stroke="rgba(15, 27, 61, 0.1)" strokeDasharray="4 4" />
              <line x1="0" y1="120" x2="500" y2="120" stroke="rgba(15, 27, 61, 0.1)" strokeDasharray="4 4" />

              {/* Area */}
              <path
                d="M 10 120 Q 80 110, 150 100 T 215 45 T 320 85 T 410 75 T 490 35 L 490 145 L 10 145 Z"
                fill="url(#chartGradient)"
              />
              {/* Line */}
              <path
                d="M 10 120 Q 80 110, 150 100 T 215 45 T 320 85 T 410 75 T 490 35"
                fill="none"
                stroke="#FF3D8B"
                strokeWidth="3.5"
                strokeLinecap="round"
              />

              {/* Data points */}
              <circle cx="10" cy="120" r="4" fill="#FF3D8B" className="stroke-white stroke-2" />
              <circle cx="150" cy="100" r="4" fill="#FF3D8B" className="stroke-white stroke-2" />
              <circle cx="215" cy="45" r="5" fill="#0F1B3D" className="stroke-white stroke-2" />
              <circle cx="320" cy="85" r="4" fill="#FF3D8B" className="stroke-white stroke-2" />
              <circle cx="490" cy="35" r="4" fill="#FF3D8B" className="stroke-white stroke-2" />
            </svg>

            <div className="flex justify-between text-[11px] font-semibold text-navy/55 mt-2 px-2">
              <span>Jun</span>
              <span>Jul</span>
              <span>Aug</span>
              <span>Sep</span>
              <span>Oct</span>
              <span>Nov</span>
            </div>
          </div>
        </div>

        {/* Reconciliation Status Donut (1 col) */}
        <div className="glass-panel rounded-3xl p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-coral">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </span>
              <h3 className="font-bold text-navy text-base">Reconciliation Status</h3>
            </div>
            <button onClick={() => go("results")} className="text-xs font-semibold text-coral-hover hover:text-coral-dark">
              View Details &rarr;
            </button>
          </div>

          <div className="flex items-center gap-6 my-auto py-2">
            {/* Donut progress ring */}
            <div className="relative flex items-center justify-center shrink-0">
              <svg className="h-28 w-28 -rotate-90 transform" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="38" stroke="rgba(15, 27, 61, 0.1)" strokeWidth="12" fill="transparent" />
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  stroke="url(#ringGrad)"
                  strokeWidth="12"
                  strokeDasharray="238.76"
                  strokeDashoffset="8.35"
                  strokeLinecap="round"
                  fill="transparent"
                />
                <defs>
                  <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#0F1B3D" />
                    <stop offset="50%" stopColor="#FF3D8B" />
                    <stop offset="100%" stopColor="#E02B75" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute text-center">
                <span className="text-base font-extrabold text-navy">96.5%</span>
                <span className="block text-[10px] text-navy/60 font-medium -mt-0.5">Matched</span>
              </div>
            </div>

            {/* Breakdown legend */}
            <div className="space-y-2 flex-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-navy/75">
                  <span className="h-2 w-2 rounded-full bg-navy"></span> Matched
                </span>
                <span className="font-bold text-navy">1,248</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-navy/75">
                  <span className="h-2 w-2 rounded-full bg-coral"></span> Mismatch
                </span>
                <span className="font-bold text-navy">32</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-navy/75">
                  <span className="h-2 w-2 rounded-full bg-navy/35"></span> Not Found
                </span>
                <span className="font-bold text-navy">20</span>
              </div>
            </div>
          </div>

          {/* Sync badge footer */}
          <div className="flex items-center justify-between rounded-2xl bg-navy-tint border border-navy/15 p-2.5 text-xs text-navy mt-2">
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-coral text-white text-[10px]">✓</span>
              <div>
                <p className="font-bold leading-none">Your data is in sync!</p>
                <p className="text-[10px] text-navy/70 mt-0.5">Only 3.5% records need attention.</p>
              </div>
            </div>
            <span className="text-coral text-sm">&rarr;</span>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Activity */}
        <div className="glass-panel rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="text-coral">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </span>
              <h3 className="font-bold text-navy text-base">Recent Activity</h3>
            </div>
            <button onClick={() => go("processing")} className="text-xs font-semibold text-coral-hover hover:text-coral-dark">
              View All &rarr;
            </button>
          </div>

          <div className="space-y-3.5">
            {recent.length > 0 ? (
              recent.slice(0, 3).map((j, i) => {
                const q = jobs[i];
                const job = q?.data;
                return (
                  <div key={j.jobId} className="flex items-center justify-between rounded-2xl bg-navy-tint/80 border border-navy/10 p-3 text-xs">
                    <div className="flex items-center gap-3">
                      <div className="h-2.5 w-2.5 rounded-full bg-coral"></div>
                      <div>
                        <p className="font-bold text-navy">Filing for {periodLabel(j.period)}</p>
                        <p className="text-[11px] text-navy/55">{job ? `Status: ${job.status}` : "Recently processed"}</p>
                      </div>
                    </div>
                    {job?.status === "completed" ? (
                      <button
                        onClick={() => { setPeriod(j.period); setJobId(j.jobId); go("results"); }}
                        className="rounded-lg bg-navy text-white font-bold px-2.5 py-1 text-[11px]"
                      >
                        View
                      </button>
                    ) : (
                      <span className="rounded-lg bg-coral/15 text-coral-dark border border-coral/30 font-bold px-2 py-0.5 text-[11px]">Active</span>
                    )}
                  </div>
                );
              })
            ) : (
              <>
                <div className="flex items-center justify-between rounded-2xl bg-navy-tint/80 border border-navy/10 p-3 text-xs">
                  <div className="flex items-center gap-3">
                    <div className="h-2.5 w-2.5 rounded-full bg-navy"></div>
                    <div>
                      <p className="font-bold text-navy">Reconciliation completed</p>
                      <p className="text-[11px] text-navy/55">GSTR-2B (June 2026) • 2 min ago</p>
                    </div>
                  </div>
                  <span className="rounded-xl bg-navy/10 text-navy border border-navy/20 font-bold px-2.5 py-1 text-[11px]">Success</span>
                </div>

                <div className="flex items-center justify-between rounded-2xl bg-navy-tint/80 border border-navy/10 p-3 text-xs">
                  <div className="flex items-center gap-3">
                    <div className="h-2.5 w-2.5 rounded-full bg-navy/50"></div>
                    <div>
                      <p className="font-bold text-navy">New marketplace reports uploaded</p>
                      <p className="text-[11px] text-navy/55">Amazon_MTR_June.xlsx • 15 min ago</p>
                    </div>
                  </div>
                  <span className="rounded-xl bg-white text-navy border border-navy/20 font-bold px-2.5 py-1 text-[11px]">Info</span>
                </div>

                <div className="flex items-center justify-between rounded-2xl bg-navy-tint/80 border border-navy/10 p-3 text-xs">
                  <div className="flex items-center gap-3">
                    <div className="h-2.5 w-2.5 rounded-full bg-coral"></div>
                    <div>
                      <p className="font-bold text-navy">Review items detected</p>
                      <p className="text-[11px] text-navy/55">2 invoices have GST mismatch</p>
                    </div>
                  </div>
                  <span className="rounded-xl bg-coral/15 text-coral-dark border border-coral/35 font-bold px-2.5 py-1 text-[11px]">Alert</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Quick Actions (4 cards) */}
        <div className="glass-panel rounded-3xl p-6 flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-coral">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </span>
            <h3 className="font-bold text-navy text-base">Quick Actions</h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-auto">
            {/* 1. Upload Data */}
            <button
              onClick={() => go("upload")}
              className="group flex flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-white to-navy-tint p-4 border border-navy/15 shadow-sm hover:shadow-md hover:border-coral/40 transition-all text-center"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-coral text-white shadow-md shadow-coral/25 group-hover:scale-105 transition-transform">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <span className="mt-2.5 text-xs font-bold text-navy">Upload Data &rarr;</span>
            </button>

            {/* 2. GST Calculator */}
            <button
              onClick={() => go("new")}
              className="group flex flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-white to-navy-tint p-4 border border-navy/15 shadow-sm hover:shadow-md hover:border-coral/40 transition-all text-center"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-navy text-white shadow-md shadow-navy/20 group-hover:scale-105 transition-transform">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="mt-2.5 text-xs font-bold text-navy">GST Calc &rarr;</span>
            </button>

            {/* 3. Validate Invoice */}
            <button
              onClick={() => go("errors")}
              className="group flex flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-white to-navy-tint p-4 border border-navy/15 shadow-sm hover:shadow-md hover:border-coral/40 transition-all text-center"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-coral-dark to-coral text-white shadow-md shadow-coral/25 group-hover:scale-105 transition-transform">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <span className="mt-2.5 text-xs font-bold text-navy">Validate &rarr;</span>
            </button>

            {/* 4. Generate Reports */}
            <button
              onClick={() => go("downloads")}
              className="group flex flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-white to-navy-tint p-4 border border-navy/15 shadow-sm hover:shadow-md hover:border-coral/40 transition-all text-center"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-navy-light text-white shadow-md shadow-navy/20 group-hover:scale-105 transition-transform">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <span className="mt-2.5 text-xs font-bold text-navy">Reports &rarr;</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

