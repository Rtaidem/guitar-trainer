import {
  formatNote,
  notePitchClass,
  type SpelledNote,
} from './notes';
import { buildScale } from './scales';

export type ChordQuality = 'major' | 'minor' | 'diminished';

/** Quality of a tonal centre: a major key or its parallel natural minor. */
export type KeyQuality = 'major' | 'minor';

export interface Chord {
  readonly root: SpelledNote;
  readonly quality: ChordQuality;
  readonly name: string;
  readonly romanNumeral: string;
  readonly notes: readonly [SpelledNote, SpelledNote, SpelledNote];
}

export const DIATONIC_ROMAN_NUMERALS = [
  'I',
  'ii',
  'iii',
  'IV',
  'V',
  'vi',
  'vii°',
] as const;

export const MINOR_DIATONIC_ROMAN_NUMERALS = [
  'i',
  'ii°',
  'III',
  'iv',
  'v',
  'VI',
  'VII',
] as const;

const QUALITY_SUFFIX: Readonly<Record<ChordQuality, string>> = {
  major: '',
  minor: 'm',
  diminished: 'dim',
};

function intervalInSemitones(from: SpelledNote, to: SpelledNote): number {
  return (notePitchClass(to) - notePitchClass(from) + 12) % 12;
}

function determineQuality(
  root: SpelledNote,
  third: SpelledNote,
  fifth: SpelledNote,
): ChordQuality {
  const thirdInterval = intervalInSemitones(root, third);
  const fifthInterval = intervalInSemitones(root, fifth);

  if (thirdInterval === 4 && fifthInterval === 7) {
    return 'major';
  }
  if (thirdInterval === 3 && fifthInterval === 7) {
    return 'minor';
  }
  if (thirdInterval === 3 && fifthInterval === 6) {
    return 'diminished';
  }

  throw new Error(`Unexpected diatonic triad from ${formatNote(root)}`);
}

/**
 * Builds the seven diatonic triads of the major (Ionian) or natural minor
 * (Aeolian) key with the given tonic. Defaults to major for backward
 * compatibility.
 */
export function getDiatonicChords(
  tonic: SpelledNote,
  quality: KeyQuality = 'major',
): readonly Chord[] {
  const scale = buildScale(tonic, quality === 'minor' ? 'aeolian' : 'ionian');
  const numerals =
    quality === 'minor'
      ? MINOR_DIATONIC_ROMAN_NUMERALS
      : DIATONIC_ROMAN_NUMERALS;

  return numerals.map((romanNumeral, index) => {
    const root = scale[index];
    const third = scale[(index + 2) % scale.length];
    const fifth = scale[(index + 4) % scale.length];
    const chordQuality = determineQuality(root, third, fifth);

    return {
      root,
      quality: chordQuality,
      name: `${formatNote(root)}${QUALITY_SUFFIX[chordQuality]}`,
      romanNumeral,
      notes: [root, third, fifth] as const,
    };
  });
}

export interface MinorKeyCharacteristics {
  readonly characteristicDegree: 'b6';
  readonly characteristicNote: SpelledNote;
  readonly characteristicChord: Chord;
  readonly naturalDominant: Chord;
  readonly harmonicDominantName: string;
}

/**
 * Explains the characteristic natural-minor sixth (b6, VI) and contrasts the
 * natural-minor dominant (v, minor) with the harmonic-minor dominant (V,
 * major). Only root names are returned for the harmonic dominant so keys such
 * as D# minor do not surface double accidentals in the UI.
 */
export function getMinorKeyCharacteristics(
  tonicMinor: SpelledNote,
): MinorKeyCharacteristics {
  const chords = getDiatonicChords(tonicMinor, 'minor');
  const characteristicChord = chords[5];
  const naturalDominant = chords[4];

  return {
    characteristicDegree: 'b6',
    characteristicNote: characteristicChord.root,
    characteristicChord,
    naturalDominant,
    harmonicDominantName: formatNote(naturalDominant.root),
  };
}

export const PROGRESSION_IDS = [
  'I-V-vi-IV',
  'I-IV-V',
  'ii-V-I',
  'I-vi-ii-V',
] as const;

export type ProgressionId = (typeof PROGRESSION_IDS)[number];

export const MINOR_PROGRESSION_IDS = [
  'i-VI-III-VII',
  'i-iv-v',
  'i-VII-VI',
  'i-VI-VII',
] as const;

