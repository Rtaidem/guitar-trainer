import type {
  MinorProgressionId,
  ProgressionId,
  ScaleId,
  SpelledNote,
} from '../domain/music';

export type LessonId =
  | 'why-circle'
  | 'circle-order'
  | 'find-iv-v-vi'
  | 'build-progressions'
  | 'ii-v-i'
  | 'neighbor-keys'
  | 'circle-to-modes'
  | 'practice-session';

export interface LessonExercise {
  readonly id: string;
  readonly prompt: string;
  readonly answer: string;
  readonly explanation: string;
}

export interface Lesson {
  readonly id: LessonId;
  readonly order: number;
  readonly title: string;
  readonly goal: string;
  readonly explanation: string;
  readonly rule: string;
  readonly circleExample: string;
  readonly exercises: readonly LessonExercise[];
}

export interface ScaleApplication {
  readonly id: string;
  readonly title: string;
  readonly romanNumerals: string;
  readonly chordsInC: string;
  readonly description: string;
}

/**
 * Scale formula (degrees and semitones) is not duplicated here: it is read
 * from SCALE_DEFINITIONS in src/domain/music by the card's scaleId.
 */
export interface ScaleCard {
  readonly id: ScaleId;
  readonly russianName: string;
  readonly englishName: string;
  readonly characteristicDegree: string;
  readonly characteristicDegreeDescription: string;
  readonly sound: string;
  readonly applications: readonly ScaleApplication[];
}

export type GuitarStringNumber = 1 | 2 | 3 | 4 | 5 | 6;

export interface FingeringAnchor {
  readonly string: GuitarStringNumber;
  readonly fretOffset: number;
}

export interface FingeringCell {
  readonly string: GuitarStringNumber;
  readonly fretOffset: number;
  readonly degree: string;
  readonly isTonic: boolean;
}

/**
 * Relative fingering pattern: fretOffset values are relative to the pattern's
 * base fret. The anchor cell carries the tonic and determines the base fret
 * for any tonic pitch class.
 */
export interface FingeringPattern {
  readonly id: string;
  readonly scaleId: ScaleId;
  readonly name: string;
  readonly description: string;
  readonly anchor: FingeringAnchor;
  readonly fretSpan: number;
  readonly cells: readonly FingeringCell[];
}

export interface ResolvedFingeringCell {
  readonly string: GuitarStringNumber;
  readonly stringIndex: number;
  readonly fret: number;
  readonly degree: string;
  readonly isTonic: boolean;
  readonly note: SpelledNote;
  readonly noteName: string;
}

export interface ResolvedFingering {
  readonly patternId: string;
  readonly patternName: string;
  readonly scaleId: ScaleId;
  readonly tonic: SpelledNote;
  readonly baseFret: number;
  readonly minFret: number;
  readonly maxFret: number;
  readonly cells: readonly ResolvedFingeringCell[];
}

export interface ProgressionCatalogEntry {
  readonly id: ProgressionId;
  readonly title: string;
  readonly romanNumerals: readonly string[];
  readonly chordsInC: readonly string[];
  readonly description: string;
  readonly usage: string;
}

export interface MinorProgressionCatalogEntry {
  readonly id: MinorProgressionId;
  readonly title: string;
  readonly romanNumerals: readonly string[];
  /** Example chords in A natural minor. */
  readonly chordsInA: readonly string[];
  readonly description: string;
  readonly usage: string;
}
