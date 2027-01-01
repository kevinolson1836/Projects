import { next, rewrite } from '@vercel/edge';
import { slugify } from './src/lib/slug';

/** Pages that moved somewhere other than the slug version of their old name. */
const MOVED: Record<string, string> = {
  '/ideas': '/tracker',
  '/dashboard': '/',
  '/projects/todo': '/',
  '/projects/prism-display': '/projects/reflective-cube',
};

/** New path for an old URL, or null when it has not moved. */
export function redirectPath(pathname: string): string | null {
  let path: string;
  try {
    path = decodeURIComponent(pathname).replace(/(.)\/+$/, '$1');
  } catch {
    return null;
  }
  if (path.startsWith('/work/')) return '/work';

  const project = path.match(/^\/projects\/([^/]+)$/);
  const slug = project && slugify(project[1]);
  const clean = slug ? `/projects/${slug}` : path;
  if (Object.hasOwn(MOVED, clean)) return MOVED[clean];
  return clean !== path ? clean : null;
}

/** The file behind kevinolson.org/install: PowerShell gets its own script, and everything else the shell one. */
export function installScript(userAgent: string): string {
  return /PowerShell/i.test(userAgent) ? '/terminal/install-windows.txt' : '/terminal/install.sh';
}

export default function middleware(request: Request) {
  const url = new URL(request.url);

  if (url.hostname === 'wezterm.kevinolson.org' && url.pathname === '/') {
    return rewrite(new URL('/wezterm.lua', request.url));
  }

  if (url.pathname === '/install') {
    return rewrite(new URL(installScript(request.headers.get('user-agent') ?? ''), request.url), {
      headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
    });
  }

  const target = redirectPath(url.pathname);
  if (target) {
    url.pathname = target;
    return Response.redirect(url.toString(), 308);
  }

  return next();
}
