# git-standup

Scan git repos under one or more directories, find the commits since yesterday (or any custom range), and format them into a standup summary — as plain text, a Slack-friendly block, or JSON.

> **Status: scaffold.** The CLI, flag parsing, and `--help` are fully working. The actual repo-scanning/`git log` logic is not implemented yet — running the command prints the *resolved options* instead of a real report. See [Roadmap](#roadmap).

## Install

Not yet published to npm (the name `git-standup` is already taken by an unrelated package, so this will likely publish under a different name or scope — see [Roadmap](#roadmap)).

For now, clone and link it locally:

```bash
git clone https://github.com/SCOnyema/git-standup.git
cd git-standup
npm install
npm run build
npm link
git-standup --help
```

Or run it straight from source without linking:

```bash
node dist/cli.js --help
```

## Requirements

- Node.js >= 18.17
- git on your `PATH` (once the scan layer lands)

## Usage

```
git-standup [options]
```

### Options

| Flag | Description | Default |
| --- | --- | --- |
| `-s, --since <when>` | Start of the commit range | `yesterday` |
| `-u, --until <when>` | End of the commit range | now |
| `-a, --author <pattern>` | Filter commits by author | current git user |
| `-A, --all-authors` | Include commits from every author, not just yours | — |
| `-p, --path <dir>` | Directory to scan; repeat to scan multiple directories | current directory |
| `-d, --depth <n>` | How many directory levels deep to search for repos (`0`–`10`) | `2` |
| `--slack` | Format output for pasting into Slack | — |
| `--json` | Format output as JSON | — |
| `--no-color` | Disable colored output | color on |
| `-V, --version` | Print the version number | — |
| `-h, --help` | Print help | — |

`--since` and `--until` are passed straight through to `git`, so anything git itself understands works: `"yesterday"`, `"2 weeks ago"`, `"2026-07-01"`, a commit hash, a tag, etc.

`-a/--author` and `-A/--all-authors` are mutually exclusive, as are `--slack` and `--json`.

### Examples

```bash
# Default: your commits since yesterday, in the current directory, 2 levels deep
git-standup

# A custom range
git-standup --since monday --until friday

# Scan multiple directories, 3 levels deep
git-standup -p ~/code/api -p ~/code/web -d 3

# Everyone's commits, formatted for Slack
git-standup --all-authors --slack

# Machine-readable output
git-standup --json > standup.json
```

### JSON output

`--json` always disables color (regardless of `--no-color`) and prints the resolved options as JSON — e.g.:

```bash
$ git-standup --json
{
  "since": "yesterday",
  "allAuthors": false,
  "paths": [
    "/home/sam/code/git-standup"
  ],
  "depth": 2,
  "format": "json",
  "color": false
}
```

(Once the scan layer lands, this will instead be a `StandupReport` containing the discovered repos and their commits — see [`src/types.ts`](src/types.ts).)

## How it's built

- **TypeScript, ESM-only** (`"type": "module"`)
- **[Commander.js](https://github.com/tj/commander.js)** for argument parsing
- **[chalk](https://github.com/chalk/chalk)** for terminal color
- **[tsup](https://tsup.egoist.dev/)** to bundle `src/cli.ts` and `src/index.ts` into `dist/`
- **[Vitest](https://vitest.dev/)** for tests

### Project layout

```
src/
  cli.ts       entry point (#!/usr/bin/env node), wires buildProgram() to run() and parses argv
  program.ts   buildProgram(handler) — defines every flag, conflict rule, and help text
  options.ts   parseDepth, collectPath, and resolveOptions() — normalizes Commander's raw
               options into a clean StandupOptions object (format resolution, author/
               all-authors handling, path dedup, color-vs-json rules)
  paths.ts     Windows-safe path helpers: expandHome (~/ and ~\), normalizePath,
               normalizePaths (case-insensitive dedup on win32/darwin)
  types.ts     OutputFormat, RawOptions, StandupOptions, and the Commit/RepoReport/
               StandupReport shapes the scan layer will produce
  version.ts   reads the version out of package.json at runtime
  run.ts       stub handler — prints resolved options; repo discovery and git log
               parsing will land here
  index.ts     public library re-exports
test/
  program.test.ts   flag parsing, defaults, conflicts, validation, --help contents
  paths.test.ts     expandHome / normalizePath / normalizePaths
```

The CLI's `program.ts` takes its handler as an injected function (`buildProgram(handler)`), so tests can assert on parsed/resolved options without ever running a real scan.

### As a library

The package also exposes a library entry point:

```ts
import { resolveOptions, buildProgram, type StandupOptions } from "git-standup";
```

## Development

```bash
npm install        # install dependencies
npm run dev         # tsup --watch
npm run typecheck   # tsc --noEmit
npm test             # vitest run
npm run test:watch  # vitest, watch mode
npm run build        # bundle to dist/
```

`npm run prepublishOnly` runs `typecheck && test && build` and is wired to run automatically before `npm publish`.

## Roadmap

- [ ] Repo discovery: walk `--path` directories up to `--depth`, find `.git` roots
- [ ] `git log` parsing per repo, filtered by `--since`/`--until`/`--author`
- [ ] Real text/Slack/JSON report rendering (`StandupReport`) in place of the current options dump
- [ ] Resolve `--author`'s default from `git config user.name` when omitted
- [ ] Publish to npm (name TBD — `git-standup` is already taken)

## License

MIT
