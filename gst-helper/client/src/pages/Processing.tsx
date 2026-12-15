import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { api, errMsg } from "../api";
import { Btn, Card, Empty } from "../components/ui";
import { go } from "../router";
import { rememberJob, useSession } from "../state";

export function Processing() {
  const { period, files, jobId, setJobId, idemKey } = useSession();
  const started = useRef(false);
  const start = useMutation({ mutationFn: () => api.process(period, files.map((f) => f.fileId), idemKey), onSuccess: (r) => { setJobId(r.jobId); rememberJob(r.jobId, period); } });
  const job = useQuery({ queryKey: ["job", jobId], queryFn: () => api.job(jobId!), enabled: !!jobId, refetchInterval: (q) => (q.state.data && ["completed", "failed"].includes(q.state.data.status) ? false : 800) });
  useEffect(() => { if (job.data?.status === "completed") go("results"); }, [job.data?.status]);
  useEffect(() => { if (!started.current && period && files.length && !jobId) { started.current = true; start.mutate(); } }, [period, files.length, jobId]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!period || !files.length) return <Card><Empty>Upload files first.</Empty><Btn onClick={() => go("upload")}>Go to upload</Btn></Card>;
  const status = job.data?.status ?? (start.isPending ? "submitting" : "queued");
  return (
    <Card title="Processing on the server" tour="processing">
      <p role="status" aria-live="polite" className="text-sm">Status: <b>{status}</b>{job.data?.cached && " (identical earlier input - cached result reused)"}</p>
      {start.isError && <p role="alert" className="mt-2 text-sm text-coral-dark">{errMsg(start.error)}</p>}
      {job.data?.status === "failed" && <p role="alert" className="mt-2 text-sm text-coral-dark">Processing failed: {job.data.error}</p>}
      {(start.isError || job.data?.status === "failed") && <Btn className="mt-3" onClick={() => { started.current = false; setJobId(null); start.reset(); }}>Retry</Btn>}
    </Card>
  );
}
