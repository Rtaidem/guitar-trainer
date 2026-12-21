/**
 * Normalizes a deployment base path for Vite, the PWA manifest and Playwright.
 * "/" is the default (root); "guitar-trainer" becomes "/guitar-trainer/".
 */
export function normalizeBasePath(value: string | undefined): string {
  const trimmed = value?.trim() ?? '';
  const path = trimmed === '' ? '/' : trimmed;
  const withLeadingSlash = path.startsWith('/') ? path : `/${path}`;
  return withLeadingSlash.endsWith('/')
    ? withLeadingSlash
    : `${withLeadingSlash}/`;
}
