import {
  GUITAR_TUNING,
  MAX_FRET,
  formatNote,
  getFretboard,
  notePitchClass,
  type ScaleId,
  type SpelledNote,
} from '../domain/music';
import type {
  FingeringPattern,
  ResolvedFingering,
  ResolvedFingeringCell,
} from './types';

function mod(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor;
}

export const FINGERING_PATTERNS: readonly FingeringPattern[] = [
  {
    id: 'ionian-position-1',
    scaleId: 'ionian',
    name: 'Позиция 1: тоника на 6-й струне',
    description:
      'Компактный бокс в трёх ладах от тоники на 6-й струне: все семь ступеней ионийского лада на шести струнах.',
    anchor: { string: 6, fretOffset: 0 },
    fretSpan: 3,
    cells: [
      { string: 6, fretOffset: 0, degree: '1', isTonic: true },
      { string: 6, fretOffset: 2, degree: '2', isTonic: false },
      { string: 5, fretOffset: 0, degree: '4', isTonic: false },
      { string: 5, fretOffset: 2, degree: '5', isTonic: false },
      { string: 4, fretOffset: 1, degree: '7', isTonic: false },
      { string: 4, fretOffset: 2, degree: '1', isTonic: true },
      { string: 3, fretOffset: 1, degree: '3', isTonic: false },
      { string: 3, fretOffset: 2, degree: '4', isTonic: false },
      { string: 2, fretOffset: 0, degree: '5', isTonic: false },
      { string: 2, fretOffset: 2, degree: '6', isTonic: false },
      { string: 1, fretOffset: 0, degree: '1', isTonic: true },
      { string: 1, fretOffset: 2, degree: '2', isTonic: false },
    ],
  },
  {
    id: 'dorian-position-1',
    scaleId: 'dorian',
    name: 'Позиция 1: тоника на 6-й струне',
    description:
      'Четырёхладовый бокс от тоники на 6-й струне с характерной натуральной шестой ступенью.',
    anchor: { string: 6, fretOffset: 0 },
    fretSpan: 4,
    cells: [
      { string: 6, fretOffset: 0, degree: '1', isTonic: true },
      { string: 6, fretOffset: 2, degree: '2', isTonic: false },
      { string: 6, fretOffset: 3, degree: 'b3', isTonic: false },
      { string: 5, fretOffset: 0, degree: '4', isTonic: false },
      { string: 5, fretOffset: 2, degree: '5', isTonic: false },
      { string: 4, fretOffset: 0, degree: 'b7', isTonic: false },
      { string: 4, fretOffset: 2, degree: '1', isTonic: true },
      { string: 3, fretOffset: 0, degree: 'b3', isTonic: false },
      { string: 3, fretOffset: 2, degree: '4', isTonic: false },
      { string: 2, fretOffset: 0, degree: '5', isTonic: false },
      { string: 2, fretOffset: 2, degree: '6', isTonic: false },
      { string: 2, fretOffset: 3, degree: 'b7', isTonic: false },
      { string: 1, fretOffset: 0, degree: '1', isTonic: true },
      { string: 1, fretOffset: 2, degree: '2', isTonic: false },
      { string: 1, fretOffset: 3, degree: 'b3', isTonic: false },
    ],
  },
  {
    id: 'phrygian-position-1',
    scaleId: 'phrygian',
    name: 'Позиция 1: тоника на 6-й струне',
    description:
      'Четырёхладовый бокс от тоники на 6-й струне с малой второй ступенью рядом с тоникой.',
    anchor: { string: 6, fretOffset: 0 },
    fretSpan: 4,
    cells: [
      { string: 6, fretOffset: 0, degree: '1', isTonic: true },
      { string: 6, fretOffset: 1, degree: 'b2', isTonic: false },
      { string: 6, fretOffset: 3, degree: 'b3', isTonic: false },
      { string: 5, fretOffset: 0, degree: '4', isTonic: false },
      { string: 5, fretOffset: 2, degree: '5', isTonic: false },
      { string: 5, fretOffset: 3, degree: 'b6', isTonic: false },
      { string: 4, fretOffset: 0, degree: 'b7', isTonic: false },
      { string: 4, fretOffset: 2, degree: '1', isTonic: true },
      { string: 4, fretOffset: 3, degree: 'b2', isTonic: false },
      { string: 3, fretOffset: 0, degree: 'b3', isTonic: false },
      { string: 3, fretOffset: 2, degree: '4', isTonic: false },
      { string: 2, fretOffset: 0, degree: '5', isTonic: false },
      { string: 2, fretOffset: 1, degree: 'b6', isTonic: false },
      { string: 2, fretOffset: 3, degree: 'b7', isTonic: false },
      { string: 1, fretOffset: 0, degree: '1', isTonic: true },
      { string: 1, fretOffset: 1, degree: 'b2', isTonic: false },
      { string: 1, fretOffset: 3, degree: 'b3', isTonic: false },
    ],
  },
  {
    id: 'lydian-position-1',
    scaleId: 'lydian',
    name: 'Позиция 1: тоника на 6-й струне',
    description:
      'Четырёхладовый бокс от тоники на 6-й струне с повышенной четвёртой ступенью.',
    anchor: { string: 6, fretOffset: 0 },
    fretSpan: 4,
    cells: [
      { string: 6, fretOffset: 0, degree: '1', isTonic: true },
      { string: 6, fretOffset: 2, degree: '2', isTonic: false },
      { string: 5, fretOffset: 1, degree: '#4', isTonic: false },
      { string: 5, fretOffset: 2, degree: '5', isTonic: false },
      { string: 4, fretOffset: 1, degree: '7', isTonic: false },
      { string: 4, fretOffset: 2, degree: '1', isTonic: true },
      { string: 3, fretOffset: 1, degree: '3', isTonic: false },
      { string: 3, fretOffset: 3, degree: '#4', isTonic: false },
      { string: 2, fretOffset: 0, degree: '5', isTonic: false },
      { string: 2, fretOffset: 2, degree: '6', isTonic: false },
      { string: 1, fretOffset: 0, degree: '1', isTonic: true },
      { string: 1, fretOffset: 2, degree: '2', isTonic: false },
    ],
  },
  {
    id: 'mixolydian-position-1',
    scaleId: 'mixolydian',
    name: 'Позиция 1: тоника на 6-й струне',
    description:
      'Четырёхладовый бокс от тоники на 6-й струне с малой седьмой ступенью.',
    anchor: { string: 6, fretOffset: 0 },
    fretSpan: 4,
    cells: [
      { string: 6, fretOffset: 0, degree: '1', isTonic: true },
      { string: 6, fretOffset: 2, degree: '2', isTonic: false },
      { string: 5, fretOffset: 0, degree: '4', isTonic: false },
      { string: 5, fretOffset: 2, degree: '5', isTonic: false },
      { string: 4, fretOffset: 0, degree: 'b7', isTonic: false },
      { string: 4, fretOffset: 2, degree: '1', isTonic: true },
      { string: 3, fretOffset: 1, degree: '3', isTonic: false },
      { string: 3, fretOffset: 2, degree: '4', isTonic: false },
      { string: 2, fretOffset: 0, degree: '5', isTonic: false },
      { string: 2, fretOffset: 2, degree: '6', isTonic: false },
      { string: 2, fretOffset: 3, degree: 'b7', isTonic: false },
      { string: 1, fretOffset: 0, degree: '1', isTonic: true },
      { string: 1, fretOffset: 2, degree: '2', isTonic: false },
    ],
  },
  {
    id: 'aeolian-position-1',
    scaleId: 'aeolian',
    name: 'Позиция 1: тоника на 6-й струне',
    description:
      'Четырёхладовый бокс натурального минора от тоники на 6-й струне.',
    anchor: { string: 6, fretOffset: 0 },
    fretSpan: 4,
    cells: [
      { string: 6, fretOffset: 0, degree: '1', isTonic: true },
      { string: 6, fretOffset: 2, degree: '2', isTonic: false },
      { string: 6, fretOffset: 3, degree: 'b3', isTonic: false },
      { string: 5, fretOffset: 0, degree: '4', isTonic: false },
      { string: 5, fretOffset: 2, degree: '5', isTonic: false },
      { string: 5, fretOffset: 3, degree: 'b6', isTonic: false },
      { string: 4, fretOffset: 0, degree: 'b7', isTonic: false },
      { string: 4, fretOffset: 2, degree: '1', isTonic: true },
      { string: 3, fretOffset: 0, degree: 'b3', isTonic: false },
      { string: 3, fretOffset: 2, degree: '4', isTonic: false },
      { string: 2, fretOffset: 0, degree: '5', isTonic: false },
      { string: 2, fretOffset: 1, degree: 'b6', isTonic: false },
      { string: 2, fretOffset: 3, degree: 'b7', isTonic: false },
      { string: 1, fretOffset: 0, degree: '1', isTonic: true },
      { string: 1, fretOffset: 2, degree: '2', isTonic: false },
      { string: 1, fretOffset: 3, degree: 'b3', isTonic: false },
    ],
  },
  {
    id: 'locrian-position-1',
    scaleId: 'locrian',
    name: 'Позиция 1: тоника на 6-й струне',
    description:
      'Четырёхладовый бокс от тоники на 6-й струне с понижённой пятой ступенью.',
    anchor: { string: 6, fretOffset: 0 },
    fretSpan: 4,
    cells: [
      { string: 6, fretOffset: 0, degree: '1', isTonic: true },
      { string: 6, fretOffset: 1, degree: 'b2', isTonic: false },
      { string: 6, fretOffset: 3, degree: 'b3', isTonic: false },
      { string: 5, fretOffset: 0, degree: '4', isTonic: false },
      { string: 5, fretOffset: 1, degree: 'b5', isTonic: false },
      { string: 5, fretOffset: 3, degree: 'b6', isTonic: false },
      { string: 4, fretOffset: 0, degree: 'b7', isTonic: false },
      { string: 4, fretOffset: 2, degree: '1', isTonic: true },
      { string: 4, fretOffset: 3, degree: 'b2', isTonic: false },
      { string: 3, fretOffset: 0, degree: 'b3', isTonic: false },
      { string: 3, fretOffset: 2, degree: '4', isTonic: false },
      { string: 3, fretOffset: 3, degree: 'b5', isTonic: false },
      { string: 2, fretOffset: 1, degree: 'b6', isTonic: false },
      { string: 2, fretOffset: 3, degree: 'b7', isTonic: false },
      { string: 1, fretOffset: 0, degree: '1', isTonic: true },
      { string: 1, fretOffset: 1, degree: 'b2', isTonic: false },
      { string: 1, fretOffset: 3, degree: 'b3', isTonic: false },
    ],
  },
  {
    id: 'major-pentatonic-box-1',
    scaleId: 'majorPentatonic',
    name: 'Бокс 1: тоника на 5-й струне',
    description:
      'Распространённый бокс мажорной пентатоники с тоникой на 5-й струне; охватывает четыре лада.',
    anchor: { string: 5, fretOffset: 1 },
    fretSpan: 4,
    cells: [
      { string: 6, fretOffset: 1, degree: '5', isTonic: false },
      { string: 6, fretOffset: 3, degree: '6', isTonic: false },
      { string: 5, fretOffset: 1, degree: '1', isTonic: true },
      { string: 5, fretOffset: 3, degree: '2', isTonic: false },
      { string: 4, fretOffset: 0, degree: '3', isTonic: false },
      { string: 4, fretOffset: 3, degree: '5', isTonic: false },
      { string: 3, fretOffset: 0, degree: '6', isTonic: false },
      { string: 3, fretOffset: 3, degree: '1', isTonic: true },
      { string: 2, fretOffset: 1, degree: '2', isTonic: false },
      { string: 2, fretOffset: 3, degree: '3', isTonic: false },
      { string: 1, fretOffset: 1, degree: '5', isTonic: false },
      { string: 1, fretOffset: 3, degree: '6', isTonic: false },
    ],
  },
  {
    id: 'major-pentatonic-box-2',
    scaleId: 'majorPentatonic',
    name: 'Бокс 2: тоника на 6-й струне',
    description:
      'Следующий бокс мажорной пентатоники с тоникой на верхнем ладу бокса на 6-й струне.',
    anchor: { string: 6, fretOffset: 3 },
    fretSpan: 4,
    cells: [
      { string: 6, fretOffset: 0, degree: '6', isTonic: false },
      { string: 6, fretOffset: 3, degree: '1', isTonic: true },
      { string: 5, fretOffset: 0, degree: '2', isTonic: false },
      { string: 5, fretOffset: 2, degree: '3', isTonic: false },
      { string: 4, fretOffset: 0, degree: '5', isTonic: false },
      { string: 4, fretOffset: 2, degree: '6', isTonic: false },
      { string: 3, fretOffset: 0, degree: '1', isTonic: true },
      { string: 3, fretOffset: 2, degree: '2', isTonic: false },
      { string: 2, fretOffset: 0, degree: '3', isTonic: false },
      { string: 2, fretOffset: 3, degree: '5', isTonic: false },
      { string: 1, fretOffset: 0, degree: '6', isTonic: false },
      { string: 1, fretOffset: 3, degree: '1', isTonic: true },
    ],
  },
  {
    id: 'minor-pentatonic-box-1',
    scaleId: 'minorPentatonic',
    name: 'Бокс 1: тоника на 6-й струне',
    description:
      'Классический первый бокс минорной пентатоники: тоника на 6-й струне, четыре лада.',
    anchor: { string: 6, fretOffset: 0 },
    fretSpan: 4,
    cells: [
      { string: 6, fretOffset: 0, degree: '1', isTonic: true },
      { string: 6, fretOffset: 3, degree: 'b3', isTonic: false },
      { string: 5, fretOffset: 0, degree: '4', isTonic: false },
      { string: 5, fretOffset: 2, degree: '5', isTonic: false },
      { string: 4, fretOffset: 0, degree: 'b7', isTonic: false },
      { string: 4, fretOffset: 2, degree: '1', isTonic: true },
      { string: 3, fretOffset: 0, degree: 'b3', isTonic: false },
      { string: 3, fretOffset: 2, degree: '4', isTonic: false },
      { string: 2, fretOffset: 0, degree: '5', isTonic: false },
      { string: 2, fretOffset: 3, degree: 'b7', isTonic: false },
      { string: 1, fretOffset: 0, degree: '1', isTonic: true },
      { string: 1, fretOffset: 3, degree: 'b3', isTonic: false },
    ],
  },
  {
    id: 'minor-pentatonic-box-2',
    scaleId: 'minorPentatonic',
    name: 'Бокс 2: тоника на 4-й струне',
    description:
      'Второй бокс минорной пентатоники со смещением на два лада вверх; тоника на 4-й струне.',
    anchor: { string: 4, fretOffset: 0 },
    fretSpan: 4,
    cells: [
      { string: 6, fretOffset: 1, degree: 'b3', isTonic: false },
      { string: 6, fretOffset: 3, degree: '4', isTonic: false },
      { string: 5, fretOffset: 0, degree: '5', isTonic: false },
      { string: 5, fretOffset: 3, degree: 'b7', isTonic: false },
      { string: 4, fretOffset: 0, degree: '1', isTonic: true },
      { string: 4, fretOffset: 3, degree: 'b3', isTonic: false },
      { string: 3, fretOffset: 0, degree: '4', isTonic: false },
      { string: 3, fretOffset: 2, degree: '5', isTonic: false },
      { string: 2, fretOffset: 1, degree: 'b7', isTonic: false },
      { string: 2, fretOffset: 3, degree: '1', isTonic: true },
      { string: 1, fretOffset: 1, degree: 'b3', isTonic: false },
      { string: 1, fretOffset: 3, degree: '4', isTonic: false },
    ],
  },
];

