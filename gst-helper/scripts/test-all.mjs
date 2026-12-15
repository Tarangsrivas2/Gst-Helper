import { spawnSync } from "node:child_process";
for (const p of ["server", "client"]) {
  const r = spawnSync("npm", ["test", "--prefix", p], { stdio: "inherit", shell: process.platform === "win32" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