export type MinorProgressionId = (typeof MINOR_PROGRESSION_IDS)[number];

export type DegreeNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface ProgressionDefinition<TId extends string = ProgressionId> {
  readonly id: TId;
  readonly degrees: readonly DegreeNumber[];
  readonly romanNumerals: readonly string[];
}

export const PROGRESSION_DEFINITIONS: readonly ProgressionDefinition<ProgressionId>[] =
  [
    {
      id: 'I-V-vi-IV',
      degrees: [1, 5, 6, 4],
      romanNumerals: ['I', 'V', 'vi', 'IV'],
    },
    {
      id: 'I-IV-V',
      degrees: [1, 4, 5],
      romanNumerals: ['I', 'IV', 'V'],
    },
    {
      id: 'ii-V-I',
      degrees: [2, 5, 1],
      romanNumerals: ['ii', 'V', 'I'],
    },
    {
      id: 'I-vi-ii-V',
      degrees: [1, 6, 2, 5],
      romanNumerals: ['I', 'vi', 'ii', 'V'],
    },
  ];

export const MINOR_PROGRESSION_DEFINITIONS: readonly ProgressionDefinition<MinorProgressionId>[] =
  [
    {
      id: 'i-VI-III-VII',
      degrees: [1, 6, 3, 7],
      romanNumerals: ['i', 'VI', 'III', 'VII'],
    },
    {
      id: 'i-iv-v',
      degrees: [1, 4, 5],
      romanNumerals: ['i', 'iv', 'v'],
    },
    {
      id: 'i-VII-VI',
      degrees: [1, 7, 6],
      romanNumerals: ['i', 'VII', 'VI'],
    },
    {
      id: 'i-VI-VII',
      degrees: [1, 6, 7],
      romanNumerals: ['i', 'VI', 'VII'],
    },
  ];

const PROGRESSION_BY_ID = new Map<
  ProgressionId,
  ProgressionDefinition<ProgressionId>
>(
  PROGRESSION_DEFINITIONS.map(
    (definition) => [definition.id, definition] as const,
  ),
);

const MINOR_PROGRESSION_BY_ID = new Map<
  MinorProgressionId,
  ProgressionDefinition<MinorProgressionId>
>(
  MINOR_PROGRESSION_DEFINITIONS.map(
    (definition) => [definition.id, definition] as const,
  ),
);

export interface Progression<TId extends string = ProgressionId> {
  readonly id: TId;
  readonly tonic: SpelledNote;
  readonly romanNumerals: readonly string[];
  readonly chords: readonly Chord[];
}

function buildProgression<TId extends string>(
  tonic: SpelledNote,
  definition: ProgressionDefinition<TId>,
  diatonic: readonly Chord[],
): Progression<TId> {
  return {
    id: definition.id,
    tonic,
    romanNumerals: definition.romanNumerals,
    chords: definition.degrees.map((degree) => diatonic[degree - 1]),
  };
}

export function getProgression(
  tonicMajor: SpelledNote,
  id: ProgressionId,
): Progression<ProgressionId> {
  const definition = PROGRESSION_BY_ID.get(id);
  if (!definition) {
    throw new Error(`Unknown progression: ${String(id)}`);
  }

  return buildProgression(
    tonicMajor,
    definition,
    getDiatonicChords(tonicMajor, 'major'),
  );
}

export function getProgressions(
  tonicMajor: SpelledNote,
): readonly Progression<ProgressionId>[] {
  return PROGRESSION_IDS.map((id) => getProgression(tonicMajor, id));
}

/**
 * Progressions of the natural minor (Aeolian) key. The tonal centre is the
 * minor tonic itself (for example, A for i–VI–III–VII → Am–F–C–G).
 */
export function getMinorProgression(
  tonicMinor: SpelledNote,
  id: MinorProgressionId,
): Progression<MinorProgressionId> {
  const definition = MINOR_PROGRESSION_BY_ID.get(id);
  if (!definition) {
    throw new Error(`Unknown minor progression: ${String(id)}`);
  }

  return buildProgression(
    tonicMinor,
    definition,
    getDiatonicChords(tonicMinor, 'minor'),
  );
}

export function getMinorProgressions(
  tonicMinor: SpelledNote,
): readonly Progression<MinorProgressionId>[] {
  return MINOR_PROGRESSION_IDS.map((id) =>
    getMinorProgression(tonicMinor, id),
  );
}
