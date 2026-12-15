import { describe, expect, it } from "vitest";
import { processFiling, type FilingResult } from "../src/services/processor.js";
import { OTHER_SELLER, PERIOD, SELLER, amazonMtr, amazonRtf, fkRow, flipkartGstr, flipkartSales, gstr2b, meesho, meeshoReturnsDefault, meeshoSalesDefault, zipOf } from "./helpers/synth.js";

const run = (files: [string, Buffer][], period = PERIOD) => processFiling({ files: files.map(([name, data]) => ({ name, data })), period });
const codes = (r: FilingResult) => r.issues.map((i) => i.code);
const full = async (): Promise<[string, Buffer][]> => [
  ["GSTR1-JUNE-2026-a.xlsx", await amazonRtf()], ["Flipkart GSTR report June 2026.xlsx", await flipkartGstr()],
  ["gst_1_6_2026.zip", await zipOf({ "tcs_sales.xlsx": await meeshoSalesDefault(), "tcs_sales_return.xlsx": await meeshoReturnsDefault() })], ["GSTR2B.json", gstr2b()],
];

describe("end-to-end: Amazon + Flipkart + Meesho + 2B (hand-calculated)", () => {
  it("produces exact B2CS rows, GSTR-1 and GSTR-3B", async () => {
    const r = await run(await full());
    expect(r.sellerGstin).toBe(SELLER);
    // Expected (hand calc): UP@5 net = 1000+1500.25+800-100 = 3200.25 -> tax 160.01 (c 80.01 / s 80.00); KA 3000@18 -> 540;
    // MH 2000.50+1000 @18 -> 540.09; Delhi 500@12 -> 60; Rajasthan 1200-200 @12 -> 120; Daman&Diu->26 400@5 -> 20.
    expect(r.b2cs.map((x) => [x.pos, x.rate, x.sply_ty, x.txval, x.iamt, x.camt, x.samt])).toEqual([
      ["07", 12, "INTER", 500, 60, 0, 0], ["08", 12, "INTER", 1000, 120, 0, 0], ["09", 5, "INTRA", 3200.25, 0, 80.01, 80],
      ["26", 5, "INTER", 400, 20, 0, 0], ["27", 18, "INTER", 3000.5, 540.09, 0, 0], ["29", 18, "INTER", 3000, 540, 0, 0]]);
    expect(r.gstr1Totals).toEqual({ taxable: 11100.75, igst: 1280.09, cgst: 80.01, sgst: 80, cess: 0, totalTax: 1440.1 });
    const g1 = JSON.parse(r.gstr1Json!);
    expect(g1).toMatchObject({ gstin: SELLER, fp: PERIOD, version: "GST3.2.4", hash: "hash" });
    expect(g1.b2cs[2]).toEqual({ sply_ty: "INTRA", pos: "09", typ: "OE", txval: 3200.25, rt: 5, iamt: 0, camt: 80.01, samt: 80, csamt: 0 });
    const g3 = JSON.parse(r.gstr3bJson!);
    expect(g3.sup_details.osup_det).toEqual({ txval: 11100.75, iamt: 1280.09, camt: 80.01, samt: 80, csamt: 0 });
    expect(g3.inter_sup.unreg_details).toEqual([{ pos: "07", txval: 500, iamt: 60 }, { pos: "08", txval: 1000, iamt: 120 }, { pos: "26", txval: 400, iamt: 20 }, { pos: "27", txval: 3000.5, iamt: 540.09 }, { pos: "29", txval: 3000, iamt: 540 }]);
    // 2B: OTH = inv A1 (90/90) - credit note (9/9) = 81/81; ISRC (rev=Y) iamt 36; ineligible = A2 9/9
    expect(g3.sup_details.isup_rev).toEqual({ txval: 200, iamt: 36, camt: 0, samt: 0, csamt: 0 });
    expect(g3.itc_elg.itc_avl.find((x: any) => x.ty === "OTH")).toEqual({ ty: "OTH", iamt: 0, camt: 81, samt: 81, csamt: 0 });
    expect(g3.itc_elg.itc_net).toEqual({ iamt: 36, camt: 81, samt: 81, csamt: 0 });
    expect(g3.itc_elg.itc_inelg[1]).toEqual({ ty: "OTH", iamt: 0, camt: 9, samt: 9, csamt: 0 });
  });
  it("odd-paisa CGST/SGST split (80.01 vs 80.00) is NOT a validation error; only the B2CL review error remains", async () => {
    const r = await run(await full());
    expect(codes(r)).not.toContain("PORTAL_RULE");
    expect(r.issues.filter((i) => i.severity === "error").map((i) => i.code)).toEqual(["AMAZON_B2CL_UNSUPPORTED"]);
  });
  it("3B 3.1(a) always equals GSTR-1 totals", async () => {
    const r = await run(await full());
    const t = r.gstr3b!.t31a, g = r.gstr1Totals!;
    expect(t.txval).toBe(g.taxable); expect(+(t.iamt + t.camt + t.samt + t.csamt).toFixed(2)).toBe(g.totalTax);
  });
  it("serializes compactly with no whitespace, whole numbers as integers", async () => {
    const r = await run(await full());
    expect(r.gstr1Json).not.toMatch(/\s(?=[:,{}\[\]])|: |, /); expect(r.gstr1Json).toContain('"txval":500,'); expect(r.gstr1Json).not.toContain("500.0");
  });
  it("reports Amazon B2C Large as needing manual review, not silently dropped", async () => {
    const r = await run(await full());
    expect(codes(r)).toContain("AMAZON_B2CL_UNSUPPORTED");
    expect(r.status).toBe("needs_review");
  });
  it("reports recognised-but-unprocessed Flipkart sections", async () => { expect(codes(await run(await full()))).toContain("SECTION_NOT_PROCESSED"); });
});

