import { homedir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { expandHome, normalizePath, normalizePaths } from "../src/paths.js";

function withPlatform(platform: NodeJS.Platform, fn: () => void): void {
  const original = Object.getOwnPropertyDescriptor(process, "platform")!;
  Object.defineProperty(process, "platform", { value: platform });
  try {
    fn();
  } finally {
    Object.defineProperty(process, "platform", original);
  }
}

describe("expandHome", () => {
  it("expands ~/ to the home directory", () => {
    expect(expandHome("~/code/project")).toBe(path.join(homedir(), "code/project"));
  });

  it("expands ~\\ to the home directory", () => {
    expect(expandHome("~\\code\\project")).toBe(path.join(homedir(), "code\\project"));
  });

  it("expands a bare ~ to the home directory", () => {
    expect(expandHome("~")).toBe(homedir());
  });

  it("leaves paths without a leading ~ untouched", () => {
    expect(expandHome("./relative/path")).toBe("./relative/path");
    expect(expandHome("/absolute/path")).toBe("/absolute/path");
  });

  it("does not expand a ~ that is not at the start", () => {
    expect(expandHome("/foo/~bar")).toBe("/foo/~bar");
  });
});

describe("normalizePath", () => {
  it("resolves a relative path against cwd", () => {
    const cwd = path.resolve("/tmp/workdir");
    expect(normalizePath("./sub", cwd)).toBe(path.resolve(cwd, "./sub"));
  });

  it("expands ~ before resolving", () => {
    const cwd = path.resolve("/tmp/workdir");
    expect(normalizePath("~/code", cwd)).toBe(path.resolve(path.join(homedir(), "code")));
  });

  it("leaves an already-absolute path resolved as-is", () => {
    const cwd = path.resolve("/tmp/workdir");
    const abs = path.resolve("/already/absolute");
    expect(normalizePath(abs, cwd)).toBe(abs);
  });
});

describe("normalizePaths", () => {
  const cwd = path.resolve("/tmp/workdir");

  afterEach(() => {
    // no-op, withPlatform restores platform itself
  });

  it("dedupes identical paths", () => {
    const result = normalizePaths(["./a", "./a"], cwd);
    expect(result).toEqual([path.resolve(cwd, "./a")]);
  });

  it("dedupes case-insensitively on win32", () => {
    withPlatform("win32", () => {
      const result = normalizePaths(["./A", "./a"], cwd);
      expect(result).toHaveLength(1);
    });
  });

  it("dedupes case-insensitively on darwin", () => {
    withPlatform("darwin", () => {
      const result = normalizePaths(["./A", "./a"], cwd);
      expect(result).toHaveLength(1);
    });
  });

  it("does not dedupe case-differing paths on linux", () => {
    withPlatform("linux", () => {
      const result = normalizePaths(["./A", "./a"], cwd);
      expect(result).toHaveLength(2);
    });
  });

  it("preserves first-seen order", () => {
    const result = normalizePaths(["./b", "./a", "./b"], cwd);
    expect(result).toEqual([path.resolve(cwd, "./b"), path.resolve(cwd, "./a")]);
  });
});
