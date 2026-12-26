import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { loadProjects } from './projects';
import { formatDate } from './stats';

const LOG_FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../projects/devlog.yaml');

export interface LogEntry {
  /** YYYY-MM-DD */
  date: string;
  /** "Mar 18, 2026", with a ~ in front if it is an estimate. */
  dateText: string;
  estimated: boolean;
  slug: string;
  title: string;
  text: string;
  /** The "Day N" heading in the project's notes that this entry is about. */
  day?: number;
  href: string;
}

/** Every entry in projects/devlog.yaml, newest first. */
export function loadDevlog(): LogEntry[] {
  if (!fs.existsSync(LOG_FILE)) return [];
  const titles = new Map(loadProjects().map((p) => [p.slug, p.title.trim()]));
  const rows = (yaml.load(fs.readFileSync(LOG_FILE, 'utf-8')) ?? []) as Record<string, any>[];
  const entries: LogEntry[] = [];
  for (const row of rows) {
    const title = titles.get(row.project);
    const text = formatDate(row.date);
    if (!title || !text || !row.text) {
      console.warn(`[devlog] Skipped an entry with an unknown project, a bad date or no text: ${JSON.stringify(row)}`);
      continue;
    }
    entries.push({
      date: new Date(row.date).toISOString().slice(0, 10),
      dateText: row.estimated ? `~${text}` : text,
      estimated: Boolean(row.estimated),
      slug: row.project,
      title,
      text: String(row.text),
      day: row.day,
      href: `/projects/${row.project}${row.day ? `#day-${row.day}` : ''}`,
    });
  }
  return entries.sort((a, b) => b.date.localeCompare(a.date) || (b.day ?? 0) - (a.day ?? 0));
}
