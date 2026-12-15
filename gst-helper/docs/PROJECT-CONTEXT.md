# PROJECT-CONTEXT (keep short)

## Source of truth
Original Python app (read, not run): github.com/ayushtomarpsl-commits/GST-Filing-E-Com
(gst_autodetect.py, gst_parsers.py, gst_ext_parsers.py, gst_builder.py, gst3b_builder.py, gst_portal_rules.py).
The live Render URL was NOT reachable from the build sandbox; only the GitHub source was inspected.

## Verified report formats (from original source)
- amazon_mtr  CSV: cols `Transaction Type`,`Invoice Number`,(`Seller Gstin`|`Ship To State`). Uses rows Shipment/Refund;
  `Tax Exclusive Gross`, `Igst Rate/Cgst Rate/Sgst Rate` (fractions), `Igst Tax/Cgst Tax/Sgst Tax`, `Compensatory Cess Tax`, `Ship To State`.
- amazon_rtf  XLSX: sheets `GSTIN` (label "Merchant GSTIN", value in cell below), `B2C Small`, `B2C Large`; header row contains `Place Of Supply`,`Taxable Value`; `Rate` is a fraction.
- flipkart_gstr XLSX: sheets `Section 7(A)(2) in GSTR-1` (intra), `Section 7(B)(2) in GSTR-1` (inter), `Section 3 in GSTR-8`.
- flipkart_sales XLSX: sheet `Sales Report` (+ optional `Cash Back Report`); `Event Type` Sale/Return.
- meesho_sales / meesho_returns XLSX (tcs_sales / tcs_sales_return): `gstin`,`sub_order_num`,`end_customer_state_new`,`total_taxable_sale_value`,`gst_rate`,`tax_amount`,`eco_tcs_gstin`,`financial_year`,`month_number`.
- gstr2b JSON: `{data:{gstin,rtnprd,docdata:{b2b,cdnr,...}}}`.

## Rules as implemented by the original (NOT independently verified against the live portal)
- B2CS grouped by (POS, rate, INTRA/INTER); tax RECOMPUTED = round(netTaxable*rate/100,2); intra: CGST=round(t/2,2), SGST=t-CGST; inter: all IGST.
- POS 25->26, 28->37 (retired). Valid rates: 0,0.1,0.25,1,1.5,3,5,6,7.5,12,18,28,40.
- GSTR-1 payload: {gstin, fp(MMYYYY), version:"GST3.2.4", hash:"hash", b2cs[]}; b2cs keys sply_ty,pos,typ("OE"),txval,rt,iamt,camt,samt,csamt.
- GSTR-3B: 3.1(a) from GSTR-1 B2CS; 3.2 inter-state slice; Table 4 ONLY from 2B (omit itc_elg without 2B); 3.1(d) from 2B rev=Y.
- 2B: itcavl=N -> ineligible; rev=Y -> RCM; cdnr C=-1/D=+1; unsupported sections (b2ba, cdnra, impg, isd, eco...) -> loud errors.
- Compact JSON (",",":"), UTF-8, no ASCII escaping.

## MVP scope (honest)
IMPLEMENTED: B2CS (all marketplaces), GSTR-3B 3.1(a)/3.1(d)/3.2/4.
NOT IN MVP (surfaced as warnings, never silent): B2CL Table 5, HSN Table 12, doc series Table 13,
Meesho invoice details, Amazon B2C Large sheet, portal error-report review.
UNVERIFIED: portal schema acceptance (no official schema offline) - structural/portal-rule checks only.

## Status (all phases implemented; see caveats)
- [x] Phase 0 init + context
- [x] Phase 1 engine: server/src/engine, services/processor.ts
- [x] Phase 2 tests: server 66 (incl. real-Redis suite when REDIS_TEST_URL set), client 7. `npm test`
- [x] Phase 3 API (/api/v1/*), Redis layer (job status, idempotency, locks, rate limit, result refs; memory fallback), React UI (8 pages)
- [x] Phase 4 Help page + guided tour (client/src/components/Tour.tsx)
- [x] Phase 5 render.yaml, run.bat, README.md, DEPLOY_GUIDE.md, scripts/build.mjs

## Known gaps / next work
- UNTESTED: render.yaml on Render; run.bat on a real Windows machine; portal acceptance of generated JSON.
- Fixtures are synthetic and follow the column layouts read by the ORIGINAL parsers; they are not copies of real reports. Sign conventions for refunds/returns (already negative) are taken from the original and flagged at runtime if a return row is positive.
- Deviations from original: no Bill-From-State fallback for Amazon POS (flagged instead); half-up rounding instead of Python float round().
- B2CS uses typ "OE" (as original); verify with your CA whether e-commerce-operator supplies need typ "E" + etin.
- Not built: HSN (Table 12), doc series (Table 13), Amazon B2CL, CDNUR, TCS, Meesho invoice details, error-report review.
- BullMQ not used: jobs run in-process (setImmediate); add only if multi-instance workers are needed.