describe("GSTR-3B Table 4 safety", () => {
  it("omits itc_elg entirely when no 2B is supplied", async () => {
    const r = await run((await full()).filter(([n]) => !n.includes("2B")));
    expect(JSON.parse(r.gstr3bJson!).itc_elg).toBeUndefined(); expect(codes(r)).toContain("NO_2B"); expect(r.gstr3b!.itcProvided).toBe(false);
  });
  it("rejects a 2B for a different GSTIN loudly", async () => {
    const r = await run([...(await full()).filter(([n]) => !n.includes("2B")), ["g.json", gstr2b({ gstin: OTHER_SELLER })]]);
    expect(codes(r)).toContain("2B_GSTIN_MISMATCH"); expect(JSON.parse(r.gstr3bJson!).itc_elg).toBeUndefined();
  });
  it("rejects a 2B for the wrong month", async () => {
    const r = await run([...(await full()).filter(([n]) => !n.includes("2B")), ["g.json", gstr2b({ rtnprd: "052026" })]]);
    expect(codes(r)).toContain("WRONG_PERIOD");
  });
  it("raises visible errors for unsupported 2B sections", async () => {
    const r = await run([...(await full()).filter(([n]) => !n.includes("2B")), ["g.json", gstr2b({ extra: { impg: [{ boenum: 1 }], b2ba: [{ ctin: "x" }] } })]]);
    expect(r.issues.filter((i) => i.code === "2B_UNSUPPORTED").length).toBe(2);
  });
});

describe("Amazon MTR: sales, refunds, cancellations", () => {
  it("nets refunds, skips zero cancels, reports non-zero unknown types", async () => {
    const mtr = amazonMtr([
      { inv: "A1", state: "Karnataka", gross: 1000, igstR: 0.18, igst: 180 },
      { type: "Refund", inv: "A1", state: "Karnataka", gross: -400, igstR: 0.18, igst: -72 },
      { type: "Cancel", inv: "A2", state: "Karnataka", gross: 0 },
      { type: "FreeReplacement", inv: "A3", state: "Karnataka", gross: 50, igstR: 0.18, igst: 9 },
      { inv: "A4", state: "09-Uttar Pradesh", gross: 100, cgstR: 0.025, sgstR: 0.025, cgst: 2.5, sgst: 2.5 },
    ]);
    const r = await run([["mtr.csv", mtr]]);
    expect(r.b2cs.map((x) => [x.pos, x.rate, x.txval, x.iamt, x.camt, x.samt])).toEqual([["09", 5, 100, 0, 2.5, 2.5], ["29", 18, 600, 108, 0, 0]]);
    expect(codes(r)).toEqual(expect.arrayContaining(["UNHANDLED_TXN_TYPE", "CANCEL_SKIPPED"]));
  });
  it("flags unresolvable state instead of guessing or dropping silently", async () => {
    const r = await run([["mtr.csv", amazonMtr([{ inv: "A1", state: "Narnia", gross: 100, igstR: 0.18, igst: 18 }, { inv: "A2", state: "Delhi", gross: 100, igstR: 0.18, igst: 18 }])]]);
    expect(codes(r)).toContain("UNRESOLVED_STATE"); expect(r.status).toBe("needs_review"); expect(r.b2cs).toHaveLength(1);
  });
  it("removes duplicate rows repeated across two MTR files, keeps legit repeats inside one file", async () => {
    const row = (inv: string) => ({ inv, state: "Delhi", gross: 100, igstR: 0.18, igst: 18 });
    const a = amazonMtr([row("I1"), row("I2"), row("I2")]), b = amazonMtr([row("I2"), row("I3")]);
    const r = await run([["a.csv", a], ["b.csv", b]]);
    // a: I1, I2, I2 (3 rows, two identical rows inside one file stay). b: I2 duplicates one of a's -> removed; I3 kept => 4 rows
    expect(r.b2cs[0]!.txval).toBe(400); expect(codes(r)).toContain("DUPLICATE_ROWS");
  });
  it("skips a byte-identical file uploaded twice", async () => {
    const m = amazonMtr([{ inv: "I1", state: "Delhi", gross: 100, igstR: 0.18, igst: 18 }]);
    const r = await run([["a.csv", m], ["copy.csv", m]]);
    expect(r.b2cs[0]!.txval).toBe(100); expect(codes(r)).toContain("DUPLICATE_FILE");
  });
  it("prefers Ready-to-File over MTR for the same platform (no double counting)", async () => {
    const r = await run([["GSTR1-JUNE-2026-a.xlsx", await amazonRtf(SELLER, false)], ["mtr.csv", amazonMtr([{ inv: "I1", state: "Delhi", gross: 100, igstR: 0.12, igst: 12 }])]]);
    expect(r.b2cs.find((x) => x.pos === "07")!.txval).toBe(500); expect(codes(r)).toContain("SOURCE_SUPERSEDED");
  });
});

