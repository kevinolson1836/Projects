/**
 * Turns an export of the project dashboard's "projects" collection into
 * dashboard/projects.json, which the site reads at build time.
 *
 *   node scripts/sync-dashboard.js path/to/export.jsonl
 *
 * This repo and the site are public and the dashboard is not, so:
 *   - projects switched off there (`publish: false`) are left out; the rest are written
 *   - only the fields listed below are copied (private `notes` never are)
 *   - a "Next steps" that is only a note to self ("Confirm status...") is left out
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const STATUSES = ['idea', 'planning', 'building', 'testing', 'paused', 'done'];
const SECTIONS = ['overview', 'goals', 'parts', 'design', 'build', 'challenges', 'results', 'lessons', 'next'];

const NOTE_TO_SELF = /^(confirm|add current)\b/i;

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outFile = path.join(root, 'dashboard', 'projects.json');

const input = process.argv[2];
if (!input) {
  console.error('Usage: node scripts/sync-dashboard.js <export.jsonl>');
  process.exit(1);
}

const text = (v) => (typeof v === 'string' ? v.trim() : '');

// One JSON document per line; anything that is not a document is skipped.
const docs = fs
  .readFileSync(input, 'utf-8')
  .split('\n')
  .filter((line) => line.trim().startsWith('{'))
  .map((line) => JSON.parse(line))
  .filter((doc) => typeof doc.id === 'string' && doc.data);

// An empty export means the read failed. Stop rather than wipe every page.
if (docs.length === 0) {
  console.error('No projects found in the export. Nothing was changed.');
  process.exit(1);
}

const projects = docs
  .filter(({ data }) => data.publish !== false)
  .map(({ id, data }) => {
    if (!/^[a-z0-9-]+$/.test(id)) throw new Error(`Unexpected project id: ${id}`);
    const writeup = {};
    for (const key of SECTIONS) {
      const body = text(data.writeup?.[key]);
      if (key === 'next' && NOTE_TO_SELF.test(body)) continue;
      if (body) writeup[key] = body;
    }
    return {
      id,
      page: text(data.sitePage) || id,
      name: text(data.name) || id,
      summary: text(data.summary),
      status: STATUSES.includes(data.status) ? data.status : 'idea',
      updated: Number.isFinite(data.updated) ? new Date(data.updated).toISOString().slice(0, 10) : '',
      steps: (Array.isArray(data.steps) ? data.steps : [])
        .map((s) => ({ text: text(s?.t), done: s?.done === true }))
        .filter((s) => s.text),
      writeup,
    };
  })
  .sort((a, b) => a.id.localeCompare(b.id));

const seen = new Map();
for (const p of projects) {
  if (seen.has(p.page)) throw new Error(`${p.id} and ${seen.get(p.page)} both use the page "${p.page}"`);
  seen.set(p.page, p.id);
}

const before = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, 'utf-8')) : { projects: [] };
if (JSON.stringify(before.projects) === JSON.stringify(projects)) {
  console.log(`No changes. ${projects.length} of ${docs.length} projects are published.`);
  process.exit(0);
}

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify({ synced: new Date().toISOString(), projects }, null, 2) + '\n');
console.log(`Wrote ${projects.length} of ${docs.length} projects: ${projects.map((p) => p.id).join(', ') || '(none)'}`);
