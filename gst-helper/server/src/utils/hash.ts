import { createHash } from "node:crypto";
export const sha256 = (b: Buffer | string): string => createHash("sha256").update(b).digest("hex");
