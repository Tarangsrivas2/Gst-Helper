// 100% SYNTHETIC data. Column layouts follow the formats read by the original project's parsers; they are NOT copies of real reports.
import ExcelJS from "exceljs";
import JSZip from "jszip";

const CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export function makeGstin(first14: string): string {
  let total = 0;
  for (let i = 0; i < 14; i++) { const p = CHARS.indexOf(first14[i]!) * (i % 2 ? 2 : 1); total += Math.floor(p / 36) + (p % 36); }
  return first14 + CHARS[(36 - (total % 36)) % 36];
}
export const SELLER = makeGstin("09ABCDE1234F1Z");      // UP (state 09) - fake
export const OTHER_SELLER = makeGstin("27PQRST6789U1Z"); // MH - fake
export const PERIOD = "062026";

type Cell = string | number | null | Date;
async function xlsx(sheets: Record<string, Cell[][]>): Promise<Buffer> {
  const wb = new ExcelJS.Workbook(); wb.created = new Date(0); wb.modified = new Date(0); // fixed timestamps => identical bytes => stable content hashes
  for (const [name, rows] of Object.entries(sheets)) { const ws = wb.addWorksheet(name); rows.forEach((r) => ws.addRow(r)); }
  return Buffer.from(await wb.xlsx.writeBuffer());
}
const csv = (rows: (string | number)[][]): Buffer => Buffer.from(rows.map((r) => r.join(",")).join("\n"), "utf8");

export const amazonRtf = (gstin = SELLER, extraLarge = true) => xlsx({
  GSTIN: [["Merchant GSTIN"], [gstin]],
  "B2C Small": [["Summary"], ["Total", 3500.5], [], ["Place Of Supply", "Rate", "Taxable Value", "Cess Amount", "E-Commerce GSTIN"],
    ["09-Uttar Pradesh", 0.05, 1000, 0, "07AAACA7653M1ZB"], ["27-Maharashtra", 0.18, 2000.5, 0, "07AAACA7653M1ZB"], ["07-Delhi", 0.12, 500, 0, "07AAACA7653M1ZB"]],
  "B2C Large": [["Place Of Supply", "Invoice Number", "Taxable Value", "Rate"], ...(extraLarge ? [["29-Karnataka", "INV-L-1", 150000, 0.18]] : [])],
});
export const amazonMtr = (rows: { type?: string; inv: string; state: string; gross: number; igstR?: number; cgstR?: number; sgstR?: number; igst?: number; cgst?: number; sgst?: number; order?: string; date?: string }[], gstin = SELLER) =>
  csv([["Seller Gstin", "Transaction Type", "Invoice Number", "Invoice Date", "Order Id", "Ship To State", "Tax Exclusive Gross", "Igst Rate", "Cgst Rate", "Sgst Rate", "Igst Tax", "Cgst Tax", "Sgst Tax", "Compensatory Cess Tax"],
    ...rows.map((r) => [gstin, r.type ?? "Shipment", r.inv, r.date ?? "2026-06-15", r.order ?? r.inv, r.state, r.gross, r.igstR ?? 0, r.cgstR ?? 0, r.sgstR ?? 0, r.igst ?? 0, r.cgst ?? 0, r.sgst ?? 0, 0])]);

export const flipkartGstr = (gstin = SELLER) => xlsx({
  "Section 7(A)(2) in GSTR-1": [["GSTIN", "CGST %", "SGST/UT %", "Aggregate Taxable Value Rs.", "CGST Amount Rs.", "SGST /UT Amount Rs.", "CESS Amount Rs."], [gstin, 2.5, 2.5, 1500.25, 37.51, 37.51, 0]],
  "Section 7(B)(2) in GSTR-1": [["GSTIN", "Delivered State Code", "Delivered State (PoS)", "IGST %", "Aggregate Taxable Value Rs.", "IGST Amount Rs.", "CESS Amount Rs."],
    [gstin, "IN-KA", "Karnataka", 18, 3000, 540, 0], [gstin, "IN-MH", "Maharashtra", 18, 1000, 180, 0]],
  "Section 3 in GSTR-8": [["GSTIN of Flipkart.Com"], ["29AAACF1435D1Z5"]],
  "Section 12 in GSTR-1": [["HSN", "Qty"], ["6109", 10]],
});

