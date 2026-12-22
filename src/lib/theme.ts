export type ThemeMode = 'dark' | 'light';

export const THEME_STORAGE_KEY = 'guitar-circle:theme:v1';

export const THEME_COLORS: Readonly<Record<ThemeMode, string>> = {
  dark: '#1a1410',
  light: '#f7f1e7',
};

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'dark' || value === 'light';
}

function getStorage(): Storage | undefined {
  try {
    return typeof window === 'undefined' ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
}

export function readStoredTheme(
  storage: Storage | undefined = getStorage(),
): ThemeMode {
  try {
    const stored = storage?.getItem(THEME_STORAGE_KEY);
    return isThemeMode(stored) ? stored : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveTheme(
  theme: ThemeMode,
  storage: Storage | undefined = getStorage(),
): void {
  try {
    storage?.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    /* Keep the theme in memory if storage is unavailable or blocked. */
  }
}

export function applyTheme(theme: ThemeMode): void {
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"]',
  );
  if (meta) {
    meta.content = THEME_COLORS[theme];
  }
}
