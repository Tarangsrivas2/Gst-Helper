// Writes synthetic sample reports (fake GSTIN, hand-checkable numbers) to ../samples for manual UI testing.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { SELLER, amazonRtf, flipkartGstr, gstr2b, meeshoReturnsDefault, meeshoSalesDefault, zipOf } from "../test/helpers/synth.js";

const out = join(process.cwd(), "..", "samples");
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "GSTR1-JUNE-2026-amazon.xlsx"), await amazonRtf());
writeFileSync(join(out, "Flipkart GSTR report June 2026.xlsx"), await flipkartGstr());
writeFileSync(join(out, "gst_0000000_6_2026.zip"), await zipOf({ "tcs_sales.xlsx": await meeshoSalesDefault(), "tcs_sales_return.xlsx": await meeshoReturnsDefault() }));
writeFileSync(join(out, "GSTR2B_062026.json"), gstr2b());
console.log(`Synthetic samples written to ${out} (fake seller GSTIN ${SELLER}, period 062026)`);
