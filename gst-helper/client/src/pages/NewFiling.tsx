import { useState } from "react";
import { Btn, Card } from "../components/ui";
import { go } from "../router";
import { useSession } from "../state";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export function NewFiling() {
  const { setPeriod, period } = useSession();
  const now = new Date();
  const init = /^\d{6}$/.test(period) ? { m: +period.slice(0, 2), y: +period.slice(2) } : { m: now.getMonth() === 0 ? 12 : now.getMonth(), y: now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear() };
  const [m, setM] = useState(init.m), [y, setY] = useState(init.y);
  const years = Array.from({ length: 6 }, (_, i) => now.getFullYear() - i);
  return (
    <Card title="Select GST filing period" tour="period">
      <p className="mb-3 text-sm text-navy/75">GSTR-1 and GSTR-3B are filed per month. Every uploaded file is checked against this month.</p>
      <div className="mb-4 flex gap-3">
        <label className="text-sm text-navy">Month<select aria-label="Month" className="ml-2 rounded border border-navy/25 bg-white text-navy p-1 focus:border-coral focus:outline-none" value={m} onChange={(e) => setM(+e.target.value)}>{MONTHS.map((n, i) => <option key={n} value={i + 1}>{n}</option>)}</select></label>
        <label className="text-sm text-navy">Year<select aria-label="Year" className="ml-2 rounded border border-navy/25 bg-white text-navy p-1 focus:border-coral focus:outline-none" value={y} onChange={(e) => setY(+e.target.value)}>{years.map((n) => <option key={n}>{n}</option>)}</select></label>
      </div>
      <Btn onClick={() => { setPeriod(`${String(m).padStart(2, "0")}${y}`); go("upload"); }}>Continue to upload</Btn>
    </Card>
  );
}
