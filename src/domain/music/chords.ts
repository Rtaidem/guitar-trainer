import {
  formatNote,
  notePitchClass,
  type SpelledNote,
} from './notes';
import { buildScale } from './scales';

export type ChordQuality = 'major' | 'minor' | 'diminished';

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

export function getDiatonicChords(
  tonicMajor: SpelledNote,
): readonly Chord[] {
  const scale = buildScale(tonicMajor, 'ionian');

  return DIATONIC_ROMAN_NUMERALS.map((romanNumeral, index) => {
    const root = scale[index];
    const third = scale[(index + 2) % scale.length];
    const fifth = scale[(index + 4) % scale.length];
    const quality = determineQuality(root, third, fifth);

    return {
      root,
      quality,
      name: `${formatNote(root)}${QUALITY_SUFFIX[quality]}`,
      romanNumeral,
      notes: [root, third, fifth] as const,
    };
  });
}

export const PROGRESSION_IDS = [
  'I-V-vi-IV',
  'I-IV-V',
  'ii-V-I',
  'I-vi-ii-V',
] as const;

export type ProgressionId = (typeof PROGRESSION_IDS)[number];

export type DegreeNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface ProgressionDefinition {
  readonly id: ProgressionId;
  readonly degrees: readonly DegreeNumber[];
  readonly romanNumerals: readonly string[];
}

export const PROGRESSION_DEFINITIONS: readonly ProgressionDefinition[] = [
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

const PROGRESSION_BY_ID = new Map<ProgressionId, ProgressionDefinition>(
  PROGRESSION_DEFINITIONS.map(
    (definition) => [definition.id, definition] as const,
  ),
);

export interface Progression {
  readonly id: ProgressionId;
  readonly tonic: SpelledNote;
  readonly romanNumerals: readonly string[];
  readonly chords: readonly Chord[];
}

export function getProgression(
  tonicMajor: SpelledNote,
  id: ProgressionId,
): Progression {
  const definition = PROGRESSION_BY_ID.get(id);
  if (!definition) {
    throw new Error(`Unknown progression: ${String(id)}`);
  }

  const diatonic = getDiatonicChords(tonicMajor);

  return {
    id: definition.id,
    tonic: tonicMajor,
    romanNumerals: definition.romanNumerals,
    chords: definition.degrees.map((degree) => diatonic[degree - 1]),
  };
}

export function getProgressions(
  tonicMajor: SpelledNote,
): readonly Progression[] {
  return PROGRESSION_IDS.map((id) => getProgression(tonicMajor, id));
}