const FK_COLS = ["Seller GSTIN", "Event Type", "Buyer Invoice ID", "Buyer Invoice Date", "Order ID", "Order Item ID", "HSN Code", "Customer's Delivery State", "Taxable Value (Final Invoice Amount -Taxes)", "Final Invoice Amount (Price after discount+Shipping Charges)", "IGST Rate", "CGST Rate", "SGST Rate (or UTGST as applicable)", "IGST Amount", "CGST Amount", "SGST Amount (Or UTGST as applicable)", "Item Quantity"];
export const flipkartSales = (rows: Cell[][], cashback: Cell[][] = [], gstin = SELLER) => xlsx({
  "Sales Report": [FK_COLS, ...rows.map((r) => [gstin, ...r])],
  ...(cashback.length ? { "Cash Back Report": [["Document Type", "Order ID", "Credit Note ID/ Debit Note ID", "Customer's Delivery State", "Taxable Value", "IGST Rate", "CGST Rate", "SGST Rate (or UTGST as applicable)", "IGST Amount", "CGST Amount", "SGST Amount (Or UTGST as applicable)"], ...cashback] } : {}),
});
/** Row helper in FK_COLS order after Seller GSTIN. */
export const fkRow = (o: { ev?: string; inv: string; order?: string; item?: string; state: string; tv: number; total?: number; igstR?: number; cgstR?: number; sgstR?: number; ig?: number; cg?: number; sg?: number; date?: string }): Cell[] =>
  [o.ev ?? "Sale", o.inv, o.date ?? "2026-06-10", o.order ?? o.inv, o.item ?? o.inv + "-1", "6109", o.state, o.tv, o.total ?? o.tv, o.igstR ?? 0, o.cgstR ?? 0, o.sgstR ?? 0, o.ig ?? 0, o.cg ?? 0, o.sg ?? 0, 1];

const MS_COLS = ["gstin", "sub_order_num", "end_customer_state_new", "gst_rate", "total_taxable_sale_value", "tax_amount", "eco_tcs_gstin", "financial_year", "month_number"];
export const meesho = (rows: [string, string, number, number, number][], gstin = SELLER, month = 6) => xlsx({
  Help: [["help"]],
  data: [MS_COLS, ...rows.map(([sub, state, rate, tv, tax]) => [gstin, sub, state, rate, tv, tax, "09AARCM9332R1CM", "2026-2027", month])],
});
export const meeshoSalesDefault = () => meesho([["S1", "Uttar Pradesh", 5, 800, 40], ["S2", "RAJASTHAN", 12, 1200, 144], ["S3", "DAMAN & DIU", 5, 400, 20]]);
export const meeshoReturnsDefault = () => meesho([["S2", "RAJASTHAN", 12, 200, 24], ["S4", "Uttar Pradesh", 5, 100, 5]]);

export interface TwoBOpts { gstin?: string; rtnprd?: string; extra?: Record<string, unknown> }
export const gstr2b = (o: TwoBOpts = {}): Buffer => Buffer.from(JSON.stringify({ chksum: "x", data: {
  gstin: o.gstin ?? SELLER, rtnprd: o.rtnprd ?? PERIOD,
  docdata: {
    b2b: [{ ctin: "29AAAAA0000A1Z5", inv: [
      { inum: "A1", itcavl: "Y", rev: "N", items: [{ txval: 1000, igst: 0, cgst: 90, sgst: 90, cess: 0 }] },
      { inum: "A2", itcavl: "N", rev: "N", items: [{ txval: 100, igst: 0, cgst: 9, sgst: 9, cess: 0 }] },
      { inum: "A3", itcavl: "Y", rev: "Y", items: [{ txval: 200, igst: 36, cgst: 0, sgst: 0, cess: 0 }] }] }],
    cdnr: [{ ctin: "29AAAAA0000A1Z5", nt: [{ ntnum: "C1", typ: "C", itcavl: "Y", rev: "N", items: [{ txval: 100, igst: 0, cgst: 9, sgst: 9, cess: 0 }] }] }],
    ...(o.extra ?? {}),
  } } }), "utf8");

export async function zipOf(files: Record<string, Buffer>): Promise<Buffer> {
  const z = new JSZip(); for (const [n, b] of Object.entries(files)) z.file(n, b, { date: new Date(0) });
  return Buffer.from(await z.generateAsync({ type: "nodebuffer" }));
}
