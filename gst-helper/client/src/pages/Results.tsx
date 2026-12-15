import { useQuery } from "@tanstack/react-query";
import { api, errMsg } from "../api";
import { Btn, Card, Empty, StatusBanner, Td, Th } from "../components/ui";
import { inr, STATES } from "../format";
import { go } from "../router";
import { useSession } from "../state";

const stateName = (c: string): string => `${c} - ${STATES[c] ?? "?"}`;
export function Results() {
  const { jobId } = useSession();
  const q = useQuery({ queryKey: ["results", jobId], queryFn: () => api.results(jobId!), enabled: !!jobId, retry: false });
  if (!jobId) return <Card><Empty>No filing selected.</Empty><Btn onClick={() => go("new")}>Start a filing</Btn></Card>;
  if (q.isLoading) return <Empty>Loading results...</Empty>;
  if (q.isError) return <Card><p role="alert" className="text-sm text-coral-dark">{errMsg(q.error)}</p></Card>;
  const r = q.data!;
  return (
    <>
      <StatusBanner status={r.status} />
      <Card title={`Summary - GSTIN ${r.sellerGstin ?? "unknown"}, period ${r.period}`}>
        {r.gstr1Totals ? (<dl className="grid grid-cols-2 gap-3 text-sm md:grid-cols-5">
          {([["Taxable value", r.gstr1Totals.taxable], ["IGST", r.gstr1Totals.igst], ["CGST", r.gstr1Totals.cgst], ["SGST", r.gstr1Totals.sgst], ["Total tax", r.gstr1Totals.totalTax]] as const).map(([l, v]) => <div key={l}><dt className="text-navy/65">{l}</dt><dd className="text-lg font-semibold tabular-nums text-navy">₹ {inr(v)}</dd></div>)}
        </dl>) : <Empty>No totals - nothing was generated.</Empty>}
        {r.b2clCount > 0 && <p className="mt-2 text-sm">{r.b2clCount} B2CL invoice(s) included (Table 5).</p>}
      </Card>
      <Card title="By marketplace (indicative)"><table className="w-full"><thead><tr><Th>Platform</Th><Th right>Taxable</Th><Th right>IGST</Th><Th right>CGST</Th><Th right>SGST</Th></tr></thead><tbody>
        {r.platforms.map((p) => <tr key={p.platform}><Td>{p.platform}</Td><Td right>{inr(p.taxable)}</Td><Td right>{inr(p.igst)}</Td><Td right>{inr(p.cgst)}</Td><Td right>{inr(p.sgst)}</Td></tr>)}</tbody></table>
        <p className="mt-2 text-xs text-navy/65">Per-platform tax is recomputed per state/rate group; the consolidated GSTR-1 table below is authoritative.</p></Card>
      <Card title="GSTR-1 Table 7 - B2CS (state-wise, net of returns)">
        {!r.b2cs.length ? <Empty>No B2CS rows.</Empty> : <div className="overflow-x-auto"><table className="w-full"><thead><tr><Th>Place of supply</Th><Th>Type</Th><Th right>Rate %</Th><Th right>Taxable</Th><Th right>IGST</Th><Th right>CGST</Th><Th right>SGST</Th><Th right>Cess</Th></tr></thead><tbody>
          {r.b2cs.map((x) => <tr key={`${x.pos}-${x.rate}`}><Td>{stateName(x.pos)}</Td><Td>{x.sply_ty}</Td><Td right>{x.rate}</Td><Td right>{inr(x.txval)}</Td><Td right>{inr(x.iamt)}</Td><Td right>{inr(x.camt)}</Td><Td right>{inr(x.samt)}</Td><Td right>{inr(x.csamt)}</Td></tr>)}</tbody></table></div>}
      </Card>
      {r.gstr3b && (<>
        <Card title="GSTR-3B Table 3.1(a) - outward taxable supplies"><dl className="grid grid-cols-2 gap-3 text-sm md:grid-cols-5">{(["txval", "iamt", "camt", "samt", "csamt"] as const).map((k) => <div key={k}><dt className="text-navy/65">{k}</dt><dd className="font-semibold tabular-nums text-navy">{inr(r.gstr3b!.t31a[k] ?? 0)}</dd></div>)}</dl></Card>
        <Card title="GSTR-3B Table 3.2 - inter-state to unregistered">{!r.gstr3b.table32.length ? <Empty>None.</Empty> : <table className="w-full"><thead><tr><Th>State</Th><Th right>Taxable</Th><Th right>IGST</Th></tr></thead><tbody>{r.gstr3b.table32.map((x) => <tr key={x.pos}><Td>{stateName(x.pos)}</Td><Td right>{inr(x.txval)}</Td><Td right>{inr(x.iamt)}</Td></tr>)}</tbody></table>}</Card>
        <Card title="GSTR-3B Table 4 - ITC (from GSTR-2B)">
          {!r.gstr3b.itcProvided ? <p className="text-sm text-coral-hover">No usable GSTR-2B was supplied. Table 4 is omitted from the JSON so the portal's auto-drafted ITC is not overwritten with zeros.</p> : (
            <p className="text-sm">Net eligible ITC - IGST ₹ {inr(r.gstr3b.table4?.itc_net?.iamt ?? 0)}, CGST ₹ {inr(r.gstr3b.table4?.itc_net?.camt ?? 0)}, SGST ₹ {inr(r.gstr3b.table4?.itc_net?.samt ?? 0)}, Cess ₹ {inr(r.gstr3b.table4?.itc_net?.csamt ?? 0)} · {r.gstr2b?.docCount} documents from {r.gstr2b?.supplierCount} supplier(s).{r.gstr3b.rcm && r.gstr3b.rcm.txval !== 0 && ` Reverse-charge (3.1(d)) taxable ₹ ${inr(r.gstr3b.rcm.txval ?? 0)}.`}</p>)}
        </Card></>)}
      <Card title="Files used">{<ul className="space-y-1 text-sm">{r.files.map((f, i) => <li key={i}>{f.used ? "✔" : "✖"} {f.name} - {f.kind}{f.rowsRead !== undefined && ` (${f.rowsUsed}/${f.rowsRead} rows used)`}{!f.used && f.message && <span className="text-coral-dark"> - {f.message}</span>}</li>)}</ul>}</Card>
      <div className="flex gap-2"><Btn variant="ghost" onClick={() => go("errors")}>{r.issueCount} issue(s) - Error Reports</Btn><Btn onClick={() => go("downloads")}>Downloads</Btn></div>
    </>
  );
}
