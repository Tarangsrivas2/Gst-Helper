# Deploying to Render

1. Push this repo to GitHub (the `.gitignore` already excludes real data, `.env`, `node_modules`, `dist`). **Never commit real seller reports.**
2. Render dashboard > **New > Blueprint** > pick the repo. It reads `render.yaml` and creates a web service plus a Key Value (Redis-compatible) instance, and wires `REDIS_URL` automatically.
   `render.yaml` was written without access to Render - if the Blueprint is rejected, check field names against Render's blueprint spec, or create the two services manually:
   - Web service: Node, build `node scripts/build.mjs`, start `node server/dist/index.js`, health check `/api/v1/health`, env `CLIENT_DIST=client/dist`, `NODE_VERSION=20`.
   - Key Value instance: copy its internal connection string into the web service as `REDIS_URL`.
3. Open the service URL; `GET /api/v1/health` should show `"store":"redis"`. `"redis-degraded"` or `"memory"` means Redis is unreachable and the app is on its in-memory fallback.

Notes
- Uploads and generated results are written to the instance's temp disk and swept after `RESULT_TTL_SECONDS` (default 1 h). Redis only holds small job/lock/idempotency/rate-limit keys. Free instances have ephemeral disks and spin down when idle, so results can disappear - download promptly.
- Single instance assumed: if you scale out, move `DATA_DIR` to shared storage.
- Windows local run: `run.bat`. PowerShell 5.1: never chain commands with `&&`; run them on separate lines or use `;`.
