# CLAUDE.md
Project: GST Helper (TypeScript rewrite). Read docs/PROJECT-CONTEXT.md first - it holds the checklist and verified rules.
Rules: TS strict; decimal.js for all money; round 2dp; never silently drop rows/files; never invent tax data;
no real seller data in fixtures; never claim returns are filed; no && in Windows commands (PowerShell 5.1).
Layout: server/src/engine (pure logic) -> services -> routes. Frontend shows only backend values.
Commands: `npm test --prefix server`, `npm run dev --prefix server`.
