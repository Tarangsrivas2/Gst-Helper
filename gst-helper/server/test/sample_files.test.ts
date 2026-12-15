import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import { processFiling } from "../src/services/processor.js";
import type { InputFile } from "../src/types/index.js";

const SAMPLES_DIR = resolve(__dirname, "../../samples");

function loadSample(name: string): InputFile {
  const p = resolve(SAMPLES_DIR, name);
  return { name, data: readFileSync(p) };
}

describe("Sample files filing verification & error message tests", () => {
  const sampleNames = [
    "Flipkart GSTR report June 2026.xlsx",
    "GSTR1-JUNE-2026-amazon.xlsx",
    "gst_0000000_6_2026.zip",
    "GSTR2B_062026.json",
  ];

  it("fails with 'blocked' and 'WRONG_PERIOD' error when filing period does not match sample period and autoAlign is false", async () => {
    const files = sampleNames.filter((n) => existsSync(resolve(SAMPLES_DIR, n))).map(loadSample);

    // Testing with a mismatched period (e.g., 112026) without autoAlignPeriod
    const result = await processFiling({ files, period: "112026" });

    expect(result.status).toBe("blocked");
    expect(result.gstr1Json).toBeNull();

    // Check that wrong period errors are emitted for the files
    const wrongPeriodIssues = result.issues.filter((i) => i.code === "WRONG_PERIOD");
    expect(wrongPeriodIssues.length).toBeGreaterThan(0);
    expect(wrongPeriodIssues[0].message).toContain("belongs to period 062026, not 112026 - EXCLUDED.");

    // Check that NO_SALES_DATA error is raised
    const noSalesIssue = result.issues.find((i) => i.code === "NO_SALES_DATA");
    expect(noSalesIssue).toBeDefined();
    expect(noSalesIssue?.message).toBe("No usable marketplace sales report was found (Amazon / Flipkart / Meesho).");
  });

  it("auto-aligns period and succeeds when autoAlignPeriod is enabled", async () => {
    const files = sampleNames.filter((n) => existsSync(resolve(SAMPLES_DIR, n))).map(loadSample);

    // Testing with a mismatched period (112026) with autoAlignPeriod enabled
    const result = await processFiling({ files, period: "112026", autoAlignPeriod: true });

    expect(result.status).not.toBe("blocked");
    expect(result.period).toBe("062026");
    expect(result.gstr1Json).toBeTruthy();
    expect(result.issues.some((i) => i.code === "PERIOD_AUTO_ALIGNED")).toBe(true);
  });

  it("fails with 'blocked' and 'NO_SALES_DATA' when only GSTR-2B is provided", async () => {
    const files = [loadSample("GSTR2B_062026.json")];
    const result = await processFiling({ files, period: "062026" });

    expect(result.status).toBe("blocked");
    expect(result.gstr1Json).toBeNull();
    const codes = result.issues.map((i) => i.code);
    expect(codes).toContain("NO_SALES_DATA");
    expect(result.issues.find((i) => i.code === "NO_SALES_DATA")?.message).toBe(
      "No usable marketplace sales report was found (Amazon / Flipkart / Meesho)."
    );
  });

  it("successfully processes sample files with correct period 062026", async () => {
    const files = sampleNames.filter((n) => existsSync(resolve(SAMPLES_DIR, n))).map(loadSample);
    const result = await processFiling({ files, period: "062026" });

    expect(result.status).not.toBe("blocked");
    expect(result.gstr1Json).toBeTruthy();
    expect(result.gstr3bJson).toBeTruthy();
    expect(result.sellerGstin).toBeTruthy();
  });
});
