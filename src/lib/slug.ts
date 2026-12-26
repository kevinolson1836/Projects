/** "Custom Speaker" -> "custom-speaker". middleware.ts redirects old URLs with the same rule. */
export function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
