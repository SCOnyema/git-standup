import { readFileSync } from "node:fs";

const FALLBACK_VERSION = "0.0.0";

export function getVersion(): string {
  try {
    const url = new URL("../package.json", import.meta.url);
    const raw = readFileSync(url, "utf8");
    const pkg = JSON.parse(raw) as { version?: string };
    return pkg.version ?? FALLBACK_VERSION;
  } catch {
    return FALLBACK_VERSION;
  }
}
