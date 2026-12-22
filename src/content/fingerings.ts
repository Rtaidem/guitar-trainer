import {
  GUITAR_TUNING,
  MAX_FRET,
  MODE_IDS,
  formatNote,
  getFretboard,
  getScaleDefinition,
  notePitchClass,
  type PitchClass,
  type ScaleId,
  type SpelledNote,
} from '../domain/music';
import type {
  FingeringCell,
  FingeringPattern,
  GuitarStringNumber,
  ResolvedFingering,
  ResolvedFingeringCell,
} from './types';

function mod(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor;
}

const MODE_POSITION_ONE_PATTERNS: readonly FingeringPattern[] = [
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
];

const ANCHOR_STRINGS: readonly GuitarStringNumber[] = [6, 5, 4, 3, 2];
const WINDOW_SIZE = 5;
const STRING_ORDINAL: Readonly<Record<GuitarStringNumber, string>> = {
  6: '6-й',
  5: '5-й',
  4: '4-й',
  3: '3-й',
  2: '2-й',
  1: '1-й',
};

function openPitchClassForString(stringNumber: GuitarStringNumber): PitchClass {
  const string = GUITAR_TUNING.find((item) => item.number === stringNumber);
  if (!string) {
    throw new Error(`Unknown guitar string: ${stringNumber}`);
  }
  return notePitchClass(string.openNote);
}

interface WindowPatternOptions {
  readonly id: string;
  readonly scaleId: ScaleId;
  readonly name: string;
  readonly description: string;
  readonly anchorString: GuitarStringNumber;
}

/**
 * Builds a five-fret window starting at the tonic on the anchor string.
 * Fret offsets 0..4 fit frets 0..15 for every tonic because the resolver's
 * base fret is always within 0..11.
 */
function createWindowPattern(options: WindowPatternOptions): FingeringPattern {
  const definition = getScaleDefinition(options.scaleId);
  const degreeBySemitone = new Map<number, string>(
    definition.semitones.map((semitone, index) => [
      semitone,
      definition.degrees[index],
    ]),
  );
  const anchorPitchClass = openPitchClassForString(options.anchorString);
  const cells: FingeringCell[] = [];

  for (const stringNumber of [6, 5, 4, 3, 2, 1] as const) {
    const openPitchClass = openPitchClassForString(stringNumber);
    for (let fretOffset = 0; fretOffset < WINDOW_SIZE; fretOffset += 1) {
      const relativePitch = mod(
        openPitchClass - anchorPitchClass + fretOffset,
        12,
      );
      const degree = degreeBySemitone.get(relativePitch);
      if (degree !== undefined) {
        cells.push({
          string: stringNumber,
          fretOffset,
          degree,
          isTonic: relativePitch === 0,
        });
      }
    }
  }

  return {
    id: options.id,
    scaleId: options.scaleId,
    name: options.name,
    description: options.description,
    anchor: { string: options.anchorString, fretOffset: 0 },
    fretSpan: Math.max(...cells.map((cell) => cell.fretOffset)) + 1,
    cells,
  };
}

const MODE_POSITION_TWO_PATTERNS: readonly FingeringPattern[] = MODE_IDS.map(
  (modeId) =>
    createWindowPattern({
      id: `${modeId}-position-2`,
      scaleId: modeId,
      name: 'Позиция 2: тоника на 5-й струне',
      description:
        'Пятиладовый бокс от тоники на 5-й струне: все ступени лада на шести струнах. Удобно, когда позиция от 6-й струны уходит слишком высоко.',
      anchorString: 5,
    }),
);

function createPentatonicBoxes(
  scaleId: 'majorPentatonic' | 'minorPentatonic',
): readonly FingeringPattern[] {
  const prefix =
    scaleId === 'majorPentatonic' ? 'major-pentatonic' : 'minor-pentatonic';
  const russianName =
    scaleId === 'majorPentatonic' ? 'мажорной' : 'минорной';

  return ANCHOR_STRINGS.map((anchorString, index) =>
    createWindowPattern({
      id: `${prefix}-box-${index + 1}`,
      scaleId,
      name: `Бокс ${index + 1}: тоника на ${STRING_ORDINAL[anchorString]} струне`,
      description: `Бокс ${russianName} пентатоники: все пять ступеней в пяти ладах от тоники на ${STRING_ORDINAL[anchorString]} струне.`,
      anchorString,
    }),
  );
}

export const FINGERING_PATTERNS: readonly FingeringPattern[] = [
  ...MODE_IDS.flatMap((modeId) => {
    const first = MODE_POSITION_ONE_PATTERNS.find(
      (pattern) => pattern.scaleId === modeId,
    );
    const second = MODE_POSITION_TWO_PATTERNS.find(
      (pattern) => pattern.scaleId === modeId,
    );
    if (!first || !second) {
      throw new Error(`Missing fingering positions for ${modeId}`);
    }
    return [first, second];
  }),
  ...createPentatonicBoxes('majorPentatonic'),
  ...createPentatonicBoxes('minorPentatonic'),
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
