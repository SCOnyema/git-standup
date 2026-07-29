import { defineConfig } from "tsup";

export default defineConfig([
  {
    entry: { cli: "src/cli.ts" },
    format: ["esm"],
    platform: "node",
    target: "node18",
    sourcemap: true,
    clean: true,
    treeshake: true,
    dts: false,
  },
  {
    entry: { index: "src/index.ts" },
    format: ["esm"],
    platform: "node",
    target: "node18",
    sourcemap: true,
    clean: false,
    treeshake: true,
    dts: true,
  },
]);
