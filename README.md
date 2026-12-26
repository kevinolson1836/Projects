# Kevin's Lab

A VSCode-style site for browsing engineering projects and build logs. Built with **Astro**.

## Requirements

- **Node.js** >= 18.14.1 (recommended: 20.x or 22.x)
- npm

## Setup

```bash
npm install
```

## Development

```bash
npm run dev
```

Open [http://localhost:4321](http://localhost:4321).

## Build

```bash
npm run build
```

Output in `dist/`.

## Project structure

- **Home** (`/`) – intro, stats, active and completed projects
- **Project tracker** (`/tracker`) – every project with search, stage filters, progress and steps
- **Project pages** (`/projects/[slug]`) – build logs (Markdown) with code highlighting

Add projects by creating folders under `projects/`:

```
projects/
  your-project/
    project.yaml   # slug, title, status, progress, started, tags
    notes.md       # Markdown build log
```

### Projects from the dashboard

The project dashboard in Claude also feeds the site. Every project is included unless **On website** is switched off there. They are saved to `dashboard/projects.json`, and the build turns each one into a page:

- If its page matches a folder's `slug`, the dashboard's status, steps and write-up are added to that page. `notes.md`, images and models stay as they are.
- Otherwise it gets a new page at `/projects/{id}`. Add a folder with the same `slug` later to give it notes, images and models.

`dashboard/projects.json` is generated, so make edits in the dashboard. To refresh it from an export: `node scripts/sync-dashboard.js export.jsonl`. Private projects and notes are left out.

### Embedding images

Images in `notes.md` are supported. Put image files in **`public/images/{project-slug}/`** and reference them with a relative path in Markdown:

```markdown
![PCB layout](./pcb-v1.png)
![Schematic](/images/chessboard/schematic.png)
```

- **Relative path** `./photo.png` is resolved to `/images/{project-slug}/photo.png` (so the file must be in `public/images/{project-slug}/photo.png`).
- **Absolute path** `/images/...` works as-is.

### Work sidebar

The activity bar has three views: **Explorer** (project files), **Work** (work-related links) and **Projects** (the tracker). Work gets a folder for each `## Employer` heading in `projects/work/notes.md`. The LinkedIn and GitHub folders are set in `src/lib/work.ts`.

## Tech

- Astro (static)
- marked + highlight.js (Markdown + syntax highlighting)
- js-yaml (project metadata)
