import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { slugify } from './slug';

export interface WorkItem {
  label: string;
  href: string;
}

export interface WorkFolder {
  title: string;
  items: WorkItem[];
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WORK_ROOT = path.resolve(__dirname, '../../projects/work');

export interface Work {
  slug: string;
  title: string;
  status: string;
  progress: number;
  started: string;
  ended: string | null;
  tags: string[];
  notes: string;
  models: string[];
  company: string;
}

export function loadWork(): Work[] {
  if (!fs.existsSync(WORK_ROOT)) return [];

  const yamlPath = path.join(WORK_ROOT, 'project.yaml');
  const notesPath = path.join(WORK_ROOT, 'notes.md');
  const modelsDir = path.join(WORK_ROOT, '3d-models');

  if (!fs.existsSync(yamlPath)) return [];

  const yamlContent = fs.readFileSync(yamlPath, 'utf-8');
  const data = yaml.load(yamlContent) as Record<string, unknown>;

  const notes = fs.existsSync(notesPath)
    ? fs.readFileSync(notesPath, 'utf-8')
    : '';

  const models =
    fs.existsSync(modelsDir) && fs.statSync(modelsDir).isDirectory()
      ? fs
          .readdirSync(modelsDir, { withFileTypes: true })
          .filter((entry) => entry.isFile())
          .map((entry) => entry.name)
      : [];

  return [{
    slug: (data.slug as string) ?? 'work',
    title: (data.title as string) ?? 'Work',
    status: (data.status as string) ?? 'unknown',
    progress: (data.progress as number) ?? 0,
    started: (data.started as string) ?? '',
    ended: (data.ended as string | null) ?? null,
    company: (data.company as string) ?? '',
    tags: Array.isArray(data.tags) ? (data.tags as string[]) : [],
    notes,
    models,
  }];
}

export function getWorkBySlug(slug: string): Work | undefined {
  return loadWork().find((w) => w.slug === slug);
}

/** Main folders shown below WORK in the sidebar. */
export const profileFolders: WorkFolder[] = [
  { title: 'LinkedIn', items: [{ label: 'Profile', href: 'https://www.linkedin.com/in/kevin-olson12/' }] },
  {
    title: 'GitHub',
    items: [
      { label: 'Profile', href: 'https://github.com/kevinolson1836' },
      { label: 'Projects repo', href: 'https://github.com/kevinolson1836/Projects' },
    ],
  },
];

/**
 * Folders inside WORK in the sidebar. Each `## Employer` in the work notes becomes a folder,
 * holding the bold job title on the first line under it.
 */
export function workFolders(): WorkFolder[] {
  const notes = loadWork()[0]?.notes.replace(/\r\n/g, '\n') ?? '';
  return notes.split(/^## /m).slice(1).map((section) => {
    const [title, ...body] = section.split('\n').map((line) => line.trim());
    const role = body.find(Boolean)?.match(/^\*\*(.+?)\*\*/)?.[1] ?? 'Overview';
    return { title, items: [{ label: role, href: `/work#${slugify(title)}` }] };
  });
}