export function getFingeringsForScale(
  scaleId: ScaleId,
): readonly FingeringPattern[] {
  return FINGERING_PATTERNS.filter((pattern) => pattern.scaleId === scaleId);
}

export function resolveFingering(
  pattern: FingeringPattern,
  tonic: SpelledNote,
): ResolvedFingering {
  const anchorString = GUITAR_TUNING[6 - pattern.anchor.string];
  const tonicPitchClass = notePitchClass(tonic);
  const baseFret = mod(
    tonicPitchClass -
      notePitchClass(anchorString.openNote) -
      pattern.anchor.fretOffset,
    12,
  );

  const fretboard = getFretboard(tonic, pattern.scaleId);

  const cells: ResolvedFingeringCell[] = pattern.cells.map((cell) => {
    const fret = baseFret + cell.fretOffset;
    if (fret < 0 || fret > MAX_FRET) {
      throw new Error(
        `Fingering ${pattern.id} does not fit frets 0-${MAX_FRET} for ${formatNote(tonic)}`,
      );
    }

    const stringIndex = 6 - cell.string;
    const position = fretboard.strings[stringIndex].positions[fret];

    return {
      string: cell.string,
      stringIndex,
      fret,
      degree: cell.degree,
      isTonic: cell.isTonic,
      note: position.note,
      noteName: formatNote(position.note),
    };
  });

  const frets = cells.map((cell) => cell.fret);

  return {
    patternId: pattern.id,
    patternName: pattern.name,
    scaleId: pattern.scaleId,
    tonic,
    baseFret,
    minFret: Math.min(...frets),
    maxFret: Math.max(...frets),
    cells,
  };
}

export function resolveFingeringsForScale(
  tonic: SpelledNote,
  scaleId: ScaleId,
): readonly ResolvedFingering[] {
  return getFingeringsForScale(scaleId).map((pattern) =>
    resolveFingering(pattern, tonic),
  );
}
