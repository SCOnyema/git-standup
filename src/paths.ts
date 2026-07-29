import { homedir } from "node:os";
import path from "node:path";

/**
 * Expands a leading `~` to the user's home directory. cmd.exe and PowerShell
 * do not expand `~` themselves, so this handles both `~/foo` and `~\foo`,
 * as well as a bare `~`.
 */
export function expandHome(input: string): string {
  if (input === "~") {
    return homedir();
  }

  if (input.startsWith("~/") || input.startsWith("~\\")) {
    return path.join(homedir(), input.slice(2));
  }

  return input;
}

export function normalizePath(input: string, cwd: string): string {
  return path.resolve(cwd, expandHome(input));
}

export function normalizePaths(inputs: string[], cwd: string): string[] {
  const resolved = inputs.map((input) => normalizePath(input, cwd));

  const caseInsensitive = process.platform === "win32" || process.platform === "darwin";
  const seen = new Set<string>();
  const result: string[] = [];

  for (const candidate of resolved) {
    const key = caseInsensitive ? candidate.toLowerCase() : candidate;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    result.push(candidate);
  }

  return result;
}
