import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  THEME_COLORS,
  THEME_STORAGE_KEY,
  applyTheme,
  isThemeMode,
  readStoredTheme,
  saveTheme,
} from './theme';

function createMemoryStorage(
  initial: Readonly<Record<string, string>> = {},
): Storage {
  const data = new Map(Object.entries(initial));
  return {
    get length() {
      return data.size;
    },
    clear: () => {
      data.clear();
    },
    getItem: (key) => data.get(key) ?? null,
    key: (index) => Array.from(data.keys())[index] ?? null,
    removeItem: (key) => {
      data.delete(key);
    },
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

describe('theme helpers', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    delete document.documentElement.dataset.theme;
  });

  it('validates known theme modes only', () => {
    expect(isThemeMode('dark')).toBe(true);
    expect(isThemeMode('light')).toBe(true);
    expect(isThemeMode('system')).toBe(false);
    expect(isThemeMode(null)).toBe(false);
    expect(isThemeMode('')).toBe(false);
  });

  it('defaults to dark when nothing or an unknown value is stored', () => {
    expect(readStoredTheme(createMemoryStorage())).toBe('dark');
    expect(
      readStoredTheme(createMemoryStorage({ [THEME_STORAGE_KEY]: 'sepia' })),
    ).toBe('dark');
    expect(
      readStoredTheme(createMemoryStorage({ [THEME_STORAGE_KEY]: 'light' })),
    ).toBe('light');
    expect(
      readStoredTheme(createMemoryStorage({ [THEME_STORAGE_KEY]: 'dark' })),
    ).toBe('dark');
  });

  it('saves and reads the chosen theme', () => {
    const storage = createMemoryStorage();
    saveTheme('light', storage);
    expect(storage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(readStoredTheme(storage)).toBe('light');
    saveTheme('dark', storage);
    expect(readStoredTheme(storage)).toBe('dark');
  });

  it('survives blocked storage without throwing', () => {
    const blocked = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    } as unknown as Storage;

    expect(readStoredTheme(blocked)).toBe('dark');
    expect(() => saveTheme('light', blocked)).not.toThrow();
  });

  it('applies the theme to the document and updates the theme-color meta tag', () => {
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    meta.content = THEME_COLORS.dark;
    document.head.append(meta);

    applyTheme('light');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(meta.content).toBe(THEME_COLORS.light);

    applyTheme('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(meta.content).toBe(THEME_COLORS.dark);

    meta.remove();
    expect(() => applyTheme('light')).not.toThrow();
  });
});
