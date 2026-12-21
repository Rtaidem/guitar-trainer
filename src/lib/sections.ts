export const SECTIONS = [
  { id: 'circle', label: 'Круг' },
  { id: 'lessons', label: 'Как играть' },
  { id: 'modes', label: 'Лады' },
  { id: 'fretboard', label: 'Гриф' },
  { id: 'metronome', label: 'Метроном' },
] as const;

export type SectionId = (typeof SECTIONS)[number]['id'];

export type PlaceholderSectionId = 'modes' | 'fretboard' | 'metronome';

export const SECTION_TITLES: Readonly<Record<SectionId, string>> = {
  circle: 'Круг',
  lessons: 'Как играть',
  modes: 'Лады',
  fretboard: 'Гриф',
  metronome: 'Метроном',
};

export const PLACEHOLDER_STAGES: Readonly<Record<PlaceholderSectionId, number>> = {
  modes: 4,
  fretboard: 4,
  metronome: 5,
};
