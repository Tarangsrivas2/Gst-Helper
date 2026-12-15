import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api, errMsg } from "../api";
import { Btn, Card, Empty, SevBadge, StatusBanner } from "../components/ui";
import { go } from "../router";
import { useSession } from "../state";
import type { Severity } from "../types";

export function Errors() {
  const { jobId } = useSession(); const [f, setF] = useState<Severity | "review" | "all">("all");
  const q = useQuery({ queryKey: ["errors", jobId], queryFn: () => api.errors(jobId!), enabled: !!jobId, retry: false });
  if (!jobId) return <Card><Empty>No filing selected.</Empty><Btn onClick={() => go("new")}>Start a filing</Btn></Card>;
  if (q.isLoading) return <Empty>Loading...</Empty>;
  if (q.isError) return <Card><p role="alert" className="text-sm text-coral-dark">{errMsg(q.error)}</p></Card>;
  const all = q.data!.issues, shown = all.filter((i) => f === "all" || (f === "review" ? i.needsReview : i.severity === f));
  const n = (s: Severity): number => all.filter((i) => i.severity === s).length;
  return (
    <>
      <StatusBanner status={q.data!.status as "ok" | "needs_review" | "blocked"} />
      <Card title="Errors, warnings and manual-review items">
        <div className="mb-3 flex flex-wrap gap-2 text-sm">{([["all", `All (${all.length})`], ["error", `Errors (${n("error")})`], ["warning", `Warnings (${n("warning")})`], ["info", `Info (${n("info")})`], ["review", `Needs review (${all.filter((i) => i.needsReview).length})`]] as const).map(([k, l]) =>
          <button key={k} onClick={() => setF(k)} aria-pressed={f === k} className={`rounded border px-2 py-1 ${f === k ? "bg-coral border-coral text-white" : "bg-white border-navy/20 text-navy hover:bg-navy-tint"}`}>{l}</button>)}</div>
        {!shown.length ? <Empty>Nothing to show.</Empty> : <ul className="space-y-2">{shown.map((i, k) => (
          <li key={k} className="rounded border border-navy/15 bg-navy-tint/60 p-2 text-sm"><div className="mb-1 flex flex-wrap items-center gap-2"><SevBadge s={i.severity} />{i.needsReview && <span className="rounded bg-coral/15 border border-coral/35 px-2 py-0.5 text-xs font-semibold text-coral-dark">MANUAL REVIEW</span>}<code className="text-xs text-navy/65">{i.code}</code></div>
            <p>{i.message}</p>{i.ref && <p className="mt-1 text-xs text-navy/60">{i.ref.file}{i.ref.sheet && ` › ${i.ref.sheet}`}{i.ref.row !== undefined && ` › row ${i.ref.row}`}</p>}</li>))}</ul>}
      </Card>
    </>
  );
}
