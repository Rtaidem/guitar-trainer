import { useCallback, useLayoutEffect, useState } from 'react';
import {
  applyTheme,
  readStoredTheme,
  saveTheme,
  type ThemeMode,
} from './theme';

export interface ThemeControls {
  readonly theme: ThemeMode;
  readonly toggleTheme: () => void;
}

export function useTheme(): ThemeControls {
  const [theme, setTheme] = useState<ThemeMode>(() => readStoredTheme());

  useLayoutEffect(() => {
    applyTheme(theme);
    saveTheme(theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  }, []);

  return { theme, toggleTheme };
}
