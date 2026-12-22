import type { ThemeMode } from '../lib/theme';
import { Button } from './ui/Button';

export interface ThemeToggleProps {
  readonly theme: ThemeMode;
  readonly onToggle: () => void;
}

export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
  const label =
    nextTheme === 'light' ? 'Включить светлую тему' : 'Включить тёмную тему';
  const visibleLabel = nextTheme === 'light' ? 'Светлая' : 'Тёмная';

  return (
    <Button
      variant="secondary"
      className="theme-toggle"
      aria-label={label}
      title={label}
      onClick={onToggle}
    >
      {nextTheme === 'light' ? (
        <svg
          className="theme-toggle__icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
          focusable="false"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      ) : (
        <svg
          className="theme-toggle__icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
        </svg>
      )}
      <span className="theme-toggle__label">{visibleLabel}</span>
    </Button>
  );
}
