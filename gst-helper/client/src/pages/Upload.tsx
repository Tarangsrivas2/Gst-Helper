import { useMutation } from "@tanstack/react-query";
import { useRef, useMemo } from "react";
import { api, errMsg } from "../api";
import { Btn, Card, Empty, Td, Th } from "../components/ui";
import { periodLabel } from "../format";
import { go } from "../router";
import { useSession } from "../state";
import type { UploadedFile } from "../types";

function Drop({ group, title, hint, accept }: { group: UploadedFile["group"]; title: string; hint: string; accept: string }) {
  const { files, setFiles } = useSession(); const ref = useRef<HTMLInputElement>(null);
  const m = useMutation({ mutationFn: (fl: File[]) => api.upload(fl, group), onSuccess: (up) => setFiles([...files, ...up]) });
  return (
    <Card title={title} tour={`drop-${group}`}>
      <p className="mb-2 text-sm text-navy/75">{hint}</p>
      <input ref={ref} type="file" multiple accept={accept} aria-label={`Choose ${title}`} className="text-sm text-navy" onChange={(e) => { const fl = Array.from(e.target.files ?? []); if (fl.length) m.mutate(fl); if (ref.current) ref.current.value = ""; }} />
      {m.isPending && <p className="mt-2 text-sm">Uploading and detecting...</p>}
      {m.isError && <p role="alert" className="mt-2 text-sm text-coral-dark">{errMsg(m.error)}</p>}
    </Card>
  );
}

export function Upload() {
  const { files, setFiles, period, setPeriod } = useSession();
  const rows = files.flatMap((f) => f.detected.map((d) => ({ f, d })));
  const hasData = rows.some((r) => ["amazon_mtr", "amazon_rtf", "flipkart_gstr", "flipkart_sales", "meesho_sales", "meesho_returns"].includes(r.d.kind));

  // Find consensus period from uploaded files if different from session period
  const detectedPeriod = useMemo(() => {
    const hints = rows.map((r) => r.d.periodHint).filter((h): h is string => Boolean(h));
    if (!hints.length) return null;
    const counts = new Map<string, number>();
    for (const h of hints) counts.set(h, (counts.get(h) ?? 0) + 1);
    const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
    return sorted[0] ? sorted[0][0] : null;
  }, [rows]);

  const hasMismatch = detectedPeriod && detectedPeriod !== period;

  if (!period) return <Card><Empty>Choose a filing period first.</Empty><Btn onClick={() => go("new")}>Select period</Btn></Card>;
  return (
    <>
      <Drop group="marketplace" title="Marketplace reports" hint="Amazon (MTR .csv or GST Ready-to-File .xlsx), Flipkart (GSTR report / Sales Report .xlsx), Meesho (GST report .zip or .xlsx). Zips are expanded." accept=".csv,.xlsx,.xlsm,.zip" />
      <Drop group="gstr2b" title="GSTR-2B JSON" hint="GST portal > Returns Dashboard > GSTR-2B > Download > Generate JSON file. Provides GSTR-3B Table 4 (ITC)." accept=".json" />
      {hasMismatch && (
        <div className="mb-4 flex items-center justify-between rounded-lg border border-coral/40 bg-coral/10 p-3 text-sm text-navy shadow-sm">
          <div>
            <b>Period mismatch:</b> Your current filing period is set to <b>{periodLabel(period)} ({period})</b>, but uploaded files belong to <b>{periodLabel(detectedPeriod)} ({detectedPeriod})</b>.
          </div>
          <Btn variant="primary" onClick={() => setPeriod(detectedPeriod)}>
            Update period to {periodLabel(detectedPeriod)}
          </Btn>
        </div>
      )}
      <Card title="Detected files" tour="detected">
        {!rows.length ? <Empty>No files uploaded yet.</Empty> : (
          <div className="overflow-x-auto"><table className="w-full"><thead><tr><Th>File</Th><Th>Detected as</Th><Th>Period in file</Th><Th>Note</Th><Th>{" "}</Th></tr></thead><tbody>
            {rows.map(({ f, d }, i) => { const mismatch = d.periodHint && d.periodHint !== period; const unknown = d.kind === "unknown";
              return <tr key={`${f.fileId}-${i}`}><Td>{d.name}</Td><Td>{unknown ? <b className="text-coral-dark">Not recognised</b> : `${d.platform} - ${d.label}`}</Td><Td>{d.periodHint ?? "unknown"}{mismatch && <b className="ml-1 text-coral-dark">(not {period})</b>}</Td><Td>{d.message ?? ""}</Td>
                <Td>{i === rows.findIndex((r) => r.f.fileId === f.fileId) && <button className="text-xs text-coral-dark underline" onClick={() => setFiles(files.filter((x) => x.fileId !== f.fileId))}>Remove</button>}</Td></tr>; })}
          </tbody></table></div>)}
      </Card>
      <div className="flex gap-2"><Btn variant="ghost" onClick={() => go("new")}>Back</Btn><Btn disabled={!hasData} onClick={() => go("processing")}>Continue to processing</Btn></div>
      {!hasData && files.length > 0 && <p className="text-sm text-coral-hover">No recognised marketplace report yet.</p>}
    </>
  );
}
