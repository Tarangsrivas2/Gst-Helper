import { Btn, Card } from "../components/ui";
import { TOUR_STEPS } from "../components/Tour";

export function Help({ onTour }: { onTour: () => void }) {
  return (
    <>
      <Card title="How it works"><ol className="list-decimal space-y-1 pl-5 text-sm">{TOUR_STEPS.map((s) => <li key={s.title}><b>{s.title.replace(/^\d+\.\s*/, "")}</b> - {s.body}</li>)}</ol><Btn className="mt-3" variant="ghost" onClick={onTour}>Start guided tour</Btn></Card>
      <Card title="Which reports to download">
        <table className="w-full text-sm"><tbody>
          <tr><td className="py-1 pr-3 font-medium">Amazon</td><td>Seller Central &gt; GST Reports &gt; GST Ready-to-File (.xlsx), or the MTR B2C .csv. If both are uploaded, Ready-to-File is used for amounts.</td></tr>
          <tr><td className="py-1 pr-3 font-medium">Flipkart</td><td>Seller Hub &gt; Reports &gt; GST Reports &gt; GSTR return report (.xlsx), and/or the Sales Report (.xlsx). The GSTR return report is used for B2CS amounts when both are present.</td></tr>
          <tr><td className="py-1 pr-3 font-medium">Meesho</td><td>Supplier Panel &gt; Download &gt; GST Report (.zip with tcs_sales and tcs_sales_return). Upload both sales and returns.</td></tr>
          <tr><td className="py-1 pr-3 font-medium">GST portal</td><td>Returns Dashboard &gt; GSTR-2B &gt; Download &gt; Generate JSON file. Needed for GSTR-3B Table 4 (ITC).</td></tr></tbody></table>
      </Card>
      <Card title="Reconciliation and what is NOT covered">
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>GSTR-3B Table 3.1(a) and 3.2 are derived from the same data as GSTR-1, so the two always agree.</li>
          <li>Tax is recomputed from the net taxable value per state and rate; differences from the marketplace-reported tax are flagged.</li>
          <li>Not generated in this version: GSTR-1 HSN summary (Table 12), document series (Table 13), Amazon B2C Large (Table 5), credit notes against large invoices (CDNUR), TCS credit. Each is reported as a warning or error - never silently skipped.</li>
          <li>Anything marked <b>MANUAL REVIEW</b> needs your attention before filing.</li>
          <li>Generated JSON structure follows the original project's offline-tool format; the portal's own validation has the final say.</li>
          <li>This is not tax advice, and it never files returns for you.</li></ul>
      </Card>
    </>
  );
}
