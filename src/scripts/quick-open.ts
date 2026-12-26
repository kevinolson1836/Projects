// Ctrl+P quick open, the command list, and VS Code's keyboard shortcuts.
// Browsers keep Ctrl+W, Ctrl+T, Ctrl+N and Ctrl+Tab for themselves, so those can't be used here.
import { isCollapsed, setCollapsed } from './sidebar';

interface Item {
  label: string;
  detail?: string;
  keys?: string;
  run: () => void;
}

const dialog = document.getElementById('quick-open') as HTMLDialogElement;
const input = document.getElementById('quick-open-input') as HTMLInputElement;
const list = document.getElementById('quick-open-list')!;
const empty = document.getElementById('quick-open-empty')!;
const status = document.getElementById('status-message');
const isMac = /mac|iphone|ipad/i.test(navigator.userAgent);

const go = (href: string) => () => { window.location.href = href; };
const tabLinks = () => [...document.querySelectorAll<HTMLAnchorElement>('#editor-tabs .tab-link')];

const commands: Item[] = [
  { label: 'Go to File...', keys: 'Ctrl+P', run: () => open('') },
  { label: 'Show All Commands', keys: 'F1', run: () => open('>') },
  { label: 'Go to Section on This Page...', keys: 'Ctrl+Shift+O', run: () => open('@') },
  { label: 'Search Projects', keys: 'Ctrl+Shift+F', run: searchProjects },
  { label: 'Show Explorer', keys: 'Ctrl+Shift+E', run: showExplorer },
  { label: 'Toggle Sidebar', keys: 'Ctrl+B', run: () => setCollapsed(!isCollapsed()) },
  { label: 'Close Tab', run: () => document.querySelector<HTMLElement>('.editor-tab.active .tab-close')?.click() },
  { label: 'Close All Tabs', keys: 'Ctrl+K W', run: () => document.getElementById('tabs-close-all')?.click() },
  { label: 'Keyboard Shortcuts', keys: 'Ctrl+K Ctrl+S', run: () => open('?') },
  { label: 'Open Dev Log', run: go('/devlog') },
  { label: 'Open Project Tracker', run: go('/tracker') },
  { label: 'Open Work History', run: go('/work') },
];
const shortcuts: Item[] = [
  ...commands.filter((c) => c.keys),
  { label: 'Go to Tab 1 to 9', keys: 'Alt+1 to 9', run: () => tabLinks()[0]?.click() },
];

function searchProjects() {
  const search = document.getElementById('tracker-search');
  if (search) search.focus();
  else window.location.href = '/tracker#search';
}

function showExplorer() {
  if (document.getElementById('sidebar-panels')?.dataset.active !== 'explorer') {
    window.location.href = '/';
    return;
  }
  setCollapsed(false);
  document.querySelector<HTMLElement>('#panel-explorer a')?.focus();
}

/** Pages, projects, and each project's images and models. */
function allFiles(): Item[] {
  const items: Item[] = [
    { label: 'readme.md', detail: 'Home', run: go('/') },
    { label: 'devlog.md', detail: 'Dev log', run: go('/devlog') },
    { label: 'projects.md', detail: 'Project tracker', run: go('/tracker') },
    { label: 'work.md', detail: 'Work history', run: go('/work') },
  ];
  const files: Item[] = [];
  document.querySelectorAll<HTMLElement>('.tree-project[data-project]').forEach((folder) => {
    const slug = folder.dataset.project!;
    const title = folder.dataset.title || slug;
    items.push({ label: title, detail: `projects/${slug}`, run: go(`/projects/${slug}`) });
    folder.querySelectorAll<HTMLAnchorElement>('a[data-preview]').forEach((link) => {
      files.push({ label: link.textContent!.trim(), detail: title, run: () => link.click() });
    });
  });
  return [...items, ...files];
}

function sections(): Item[] {
  return [...document.querySelectorAll<HTMLElement>('.page-body h1, .page-body h2, .page-body h3')].map((heading) => ({
    label: heading.textContent!.trim(),
    detail: heading.tagName === 'H3' ? 'Subsection' : undefined,
    run: () => heading.scrollIntoView({ block: 'start' }),
  }));
}

/** How well an item matches, or -1. Every word has to match its name or its detail. */
function score(item: Item, words: string[]): number {
  const label = item.label.toLowerCase();
  const detail = item.detail?.toLowerCase() ?? '';
  let total = 0;
  for (const word of words) {
    const at = label.indexOf(word);
    if (at === 0) total += 100;
    else if (at > 0) total += /[a-z0-9]/.test(label[at - 1]) ? 50 : 80;
    else if (detail.includes(word)) total += 30;
    else {
      // Letters in order but not together: "nprt" finds "Nether Portal".
      let i = 0;
      for (const char of label) if (char === word[i]) i++;
      if (word.length < 2 || i < word.length) return -1;
      total += 5;
    }
  }
  return total - label.length / 100;
}

