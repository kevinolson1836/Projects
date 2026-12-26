import type { APIRoute } from 'astro';
import { loadProjects } from '../lib/projects';

export const GET: APIRoute = ({ site }) => {
  const pages = [
    ...['/', '/devlog', '/tracker', '/work'].map((path) => ({ path, updated: '' })),
    ...loadProjects().map((p) => ({ path: `/projects/${p.slug}`, updated: p.updated })),
  ];
  const urls = pages.map(({ path, updated }) =>
    `  <url><loc>${new URL(path, site)}</loc>${updated ? `<lastmod>${updated}</lastmod>` : ''}</url>`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
