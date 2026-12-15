// Sequential build without shell chaining (works the same on Windows PowerShell 5.1, cmd and Linux).
import { spawnSync } from "node:child_process";
const steps = [
  ["npm", ["install", "--prefix", "server", "--include=dev"]],
  ["npm", ["install", "--prefix", "client", "--include=dev"]],
  ["npm", ["run", "build", "--prefix", "server"]],
  ["npm", ["run", "build", "--prefix", "client"]],
];
for (const [cmd, args] of steps) {
  console.log(`\n> ${cmd} ${args.join(" ")}`);
  const r = spawnSync(cmd, args, { stdio: "inherit", shell: process.platform === "win32" });
  if (r.status !== 0) { console.error(`Build step failed: ${cmd} ${args.join(" ")}`); process.exit(r.status ?? 1); }
}
console.log("\nBuild complete.");