let results: Item[] = [];
let selected = 0;

function find(value: string): Item[] {
  const mode = /^[>@?]/.test(value) ? value[0] : '';
  const words = value.slice(mode.length).toLowerCase().split(/\s+/).filter(Boolean);
  const items = mode === '>' ? commands : mode === '?' ? shortcuts : mode === '@' ? sections() : allFiles();
  if (words.length) {
    return items
      .map((item) => ({ item, points: score(item, words) }))
      .filter((r) => r.points >= 0)
      .sort((a, b) => b.points - a.points)
      .slice(0, 50)
      .map((r) => r.item);
  }
  if (mode) return items;
  // Nothing typed yet: the other open tabs come first.
  const tabs = tabLinks()
    .filter((link) => !link.parentElement!.classList.contains('active'))
    .map((link) => ({ label: link.textContent!.trim(), detail: 'open tab', run: () => link.click() }));
  return [...tabs, ...items].slice(0, 50);
}

function select(index: number) {
  selected = results.length ? (index + results.length) % results.length : 0;
  [...list.children].forEach((row, i) => row.setAttribute('aria-selected', String(i === selected)));
  const row = list.children[selected];
  if (row) {
    input.setAttribute('aria-activedescendant', row.id);
    row.scrollIntoView({ block: 'nearest' });
  } else input.removeAttribute('aria-activedescendant');
}

function choose(item: Item | undefined) {
  if (!item) return;
  dialog.close();
  item.run();
}

const keyText = (keys: string) => (isMac ? keys.replace(/Ctrl/g, 'Cmd').replace(/Alt/g, 'Option') : keys);

function update() {
  results = find(input.value);
  list.replaceChildren(...results.map((item, i) => {
    const row = document.createElement('li');
    row.id = `quick-open-${i}`;
    row.setAttribute('role', 'option');
    const label = document.createElement('span');
    label.className = 'quick-open-label';
    label.textContent = item.label;
    row.append(label);
    if (item.detail) {
      const detail = document.createElement('span');
      detail.className = 'quick-open-detail';
      detail.textContent = item.detail;
      row.append(detail);
    }
    if (item.keys) {
      const keys = document.createElement('kbd');
      keys.textContent = keyText(item.keys);
      row.append(keys);
    }
    row.addEventListener('click', () => choose(item));
    return row;
  }));
  empty.hidden = results.length > 0;
  select(0);
}

function open(prefix: string) {
  (document.getElementById('file-preview') as HTMLDialogElement | null)?.close();
  if (!dialog.open) dialog.showModal();
  input.value = prefix;
  input.focus();
  update();
}

input.addEventListener('input', update);
input.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') select(selected + 1);
  else if (e.key === 'ArrowUp') select(selected - 1);
  else if (e.key === 'Enter' && !e.isComposing) choose(results[selected]);
  else return;
  e.preventDefault();
});
dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
document.getElementById('activity-search')?.addEventListener('click', () => open(''));

// Ctrl+K waits for a second key.
let chordTimer = 0;
function setChord(on: boolean) {
  window.clearTimeout(chordTimer);
  chordTimer = on ? window.setTimeout(() => setChord(false), 4000) : 0;
  if (status) status.textContent = on ? `(${keyText('Ctrl+K')}) was pressed. Waiting for second key...` : '';
}

document.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  const ctrl = (isMac ? e.metaKey : e.ctrlKey) && !e.altKey;
  const run = (action: () => void) => { e.preventDefault(); action(); };

  if (chordTimer) {
    if (['control', 'meta', 'shift', 'alt'].includes(key)) return;
    setChord(false);
    if (key === 's' && ctrl) return run(() => open('?'));
    if (key === 'w' && !ctrl) return run(() => document.getElementById('tabs-close-all')?.click());
    if (key !== 'escape' && !ctrl) return run(() => {});
  }

  if (key === 'f1') return run(() => open('>'));
  if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && /^Digit[1-9]$/.test(e.code)) {
    const tab = tabLinks()[Number(e.code.slice(5)) - 1];
    if (tab) run(() => tab.click());
    return;
  }
  if (!ctrl) return;
  if (e.shiftKey) {
    if (key === 'p') run(() => open('>'));
    else if (key === 'o') run(() => open('@'));
    else if (key === 'e') run(() => { dialog.close(); showExplorer(); });
    else if (key === 'f') run(() => { dialog.close(); searchProjects(); });
  } else if (key === 'p') {
    // Pressed again while open, it moves down the list, like VS Code.
    run(() => (dialog.open && !/^[>@?]/.test(input.value) ? select(selected + 1) : open('')));
  } else if (key === 'b') run(() => setCollapsed(!isCollapsed()));
  else if (key === 'k') run(() => setChord(true));
});
