import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DASHBOARD_FILE = path.resolve(__dirname, '../../dashboard/projects.json');

export interface Step {
  text: string;
  done: boolean;
}

export interface WriteupSection {
  heading: string;
  body: string;
}

/** One project from the dashboard, written by scripts/sync-dashboard.js */
export interface DashboardProject {
  id: string;
  /** Slug of the page it belongs to: an existing project's slug, or its own id for a new page. */
  page: string;
  name: string;
  summary: string;
  status: string;
  updated: string;
  steps: Step[];
  writeup: Record<string, string>;
}

const SECTIONS: [string, string][] = [
  ['overview', 'Overview'],
  ['goals', 'Goals'],
  ['parts', 'Parts and hardware'],
  ['design', 'Design decisions'],
  ['build', 'Build log'],
  ['challenges', 'Challenges'],
  ['results', 'Results'],
  ['lessons', 'Lessons learned'],
  ['next', 'Next steps'],
];

export function loadDashboard(): DashboardProject[] {
  if (!fs.existsSync(DASHBOARD_FILE)) return [];
  return JSON.parse(fs.readFileSync(DASHBOARD_FILE, 'utf-8')).projects ?? [];
}

/** Tags for dashboard projects, by page. Kept apart from projects.json, which each sync replaces. */
export function loadTags(): Record<string, string[]> {
  const file = path.resolve(__dirname, '../../dashboard/tags.json');
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf-8')) : {};
}

/** Filled-in write-up sections, in display order. */
export function writeupSections(p: DashboardProject): WriteupSection[] {
  return SECTIONS.filter(([key]) => p.writeup[key]).map(([key, heading]) => ({
    heading,
    body: p.writeup[key],
  }));
}

/** Percent of steps done, or -1 (hidden) when there are no steps to count. */
export function stepProgress(p: DashboardProject): number {
  if (p.status === 'done') return 100;
  if (p.steps.length === 0) return -1;
  return Math.round((100 * p.steps.filter((s) => s.done).length) / p.steps.length);
}
