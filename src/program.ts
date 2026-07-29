import { Command, Option } from "commander";
import { collectPath, parseDepth, resolveOptions } from "./options.js";
import type { RawOptions, StandupOptions } from "./types.js";
import { getVersion } from "./version.js";

export type Handler = (options: StandupOptions) => void | Promise<void>;

const HELP_EXAMPLES = `
Examples:
  $ git-standup
  $ git-standup --since monday --until friday
  $ git-standup -p ~/code/api -p ~/code/web -d 3
  $ git-standup --all-authors --slack
  $ git-standup --json > standup.json

Notes:
  --since and --until are passed straight through to git, so anything
  git itself understands (e.g. "yesterday", "2 weeks ago", "2026-07-01",
  a commit hash, a tag) works here.
`;

export function buildProgram(handler: Handler): Command {
  const program = new Command();

  program
    .name("git-standup")
    .description("Scan git repos and generate a standup summary of recent commits")
    .version(getVersion(), "-V, --version", "Output the version number")
    .showHelpAfterError();

  program.addOption(
    new Option("-s, --since <when>", "Start of the commit range").default("yesterday"),
  );

  program.addOption(new Option("-u, --until <when>", "End of the commit range (default: now)"));

  const authorOption = new Option(
    "-a, --author <pattern>",
    "Filter commits by author (default: current git user)",
  ).conflicts("allAuthors");

  const allAuthorsOption = new Option(
    "-A, --all-authors",
    "Include commits from every author, not just yours",
  ).conflicts("author");

  program.addOption(authorOption);
  program.addOption(allAuthorsOption);

  program.addOption(
    new Option("-p, --path <dir>", "Directory to scan; repeat to scan multiple directories")
      .argParser(collectPath)
      .default([], "current directory"),
  );

  program.addOption(
    new Option("-d, --depth <n>", "How many directory levels deep to search for repos")
      .argParser(parseDepth)
      .default(2),
  );

  const slackOption = new Option("--slack", "Format output for pasting into Slack").conflicts(
    "json",
  );
  const jsonOption = new Option("--json", "Format output as JSON").conflicts("slack");

  program.addOption(slackOption);
  program.addOption(jsonOption);

  program.option("--no-color", "Disable colored output");

  program.addHelpText("after", HELP_EXAMPLES);

  program.action(async (raw: RawOptions) => {
    const resolved = resolveOptions(raw, process.cwd());
    await handler(resolved);
  });

  return program;
}
