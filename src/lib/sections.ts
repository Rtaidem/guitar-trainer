export const SECTIONS = [
  { id: 'tuner', label: 'Тюнер' },
  { id: 'circle', label: 'Круг' },
  { id: 'modes', label: 'Лады' },
  { id: 'fretboard', label: 'Гриф' },
  { id: 'metronome', label: 'Метроном' },
  { id: 'lessons', label: 'Как играть' },
] as const;

export type SectionId = (typeof SECTIONS)[number]['id'];
