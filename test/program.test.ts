import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { parseDepth } from "../src/options.js";
import { buildProgram } from "../src/program.js";
import type { StandupOptions } from "../src/types.js";

function silence(program: ReturnType<typeof buildProgram>): void {
  program.exitOverride();
  program.configureOutput({
    writeOut: () => {},
    writeErr: () => {},
    outputError: () => {},
  });
}

async function parse(args: string[]): Promise<StandupOptions> {
  const handler = vi.fn();
  const program = buildProgram(handler);
  silence(program);
  await program.parseAsync(["node", "git-standup", ...args]);
  return handler.mock.calls[0]?.[0] as StandupOptions;
}

function helpText(): string {
  const program = buildProgram(vi.fn());
  silence(program);
  return program.helpInformation();
}

describe("buildProgram defaults", () => {
  it("resolves defaults when no flags are passed", async () => {
    const options = await parse([]);
    expect(options).toEqual({
      since: "yesterday",
      until: undefined,
      author: undefined,
      allAuthors: false,
      paths: [path.resolve(process.cwd())],
      depth: 2,
      format: "text",
      color: true,
    });
  });
});

describe("buildProgram flag forms", () => {
  it("accepts long forms", async () => {
    const options = await parse([
      "--since",
      "monday",
      "--until",
      "friday",
      "--author",
      "sam",
      "--depth",
      "5",
    ]);
    expect(options.since).toBe("monday");
    expect(options.until).toBe("friday");
    expect(options.author).toBe("sam");
    expect(options.depth).toBe(5);
  });

  it("accepts short forms", async () => {
    const options = await parse(["-s", "monday", "-u", "friday", "-a", "sam", "-d", "5"]);
    expect(options.since).toBe("monday");
    expect(options.until).toBe("friday");
    expect(options.author).toBe("sam");
    expect(options.depth).toBe(5);
  });

  it("clears author when --all-authors is set", async () => {
    const options = await parse(["--all-authors"]);
    expect(options.allAuthors).toBe(true);
    expect(options.author).toBeUndefined();
  });

  it("maps --slack to the slack format", async () => {
    const options = await parse(["--slack"]);
    expect(options.format).toBe("slack");
  });

  it("maps --json to the json format", async () => {
    const options = await parse(["--json"]);
    expect(options.format).toBe("json");
  });

  it("never colors json output, even without --no-color", async () => {
    const options = await parse(["--json"]);
    expect(options.color).toBe(false);
  });

  it("disables color with --no-color", async () => {
    const options = await parse(["--no-color"]);
    expect(options.color).toBe(false);
  });

  it("keeps color on by default for text output", async () => {
    const options = await parse([]);
    expect(options.color).toBe(true);
  });

  it("accepts repeated --path flags and resolves them absolute", async () => {
    const options = await parse(["-p", "./foo", "-p", "./bar"]);
    expect(options.paths).toEqual([
      path.resolve(process.cwd(), "./foo"),
      path.resolve(process.cwd(), "./bar"),
    ]);
  });

  it("dedupes duplicate --path entries", async () => {
    const options = await parse(["-p", "./foo", "-p", "./foo"]);
    expect(options.paths).toEqual([path.resolve(process.cwd(), "./foo")]);
  });
});

describe("buildProgram validation", () => {
  it("rejects a depth below the minimum", () => {
    expect(() => parseDepth("-1")).toThrow();
  });

  it("rejects a depth above the maximum", async () => {
    await expect(parse(["-d", "99"])).rejects.toThrow();
  });

  it("rejects a non-integer depth", async () => {
    await expect(parse(["-d", "1.5"])).rejects.toThrow();
  });

  it("rejects --slack combined with --json", async () => {
    await expect(parse(["--slack", "--json"])).rejects.toThrow();
  });

  it("rejects --author combined with --all-authors", async () => {
    await expect(parse(["--author", "sam", "--all-authors"])).rejects.toThrow();
  });

  it("rejects unknown flags", async () => {
    await expect(parse(["--bogus"])).rejects.toThrow();
  });
});

describe("buildProgram --help", () => {
  it("includes every documented flag", () => {
    const help = helpText();
    const expectedFlags = [
      "-s, --since",
      "-u, --until",
      "-a, --author",
      "-A, --all-authors",
      "-p, --path",
      "-d, --depth",
      "--slack",
      "--json",
      "--no-color",
      "-V, --version",
      "-h, --help",
    ];

    for (const flag of expectedFlags) {
      expect(help).toContain(flag);
    }
  });
});
