import type { ReactNode } from 'react';
import type { SectionId } from '../lib/sections';

const ICON_PATHS: Record<SectionId, ReactNode> = {
  circle: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />
    </>
  ),
  lessons: (
    <>
      <rect x="4" y="5" width="16" height="14" rx="2" />
      <path d="M10 9l5 3-5 3z" fill="currentColor" stroke="none" />
    </>
  ),
  modes: (
    <>
      <path d="M5 18v-6M10 18V8M15 18V5M20 18v-7" />
    </>
  ),
  fretboard: (
    <>
      <rect x="3" y="7" width="18" height="10" rx="1.5" />
      <path d="M8 7v10M12 7v10M16 7v10M3 12h18" />
    </>
  ),
  metronome: (
    <>
      <path d="M8 19h8l-3-14h-2L8 19z" />
      <path d="M12 15l4-6" />
    </>
  ),
  tuner: (
    <>
      <path d="M9 4v7a3 3 0 0 0 6 0V4" />
      <path d="M12 14v6" />
      <circle cx="12" cy="20" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
};

export function SectionIcon({ section }: { readonly section: SectionId }) {
  return (
    <svg
      className="nav-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {ICON_PATHS[section]}
    </svg>
  );
}
