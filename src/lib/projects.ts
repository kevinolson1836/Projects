import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { loadDashboard, loadTags, stepProgress, writeupSections, type DashboardProject, type Step, type WriteupSection } from './dashboard';
import { slugify } from './slug';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECTS_ROOT = path.resolve(__dirname, '../../projects');

/** Every status, whether from a project.yaml or the dashboard, as one of the dashboard's six. */
export const STAGES = ['idea', 'planning', 'building', 'testing', 'paused', 'done'] as const;
export type Stage = (typeof STAGES)[number];

export interface Project {
  slug: string;
  /** Folder under projects/, which images and models are served by. Empty for dashboard-only projects. */
  dir: string;
  title: string;
  status: string;
  progress: number;
  started: string;
  tags: string[];
  notes: string;
  /** File names in public/images/{dir} and 3d-models. */
  images: string[];
  models: string[];
  /** Place in the home page's featured builds, or 0 when it isn't one. */
  featured: number;
  /** Address of the main picture, or empty. */
  cover: string;
  /** Address of a video that plays over the cover on hover, or empty. */
  coverVideo: string;
  /** The rest comes from the project dashboard, for projects published there. */
  synced: boolean;
  summary: string;
  updated: string;
  steps: Step[];
  writeup: WriteupSection[];
}

const IMAGES_ROOT = path.resolve(__dirname, '../../public/images');
const IMAGE_EXT = /\.(png|jpe?g|gif|webp|svg)$/i;

function listFiles(dir: string): string[] {
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) return [];
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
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

export function stageOf(p: Project): Stage {
  const s = p.status.toLowerCase();
  if ((!p.synced && p.progress === 100) || /^(done|completed?)$/.test(s)) return 'done';
  if (/hold|paused/.test(s)) return 'paused';
  if (/planning/.test(s)) return 'planning';
  if (/testing/.test(s)) return 'testing';
  if (/building|active/.test(s)) return 'building';
  return 'idea';
}

/** Short plain-text description for search results, link previews and cards. */
export function describe(p: Project): string {
  const firstParagraph = p.notes
    .split('\n')
    .filter((line) => !/^\s*(#|!\[|```|$)/.test(line))
    .map((line) => line.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`>]/g, '').replace(/^\s*-\s*/, '').trim())
    .find((line) => line.length > 20);
  const text = p.summary || firstParagraph || `${p.title}, a project from Kevin's Lab.`;
  return text.length > 160 ? `${text.slice(0, 157).replace(/\s+\S*$/, '')}...` : text;
}

/** Whether the project's folder has a pcb folder in it. */
export function hasPcbFiles(p: Project): boolean {
  return p.dir !== '' && fs.existsSync(path.join(PROJECTS_ROOT, p.dir, 'pcb'));
}

/** Size of a file in 3d-models, in MB. */
export function modelSize(p: Project, name: string): number {
  return fs.statSync(path.join(PROJECTS_ROOT, p.dir, '3d-models', name)).size / 1e6;
}

/** Images in the notes that are hosted on other sites, named like files. */
export function linkedImages(p: Project): { name: string; href: string }[] {
  const found = new Map<string, string>();
  for (const [, alt, href] of p.notes.matchAll(/!\[([^\]]*)\]\((https?:\/\/[^)\s]+)/g)) {
    const file = new URL(href).pathname.split('/').pop() ?? '';
    const ext = file.match(/\.\w+$/)?.[0] ?? '';
    // "hexagon desk" says more than most web file names, but "GIF" does not.
    const generic = !alt.trim() || `.${alt.trim().toLowerCase()}` === ext.toLowerCase();
    found.set(href, generic ? file : alt.trim() + ext);
  }
  return [...found].map(([href, name]) => ({ name, href }));
}

export function isActive(p: Project): boolean {
  return ['building', 'testing'].includes(stageOf(p));
}

export function isCompleted(p: Project): boolean {
  return stageOf(p) === 'done';
}

// Tags that say nothing about what a project has in common with another.
const VAGUE_TAGS = ['project', 'maker', 'diy', 'hardware', 'software', 'electronics'];

/** Projects that share the most tags with this one. Rare tags count for more than common ones. */
export function relatedProjects(p: Project, all: Project[], max = 3): { project: Project; shared: string[] }[] {
  const uses = (tag: string) => all.filter((o) => o.tags.includes(tag)).length;
  const weights = new Map(p.tags.filter((t) => !VAGUE_TAGS.includes(t)).map((t) => [t, Math.log(all.length / uses(t))]));
  return all
    .filter((o) => o.slug !== p.slug)
    .map((project) => {
      const shared = project.tags.filter((t) => weights.has(t)).sort((a, b) => weights.get(b)! - weights.get(a)!);
      return { project, shared, points: shared.reduce((total, t) => total + weights.get(t)!, 0) };
    })
    .filter((r) => r.points > 0)
    .sort((a, b) => b.points - a.points)
    .slice(0, max);
}

function getProjectDirs(): string[] {
  if (!fs.existsSync(PROJECTS_ROOT)) {
    return [];
  }
  return fs.readdirSync(PROJECTS_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== 'EXAMPLE' && d.name !== 'work' && d.name !== 'TODO')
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

    // .mtl files only hold colors for the .obj next to them.
    const models = listFiles(modelsDir).filter((name) => !/\.mtl$/i.test(name));
    const images = listFiles(path.join(IMAGES_ROOT, dir)).filter((name) => IMAGE_EXT.test(name));

    projects.push({
      slug: slugify((data.slug as string) ?? dir),
      dir,
      title: (data.title as string) ?? dir,
      status: (data.status as string) ?? 'unknown',
      progress: (data.progress as number) ?? 0,
      started: (data.started as string) ?? '',
      tags: Array.isArray(data.tags) ? (data.tags as string[]) : [],
      notes,
      images,
      models,
      featured: Number(data.featured) || 0,
      cover: images.includes(data.cover as string) ? `/images/${encodeURIComponent(dir)}/${encodeURIComponent(data.cover as string)}` : '',
      coverVideo: listFiles(path.join(IMAGES_ROOT, dir)).includes(data.cover_video as string) ? `/images/${encodeURIComponent(dir)}/${encodeURIComponent(data.cover_video as string)}` : '',
      ...NOT_SYNCED,
      summary: (data.summary as string) ?? '',
    });
  }

  // Published dashboard projects update a matching page, or get a new one.
  for (const d of loadDashboard()) {
    const page = slugify(d.page);
    const i = projects.findIndex((p) => p.slug === page);
    if (i >= 0) {
      projects[i] = applyDashboard(projects[i], d);
    } else {
      const blank = { slug: page, dir: '', title: d.name, status: '', progress: -1, started: '', tags: [], notes: '', images: [], models: [], featured: 0, cover: '', coverVideo: '' };
      projects.push(applyDashboard({ ...blank, ...NOT_SYNCED }, d));
    }
  }

  // One spelling per tag, so "LED" and "led" count as the same one.
  const extraTags = loadTags();
  for (const p of projects) {
    p.tags = [...new Set([...p.tags, ...(extraTags[p.slug] ?? [])].map((tag) => String(tag).trim().toLowerCase()))];
  }

  return projects.sort((a, b) => a.title.localeCompare(b.title));
}

export function getProjectBySlug(slug: string): Project | undefined {
  return loadProjects().find((p) => p.slug === slug);
}