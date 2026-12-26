const KEY = 'kevins-lab-sidebar-collapsed';
const mobile = window.matchMedia('(max-width: 768px)');

export function isCollapsed(): boolean {
  return document.getElementById('editor-sidebar')?.classList.contains('collapsed') ?? false;
}

export function setCollapsed(collapsed: boolean): void {
  document.getElementById('editor-sidebar')?.classList.toggle('collapsed', collapsed);
  const expandTab = document.getElementById('sidebar-expand-tab');
  if (expandTab) expandTab.hidden = !collapsed;
  // On phones the sidebar always starts closed, so there is nothing to remember.
  if (mobile.matches) return;
  try { localStorage.setItem(KEY, collapsed ? '1' : ''); } catch (_) {}
}

export function isMobile(): boolean {
  return mobile.matches;
}
