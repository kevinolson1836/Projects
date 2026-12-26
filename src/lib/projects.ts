import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { loadDashboard, stepProgress, writeupSections, type DashboardProject, type Step, type WriteupSection } from './dashboard';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECTS_ROOT = path.resolve(__dirname, '../../projects');

export interface Project {
  slug: string;
  title: string;
  status: string;
  progress: number;
  started: string;
  tags: string[];
  notes: string;
  models: string[];
  /** The rest comes from the project dashboard, for projects published there. */
  synced: boolean;
  summary: string;
  updated: string;
  steps: Step[];
  writeup: WriteupSection[];
}

const NOT_SYNCED = { synced: false, summary: '', updated: '', steps: [], writeup: [] };

/** Dashboard status and write-up win; notes, models, tags and start date stay with the folder. */
function applyDashboard(project: Project, d: DashboardProject): Project {
  const progress = stepProgress(d);
  return {
    ...project,
    status: d.status === 'done' ? 'completed' : d.status,
    progress: progress === -1 ? project.progress : progress,
    synced: true,
    summary: d.summary,
    updated: d.updated,
    steps: d.steps,
    writeup: writeupSections(d),
  };
}

export function isActive(p: Project): boolean {
  if (p.synced) return p.status === 'building' || p.status === 'testing';
  return p.status === 'building' && p.progress > 0;
}

export function isCompleted(p: Project): boolean {
  return p.synced ? p.status === 'completed' : p.progress === 100;
}

function getProjectDirs(): string[] {
  if (!fs.existsSync(PROJECTS_ROOT)) {
    return [];
  }
  return fs.readdirSync(PROJECTS_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== 'EXAMPLE' && d.name !== 'work')
    .map((d) => d.name);
}

export function loadProjects(): Project[] {
  const dirs = getProjectDirs();
  const projects: Project[] = [];

  for (const dir of dirs) {
    const projectPath = path.join(PROJECTS_ROOT, dir);
    const yamlPath = path.join(projectPath, 'project.yaml');
    const notesPath = path.join(projectPath, 'notes.md');
    const modelsDir = path.join(projectPath, '3d-models');

    if (!fs.existsSync(yamlPath)) continue;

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

    projects.push({
      slug: (data.slug as string) ?? dir,
      title: (data.title as string) ?? dir,
      status: (data.status as string) ?? 'unknown',
      progress: (data.progress as number) ?? 0,
      started: (data.started as string) ?? '',
      tags: Array.isArray(data.tags) ? (data.tags as string[]) : [],
      notes,
      models,
      ...NOT_SYNCED,
    });
  }

  // Published dashboard projects update a matching page, or get a new one.
  for (const d of loadDashboard()) {
    const i = projects.findIndex((p) => p.slug === d.page);
    if (i >= 0) {
      projects[i] = applyDashboard(projects[i], d);
    } else {
      const blank = { slug: d.page, title: d.name, status: '', progress: -1, started: '', tags: [], notes: '', models: [] };
      projects.push(applyDashboard({ ...blank, ...NOT_SYNCED }, d));
    }
  }

  return projects.sort((a, b) => a.title.localeCompare(b.title));
}

export function getProjectBySlug(slug: string): Project | undefined {
  return loadProjects().find((p) => p.slug === slug);
}