export const SECTIONS = [
  { id: 'circle', label: 'Круг' },
  { id: 'lessons', label: 'Как играть' },
  { id: 'modes', label: 'Лады' },
  { id: 'fretboard', label: 'Гриф' },
  { id: 'metronome', label: 'Метроном' },
  { id: 'tuner', label: 'Тюнер' },
] as const;

export type SectionId = (typeof SECTIONS)[number]['id'];
