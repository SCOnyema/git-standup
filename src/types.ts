export type OutputFormat = "text" | "slack" | "json";

export interface RawOptions {
  since: string;
  until?: string;
  author?: string;
  allAuthors?: boolean;
  path: string[];
  depth: number;
  slack?: boolean;
  json?: boolean;
  color?: boolean;
}

export interface StandupOptions {
  since: string;
  until?: string;
  author?: string;
  allAuthors: boolean;
  paths: string[];
  depth: number;
  format: OutputFormat;
  color: boolean;
}

export interface Commit {
  hash: string;
  author: string;
  date: string;
  subject: string;
  body?: string;
}

export interface RepoReport {
  repoPath: string;
  commits: Commit[];
}

export interface StandupReport {
  generatedAt: string;
  options: StandupOptions;
  repos: RepoReport[];
}
