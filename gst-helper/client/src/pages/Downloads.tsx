import { useQuery } from "@tanstack/react-query";
import { api } from "../api";
import { Btn, Card, Empty, StatusBanner } from "../components/ui";
import { go } from "../router";
import { useSession } from "../state";

export function Downloads() {
  const { jobId } = useSession();
  const q = useQuery({ queryKey: ["results", jobId], queryFn: () => api.results(jobId!), enabled: !!jobId, retry: false });
  if (!jobId) return <Card><Empty>No filing selected.</Empty><Btn onClick={() => go("new")}>Start a filing</Btn></Card>;
  const r = q.data;
  return (
    <>
      {r && <StatusBanner status={r.status} />}
      <Card title="Download generated JSON">
        <p className="mb-3 text-sm">Upload these on the GST portal yourself (GSTR-1: Prepare Offline; GSTR-3B: Prepare Offline). File GSTR-1 first. <b>This tool does not file any return.</b></p>
        <div className="flex gap-3">
          {r?.downloads.gstr1 ? <a className="rounded-md bg-coral hover:bg-coral-hover px-4 py-2 text-sm font-medium text-white" href={api.downloadUrl(jobId, "gstr1")} download>Download GSTR-1 JSON</a> : <Btn disabled>GSTR-1 not generated</Btn>}
          {r?.downloads.gstr3b ? <a className="rounded-md bg-coral hover:bg-coral-hover px-4 py-2 text-sm font-medium text-white" href={api.downloadUrl(jobId, "gstr3b")} download>Download GSTR-3B JSON</a> : <Btn disabled>GSTR-3B not generated</Btn>}
        </div>
        {r?.status === "needs_review" && <p className="mt-3 text-sm text-coral-hover">These files contain items flagged for manual review. Resolve them before uploading.</p>}
        <p className="mt-3 text-xs text-navy/65">Results are deleted from the server after a short time. Download what you need now. {r?.disclaimer}</p>
      </Card>
    </>
  );
}
