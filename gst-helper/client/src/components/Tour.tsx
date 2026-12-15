import { useEffect, useState } from "react";
import { Btn } from "./ui";

export const TOUR_STEPS = [
  { title: "1. Pick the filing month", body: "Start on New Filing and choose the GST return month. Every file is checked against this month - files from another month are excluded, never mixed in." },
  { title: "2. Upload your reports", body: "Upload Amazon, Flipkart and Meesho tax reports (zips are fine) and the GSTR-2B JSON from the GST portal. The app detects each file's type from its contents, not its name." },
  { title: "3. Check detected types", body: "Every file is listed with what the app recognised. Unknown or unsupported files are shown with the reason - nothing is silently ignored." },
  { title: "4. Process", body: "Processing happens on the server. Duplicate files and duplicate rows are removed, returns are netted, and GST is recomputed with decimal-safe maths." },
  { title: "5. Review results and errors", body: "Results shows what will go into GSTR-1 and GSTR-3B. Error Reports lists every item needing manual review, with file, sheet and row." },
  { title: "6. Download and upload yourself", body: "Download the GSTR-1 and GSTR-3B JSON and upload them on the GST portal. This tool never files a return for you." },
];
const KEY = "gst-helper:tour-done";
export const tourSeen = (): boolean => { try { return localStorage.getItem(KEY) === "1"; } catch { return true; } };

export function Tour({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [i, setI] = useState(0);
  useEffect(() => { if (open) setI(0); }, [open]);
  if (!open) return null;
  const s = TOUR_STEPS[i]!, last = i === TOUR_STEPS.length - 1;
  const done = (): void => { try { localStorage.setItem(KEY, "1"); } catch { /* ignore */ } onClose(); };
  return (
    <div role="dialog" aria-label="Guided tour" className="fixed inset-0 z-50 flex items-center justify-center bg-navy/45 p-4">
      <div className="w-full max-w-md rounded-lg bg-white border border-navy/15 p-5 shadow-xl text-navy">
        <p className="text-xs text-navy/65">Step {i + 1} of {TOUR_STEPS.length}</p>
        <h3 className="mb-2 text-lg font-semibold text-navy">{s.title}</h3><p className="mb-4 text-sm text-navy/80">{s.body}</p>
        <div className="flex justify-between">
          <Btn variant="ghost" onClick={done}>Skip tour</Btn>
          <div className="flex gap-2">{i > 0 && <Btn variant="ghost" onClick={() => setI(i - 1)}>Back</Btn>}<Btn onClick={() => (last ? done() : setI(i + 1))}>{last ? "Finish" : "Next"}</Btn></div>
        </div>
      </div>
    </div>
  );
}
