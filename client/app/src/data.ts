/*
 * Where the app's data comes from, and runtime checks for it. With VITE_API_URL set the app
 * reads the API; without it, the same data from static JSON, so the site works with no server.
 */
import type { LogEntry, Project } from '../../../shared/types.ts';

export const API_URL: string | undefined = import.meta.env.VITE_API_URL || undefined;

export const PROJECTS_URL = API_URL ? `${API_URL}/api/projects` : `${import.meta.env.BASE_URL}data/projects.json`;
export const LOG_URL = API_URL ? `${API_URL}/api/log` : `${import.meta.env.BASE_URL}data/learning-log.json`;

// A path inside public/ (e.g. "images/a.svg") with the site's base path, which Vite doesn't add in JSX
export const assetUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`;

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

function isProject(value: unknown): value is Project {
  if (typeof value !== 'object' || value === null) return false;
  const p = value as Record<string, unknown>;
  return (
    ['id', 'title', 'kind', 'summary', 'repo'].every((key) => typeof p[key] === 'string') &&
    isStringArray(p.tags) &&
    isStringArray(p.tech) &&
    isStringArray(p.highlights)
  );
}

export const isProjectList = (value: unknown): value is Project[] => Array.isArray(value) && value.every(isProject);

const DATE_PATTERN = /^\d{4}-\d{2}(-\d{2})?$/; // "2025-05" or "2025-05-12"

function isLogEntry(value: unknown): value is LogEntry {
  if (typeof value !== 'object' || value === null) return false;
  const e = value as Record<string, unknown>;
  const link = e.link as Record<string, unknown> | undefined;
  return (
    ['id', 'title', 'note'].every((key) => typeof e[key] === 'string') &&
    typeof e.date === 'string' && DATE_PATTERN.test(e.date) &&
    isStringArray(e.tags) &&
    (link === undefined || (typeof link.label === 'string' && typeof link.href === 'string'))
  );
}

export const isLogList = (value: unknown): value is LogEntry[] => Array.isArray(value) && value.every(isLogEntry);

// Every tag across the items, most used first (ties keep their first-seen order)
export function tagsByUse(items: { tags: string[] }[]): string[] {
  const counts = new Map<string, number>();
  items.flatMap((item) => item.tags).forEach((tag) => counts.set(tag, (counts.get(tag) ?? 0) + 1));
  return [...counts.keys()].sort((a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0));
}

// GitHub REST API (public, no token: 60 requests per hour per visitor)

// The fields used from GET https://api.github.com/repos/{owner}/{repo}
interface RepoStats {
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  language: string | null;
  pushed_at: string;
}

export const repoStatsUrl = (repo: string) => `https://api.github.com/repos/${repo}`;

export function isRepoStats(value: unknown): value is RepoStats {
  if (typeof value !== 'object' || value === null) return false;
  const r = value as Record<string, unknown>;
  return (
    typeof r.stargazers_count === 'number' &&
    typeof r.forks_count === 'number' &&
    typeof r.open_issues_count === 'number' &&
    (typeof r.language === 'string' || r.language === null) &&
    typeof r.pushed_at === 'string'
  );
}