describe("Flipkart Sales Report: returns, cashback notes, B2CL", () => {
  it("nets returns and cashback credit notes; B2CL goes to Table 5", async () => {
    const f = await flipkartSales([
      fkRow({ inv: "F1", state: "Karnataka", tv: 1000, igstR: 18, ig: 180 }),
      fkRow({ ev: "Return", inv: "F1", order: "F1", item: "F1-r", state: "Karnataka", tv: -200, igstR: 18, ig: -36 }),
      fkRow({ inv: "F2", state: "Uttar Pradesh", tv: 100, cgstR: 2.5, sgstR: 2.5, cg: 2.5, sg: 2.5 }),
      fkRow({ inv: "F3", state: "Kerala", tv: 150000, total: 177000, igstR: 18, ig: 27000, date: "2026-06-20" }),
      fkRow({ ev: "Cancellation", inv: "F4", state: "Kerala", tv: 10 }),
    ], [["Credit Note", "F1", "CN1", "Karnataka", 100, 18, 0, 0, 18, 0, 0], ["Debit Note", "F2", "DN1", "Uttar Pradesh", 40, 0, 2.5, 2.5, 0, 1, 1]]);
    const r = await run([["Flipkart_sales_june_2026.xlsx", f]]);
    // KA: 1000-200-100(cashback CN) = 700 -> 126 IGST. UP: 100 + 40(debit note) = 140 -> 7.00 (3.50/3.50)
    expect(r.b2cs.map((x) => [x.pos, x.txval, x.iamt, x.camt, x.samt])).toEqual([["09", 140, 0, 3.5, 3.5], ["29", 700, 126, 0, 0]]);
    expect(r.b2clCount).toBe(1);
    const g1 = JSON.parse(r.gstr1Json!);
    expect(g1.b2cl).toEqual([{ pos: "32", inv: [{ inum: "F3", idt: "20-06-2026", val: 177000, itms: [{ num: 1, itm_det: { rt: 18, txval: 150000, iamt: 27000, csamt: 0 } }], etin: "29AAACF1435D1Z5" }] }]);
    expect(JSON.parse(r.gstr3bJson!).sup_details.osup_det.txval).toBe(150840); // 140 + 700 + 150000
    expect(codes(r)).toEqual(expect.arrayContaining(["UNHANDLED_EVENT", "B2CL_INVOICE"]));
  });
  it("flags positive-valued return rows", async () => {
    const f = await flipkartSales([fkRow({ ev: "Return", inv: "F1", state: "Delhi", tv: 100, igstR: 18, ig: 18 })]);
    expect(codes(await run([["fk_june_2026.xlsx", f]]))).toContain("RETURN_POSITIVE");
  });
  it("flags unknown cashback document types", async () => {
    const f = await flipkartSales([fkRow({ inv: "F1", state: "Delhi", tv: 100, igstR: 18, ig: 18 })], [["Weird Note", "F1", "X", "Delhi", 10, 18, 0, 0, 1.8, 0, 0]]);
    expect(codes(await run([["fk_june_2026.xlsx", f]]))).toContain("UNKNOWN_DOC_TYPE");
  });
});

