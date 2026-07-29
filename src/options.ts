import { InvalidArgumentError } from "commander";
import { normalizePaths } from "./paths.js";
import type { OutputFormat, RawOptions, StandupOptions } from "./types.js";

const MIN_DEPTH = 0;
const MAX_DEPTH = 10;

export function parseDepth(value: string): number {
  const parsed = Number(value);

  if (!Number.isInteger(parsed)) {
    throw new InvalidArgumentError("Depth must be an integer.");
  }

  if (parsed < MIN_DEPTH || parsed > MAX_DEPTH) {
    throw new InvalidArgumentError(`Depth must be between ${MIN_DEPTH} and ${MAX_DEPTH}.`);
  }

  return parsed;
}

export function collectPath(value: string, previous: string[]): string[] {
  return [...previous, value];
}

export function resolveOptions(raw: RawOptions, cwd: string): StandupOptions {
  const allAuthors = raw.allAuthors ?? false;
  const format = resolveFormat(raw);
  const paths = normalizePaths(raw.path.length > 0 ? raw.path : [cwd], cwd);
  const color = format === "json" ? false : raw.color ?? true;

  return {
    since: raw.since,
    until: raw.until,
    author: allAuthors ? undefined : raw.author,
    allAuthors,
    paths,
    depth: raw.depth,
    format,
    color,
  };
}

function resolveFormat(raw: RawOptions): OutputFormat {
  if (raw.slack) {
    return "slack";
  }
  if (raw.json) {
    return "json";
  }
  return "text";
}
