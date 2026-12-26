import { isActive, linkedImages, type Project } from './projects';

/** "Mar 18, 2026", or an empty string when there is no usable date. YAML dates arrive as Date objects. */
export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return '';
  const d = new Date(date);
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

/** Whole years and months between two dates, such as "3 yr 5 mo". */
export function duration(from: string | Date, to: string | Date = new Date()): string {
  const start = new Date(from);
  const end = new Date(to);
  let months = (end.getUTCFullYear() - start.getUTCFullYear()) * 12 + end.getUTCMonth() - start.getUTCMonth();
  if (end.getUTCDate() < start.getUTCDate()) months--;
  const years = Math.floor(months / 12);
  return [years && `${years} yr`, months % 12 && `${months % 12} mo`].filter(Boolean).join(' ') || 'Under 1 mo';
}

export const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);

/** Average progress of the active projects that track it. */
export function averageProgress(projects: Project[]): number {
  const tracked = projects.filter((p) => isActive(p) && Number(p.progress) >= 0);
  return tracked.length ? Math.round(tracked.reduce((total, p) => total + Number(p.progress), 0) / tracked.length) : 0;
}

export const stepsDone = (p: Project) => p.steps.filter((s) => s.done).length;
export const modelCount = (p: Project) => p.models.filter((name) => !/\.(png|jpe?g|gif|webp|svg)$/i.test(name)).length;
export const imageCount = (p: Project) => p.images.length + linkedImages(p).length;
