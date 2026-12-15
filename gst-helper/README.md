# GST Helper (TypeScript rewrite)

Converts Amazon, Flipkart and Meesho seller reports plus a GSTR-2B JSON into **GSTR-1** and **GSTR-3B** JSON for you to upload on the GST portal.
**It never files a return, and it is not tax advice.** Rewritten from the Python project at github.com/ayushtomarpsl-commits/GST-Filing-E-Com, whose logic it follows.

## Run locally (Windows)
Install Node.js 20+, then double-click `run.bat` (or run it from PowerShell: `.\run.bat`). First run builds everything, then opens http://localhost:3001.
Redis is optional: without `REDIS_URL` an in-memory store is used.

## Develop
```
npm run build      # installs + builds server and client (no shell chaining)
npm test           # server (Vitest/Supertest) + client (React Testing Library)
npm run samples    # writes SYNTHETIC sample reports to ./samples (fake GSTIN, period 062026)
npm run dev --prefix server    # API on :3001
npm run dev --prefix client    # UI on :5173 (proxies /api)
```
Real-Redis tests: `REDIS_TEST_URL=redis://localhost:6379` then `npm test --prefix server`.

## Layout
`server/src/engine/{detection,parsers,consolidation,calculations,builders,validation}` pure logic -> `services/processor.ts` -> `jobs/` + `routes` (`app.ts`). `cache/` = Redis/KV. `client/` = React UI that displays backend values only. See `docs/PROJECT-CONTEXT.md` for verified formats/rules and status.

## What it does / does NOT do
Implemented: auto-detection by content (zips expanded), Amazon MTR + Ready-to-File, Flipkart GSTR report + Sales Report (+cashback notes), Meesho sales/returns, GSTR-2B JSON; duplicate file/row detection; returns netting; decimal-safe GST recomputation; GSTR-1 B2CS (+B2CL for Flipkart Sales Report); GSTR-3B 3.1(a), 3.1(d), 3.2, Table 4; portal-rule validation; per-row manual-review reporting.
**Not implemented** (always reported, never silent): GSTR-1 HSN (Table 12) and document series (Table 13), Amazon B2C Large, CDNUR for returns of large invoices, TCS, Meesho invoice details, portal error-report review.
**Unverified:** acceptance by the live GST portal (no official schema was available offline); the live Render deployment of the original was not reachable, only its GitHub source was read.
Review every output before filing.
