import { describe, expect, it } from "vitest";
import { detectFiles } from "../src/engine/detection/detect.js";
import { amazonMtr, amazonRtf, flipkartGstr, flipkartSales, fkRow, gstr2b, meeshoReturnsDefault, meeshoSalesDefault, zipOf } from "./helpers/synth.js";

const kinds = async (files: [string, Buffer][]) => (await detectFiles(files.map(([name, data]) => ({ name, data })))).map((d) => [d.name, d.kind, d.periodHint] as const);

describe("file detection (by content, not name)", () => {
  it("detects every supported report with period hints", async () => {
    const r = await kinds([
      ["x1.csv", amazonMtr([{ inv: "I1", state: "Delhi", gross: 100, igstR: 0.18, igst: 18 }])],
      ["GSTR1-JUNE-2026-abc.xlsx", await amazonRtf()],
      ["Flipkart GSTR report June 2026.xlsx", await flipkartGstr()],
      ["fk_sales.xlsx", await flipkartSales([fkRow({ inv: "F1", state: "Delhi", tv: 100, igstR: 18, ig: 18 })])],
      ["gst_1_6_2026.zip", await zipOf({ "tcs_sales.xlsx": await meeshoSalesDefault(), "tcs_sales_return.xlsx": await meeshoReturnsDefault(), "inv.pdf": Buffer.from("%PDF") })],
      ["g2b.json", gstr2b()],
    ]);
    expect(r).toEqual([
      ["x1.csv", "amazon_mtr", "062026"], ["GSTR1-JUNE-2026-abc.xlsx", "amazon_rtf", "062026"], ["Flipkart GSTR report June 2026.xlsx", "flipkart_gstr", "062026"],
      ["fk_sales.xlsx", "flipkart_sales", "062026"], ["gst_1_6_2026.zip > tcs_sales.xlsx", "meesho_sales", "062026"], ["gst_1_6_2026.zip > tcs_sales_return.xlsx", "meesho_returns", "062026"],
      ["gst_1_6_2026.zip > (1 PDF invoice copies)", "ignored", undefined], ["g2b.json", "gstr2b", "062026"],
    ]);
  });
  it("reports (never drops) unknown / corrupt / unsupported files", async () => {
    const d = await detectFiles([{ name: "random.csv", data: Buffer.from("a,b\n1,2") }, { name: "bad.zip", data: Buffer.from("not a zip") }, { name: "x.json", data: Buffer.from("{oops") }, { name: "old.xls", data: Buffer.from("x") }, { name: "weird.bin", data: Buffer.from("x") }, { name: "gstr2b_june.xlsx", data: await amazonRtf().then(() => Buffer.from("PK")) }]);
    expect(d.map((x) => x.kind)).toEqual(Array(6).fill("unknown"));
    expect(d.every((x) => x.message)).toBe(true);
  });
  it("flags non-standard Meesho filenames", async () => {
    const [d] = await detectFiles([{ name: "my sales.xlsx", data: await meeshoSalesDefault() }]);
    expect(d!.kind).toBe("meesho_sales"); expect(d!.message).toMatch(/non-standard/);
  });
  it("detects Meesho returns by basename only, not wrapper zip name", async () => {
    const d = await detectFiles([{ name: "returns june.zip", data: await zipOf({ "tcs_sales.xlsx": await meeshoSalesDefault() }) }]);
    expect(d[0]!.kind).toBe("meesho_sales");
  });
});
