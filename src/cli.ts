#!/usr/bin/env node
import { buildProgram } from "./program.js";
import { run } from "./run.js";

const program = buildProgram(run);

try {
  await program.parseAsync(process.argv);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exit(1);
}
