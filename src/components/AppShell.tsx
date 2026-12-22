import type { ReactNode } from 'react';
import { SECTIONS, type SectionId } from '../lib/sections';
import type { ThemeMode } from '../lib/theme';
import { PwaInstallButton } from './PwaInstallButton';
import { SectionIcon } from './SectionIcon';
import { ThemeToggle } from './ThemeToggle';

export interface AppShellProps {
  readonly activeSection: SectionId;
  readonly onNavigate: (section: SectionId) => void;
  readonly theme: ThemeMode;
  readonly onToggleTheme: () => void;
  readonly children: ReactNode;
}

export function AppShell({
  activeSection,
  onNavigate,
  theme,
  onToggleTheme,
  children,
}: AppShellProps) {
  const activeSectionLabel =
    SECTIONS.find((section) => section.id === activeSection)?.label ?? '';
  return (
    <div className="app-layout">
      <header className="app-header">
        <div className="app-header__inner">
          <div className="app-brand">
            <span className="app-brand__mark" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                focusable="false"
              >
                <circle cx="12" cy="12" r="9" />
                <circle
                  cx="12"
                  cy="12"
                  r="3"
                  fill="currentColor"
                  stroke="none"
                />
              </svg>
            </span>
            <span className="sr-only">Круг гитариста</span>
            <h1 className="app-bar__title">{activeSectionLabel}</h1>
          </div>
          <div className="app-header__actions">
            <PwaInstallButton />
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          </div>
        </div>
      </header>

      <nav className="app-nav" aria-label="Разделы приложения">
        {SECTIONS.map((section) => {
          const active = section.id === activeSection;
          return (
            <button
              key={section.id}
              type="button"
              className={
                active ? 'nav-item nav-item--active' : 'nav-item'
              }
              aria-label={section.label}
              title={section.label}
              aria-current={active ? 'page' : undefined}
              onClick={() => onNavigate(section.id)}
            >
              <SectionIcon section={section.id} />
            </button>
          );
        })}
      </nav>

      <main id="main-content" className="app-main" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
