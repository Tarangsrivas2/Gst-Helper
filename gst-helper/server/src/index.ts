import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createApp } from "./app.js";
import { createStore, RedisKV } from "./cache/store.js";
import { FileStore } from "./services/fileStore.js";

const TTL = Number(process.env.RESULT_TTL_SECONDS ?? 3600);
const files = new FileStore(process.env.DATA_DIR ?? join(tmpdir(), "gst-helper"), TTL);
await files.init();
const kv = createStore();
if (kv instanceof RedisKV) console.log((await kv.waitReady()) ? "[redis] connected" : "[redis] not reachable yet - starting on in-memory fallback");
const app = createApp({ kv, files, ttlSec: TTL, clientDist: resolve(process.env.CLIENT_DIST ?? join(process.cwd(), "..", "client", "dist")) });
setInterval(() => { void files.sweep(); }, 10 * 60 * 1000).unref();
const port = Number(process.env.PORT ?? 3001);
app.listen(port, () => console.log(`GST Helper API on :${port} (store: ${kv.backend})`));