describe("Meesho", () => {
  it("maps retired Daman & Diu to 26, subtracts returns", async () => {
    const r = await run([["gst_1_6_2026.zip", await zipOf({ "tcs_sales.xlsx": await meeshoSalesDefault(), "tcs_sales_return.xlsx": await meeshoReturnsDefault() })]]);
    expect(r.b2cs.find((x) => x.pos === "26")).toBeDefined(); expect(r.b2cs.find((x) => x.pos === "25")).toBeUndefined();
    expect(r.b2cs.find((x) => x.pos === "08")).toMatchObject({ txval: 1000, iamt: 120 });
  });
  it("warns when returns report is missing", async () => {
    const r = await run([["tcs_sales_june_2026.xlsx", await meeshoSalesDefault()]]);
    expect(codes(r)).toContain("MEESHO_NO_RETURNS");
  });
  it("flags invalid GST rate", async () => {
    const r = await run([["tcs_sales_june_2026.xlsx", await meesho([["S1", "Delhi", 14, 100, 14]])]]);
    expect(codes(r)).toContain("BAD_RATE");
  });
});

describe("validation, wrong inputs, missing information", () => {
  it("excludes files from another period", async () => {
    const r = await run([["tcs_sales.xlsx", await meesho([["S1", "Delhi", 18, 100, 18]], SELLER, 5)]]);
    expect(codes(r)).toContain("WRONG_PERIOD"); expect(r.status).toBe("blocked"); expect(r.gstr1Json).toBeNull();
  });
  it("never mixes GSTINs", async () => {
    const r = await run([["tcs_sales_june_2026.xlsx", await meesho([["S1", "Delhi", 18, 100, 18]])], ["fk_june_2026.xlsx", await flipkartSales([fkRow({ inv: "F", state: "Delhi", tv: 10, igstR: 18, ig: 1.8 })], [], OTHER_SELLER)]]);
    expect(codes(r)).toContain("GSTIN_MISMATCH");
  });
  it("blocks on no usable sales data, bad period, no files; reports unsupported files", async () => {
    expect((await run([["notes.csv", Buffer.from("a,b\n1,2")]])).status).toBe("blocked");
    expect(codes(await run([["x.csv", Buffer.from("a")]], "6/2026"))).toContain("BAD_PERIOD");
    expect(codes(await processFiling({ files: [], period: PERIOD }))).toContain("NO_FILES");
    expect(codes(await run([["notes.csv", Buffer.from("a,b\n1,2")]]))).toContain("UNSUPPORTED_FILE");
  });
  it("reports corrupt xlsx as a parse problem", async () => {
    const r = await run([["tcs_sales.xlsx", Buffer.from("PKnotreallyxlsx")]]);
    expect(r.files[0]!.kind).toBe("unknown"); expect(r.status).toBe("blocked");
  });
  it("does not store or echo uploaded file bytes in the result", async () => {
    const r = await run(await full()); expect(JSON.stringify(r)).not.toContain("PK\u0003");
  });
  it("different periods/inputs give different outputs (no stale mixing)", async () => {
    const a = await run(await full()), b = await run(await full(), "072026");
    expect(a.gstr1Json).not.toBe(b.gstr1Json); expect(b.status).toBe("blocked");
  });
});

describe("portal rule checks catch bad output", () => {
  it("flags CGST/SGST mismatch of 2 paise, wrong supply type, retired POS, bad rate", async () => {
    const { checkGstr1 } = await import("../src/engine/validation/rules.js");
    const base = { gstin: SELLER, fp: PERIOD, version: "GST3.2.4", hash: "hash" };
    const row = { sply_ty: "INTRA", pos: "09", typ: "OE", txval: 100, rt: 5, iamt: 0, camt: 2.5, samt: 2.5, csamt: 0 };
    expect(checkGstr1({ ...base, b2cs: [row] })).toEqual([]);
    expect(checkGstr1({ ...base, b2cs: [{ ...row, camt: 2.52 }] }).length).toBe(1);
    expect(checkGstr1({ ...base, b2cs: [{ ...row, sply_ty: "INTER" }] }).length).toBeGreaterThan(0);
    expect(checkGstr1({ ...base, b2cs: [{ ...row, pos: "25", sply_ty: "INTER" }] }).some((i) => /retired/.test(i.message))).toBe(true);
    expect(checkGstr1({ ...base, b2cs: [{ ...row, rt: 14 }] }).some((i) => /rate/.test(i.message))).toBe(true);
  });
});
