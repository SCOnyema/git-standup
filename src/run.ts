import chalk from "chalk";
import type { StandupOptions } from "./types.js";

export function run(options: StandupOptions): void {
  if (!options.color) {
    chalk.level = 0;
  }

  if (options.format === "json") {
    console.log(JSON.stringify(options, null, 2));
    return;
  }

  console.log(chalk.bold("git-standup"));
  console.log(`  range:   ${options.since} -> ${options.until ?? "now"}`);
  console.log(`  author:  ${options.allAuthors ? "all authors" : options.author ?? "(current git user)"}`);
  console.log(`  paths:   ${options.paths.join(", ")}`);
  console.log(`  depth:   ${options.depth}`);
  console.log(`  format:  ${options.format}`);

  // Repo discovery and git log parsing land here.
}
