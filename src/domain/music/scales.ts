import {
  accidentalCount,
  parseNote,
  transposeByInterval,
  type AccidentalPreference,
  type PitchClass,
  type SpelledNote,
} from './notes';

export const SCALE_IDS = [
  'ionian',
  'dorian',
  'phrygian',
  'lydian',
  'mixolydian',
  'aeolian',
  'locrian',
  'majorPentatonic',
  'minorPentatonic',
] as const;

export type ScaleId = (typeof SCALE_IDS)[number];

export const MODE_IDS = [
  'ionian',
  'dorian',
  'phrygian',
  'lydian',
  'mixolydian',
  'aeolian',
  'locrian',
] as const;

export type ModeId = (typeof MODE_IDS)[number];

export type ModeDegree = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type ScaleFamily = 'mode' | 'pentatonic';

export interface ScaleDefinition {
  readonly id: ScaleId;
  readonly family: ScaleFamily;
  readonly semitones: readonly number[];
  readonly degrees: readonly string[];
  readonly modeDegree: ModeDegree | null;
}

export const SCALE_DEFINITIONS: readonly ScaleDefinition[] = [
  {
    id: 'ionian',
    family: 'mode',
    semitones: [0, 2, 4, 5, 7, 9, 11],
    degrees: ['1', '2', '3', '4', '5', '6', '7'],
    modeDegree: 1,
  },
  {
    id: 'dorian',
    family: 'mode',
    semitones: [0, 2, 3, 5, 7, 9, 10],
    degrees: ['1', '2', 'b3', '4', '5', '6', 'b7'],
    modeDegree: 2,
  },
  {
    id: 'phrygian',
    family: 'mode',
    semitones: [0, 1, 3, 5, 7, 8, 10],
    degrees: ['1', 'b2', 'b3', '4', '5', 'b6', 'b7'],
    modeDegree: 3,
  },
  {
    id: 'lydian',
    family: 'mode',
    semitones: [0, 2, 4, 6, 7, 9, 11],
    degrees: ['1', '2', '3', '#4', '5', '6', '7'],
    modeDegree: 4,
  },
  {
    id: 'mixolydian',
    family: 'mode',
    semitones: [0, 2, 4, 5, 7, 9, 10],
    degrees: ['1', '2', '3', '4', '5', '6', 'b7'],
    modeDegree: 5,
  },
  {
    id: 'aeolian',
    family: 'mode',
    semitones: [0, 2, 3, 5, 7, 8, 10],
    degrees: ['1', '2', 'b3', '4', '5', 'b6', 'b7'],
    modeDegree: 6,
  },
  {
    id: 'locrian',
    family: 'mode',
    semitones: [0, 1, 3, 5, 6, 8, 10],
    degrees: ['1', 'b2', 'b3', '4', 'b5', 'b6', 'b7'],
    modeDegree: 7,
  },
  {
    id: 'majorPentatonic',
    family: 'pentatonic',
    semitones: [0, 2, 4, 7, 9],
    degrees: ['1', '2', '3', '5', '6'],
    modeDegree: null,
  },
  {
    id: 'minorPentatonic',
    family: 'pentatonic',
    semitones: [0, 3, 5, 7, 10],
    degrees: ['1', 'b3', '4', '5', 'b7'],
    modeDegree: null,
  },
];

const SCALE_BY_ID = new Map<ScaleId, ScaleDefinition>(
  SCALE_DEFINITIONS.map((definition) => [definition.id, definition] as const),
);

const IONIAN_SEMITONES: readonly number[] = [
  0, 2, 4, 5, 7, 9, 11,
];

const SPELLING_CANDIDATES: Readonly<Record<PitchClass, readonly SpelledNote[]>> =
  {
    0: [parseNote('C')],
    1: [parseNote('C#'), parseNote('Db')],
    2: [parseNote('D')],
    3: [parseNote('D#'), parseNote('Eb')],
    4: [parseNote('E')],
    5: [parseNote('F')],
    6: [parseNote('F#'), parseNote('Gb')],
    7: [parseNote('G')],
    8: [parseNote('G#'), parseNote('Ab')],
    9: [parseNote('A')],
    10: [parseNote('A#'), parseNote('Bb')],
    11: [parseNote('B')],
  };

export interface ScaleNote {
  readonly note: SpelledNote;
  readonly degree: string;
  readonly semitones: number;
}

export interface ScaleSpellingOption {
  readonly tonic: SpelledNote;
  readonly notes: readonly SpelledNote[];
  readonly accidentalCount: number;
}

export interface BuiltScale {
  readonly tonic: SpelledNote;
  readonly scaleId: ScaleId;
  readonly definition: ScaleDefinition;
  readonly notes: readonly SpelledNote[];
  readonly details: readonly ScaleNote[];
  readonly alternatives: readonly ScaleSpellingOption[];
}

export interface ModeFromParentMajor {
  readonly parentMajor: SpelledNote;
  readonly modeId: ModeId;
  readonly degree: ModeDegree;
  readonly tonic: SpelledNote;
  readonly notes: readonly SpelledNote[];
}

export function isModeId(value: string): value is ModeId {
  return (MODE_IDS as readonly string[]).includes(value);
}

export function getScaleDefinition(scaleId: ScaleId): ScaleDefinition {
  const definition = SCALE_BY_ID.get(scaleId);
  if (!definition) {
    throw new Error(`Unknown scale: ${String(scaleId)}`);
  }
  return definition;
}

function assertModeId(value: unknown): asserts value is ModeId {
  if (typeof value !== 'string' || !isModeId(value)) {
    throw new Error(`Expected a mode identifier, received: ${String(value)}`);
  }
}

function degreeNumber(degree: string): number {
  return Number.parseInt(degree.replace(/[^0-9]/g, ''), 10);
}

function getModeDegree(modeId: ModeId): ModeDegree {
  assertModeId(modeId);
  return (MODE_IDS.indexOf(modeId) + 1) as ModeDegree;
}

export function buildScaleDetails(
  tonic: SpelledNote,
  scaleId: ScaleId,
): readonly ScaleNote[] {
  const definition = getScaleDefinition(scaleId);

  return definition.semitones.map((semitones, index) => {
    const degree = definition.degrees[index];
    const note = transposeByInterval(tonic, {
      letterSteps: degreeNumber(degree) - 1,
      semitones,
    });
    return { note, degree, semitones };
  });
}

export function buildScale(
  tonic: SpelledNote,
  scaleId: ScaleId,
): readonly SpelledNote[] {
  return buildScaleDetails(tonic, scaleId).map((detail) => detail.note);
}

export function getScaleSpellingOptions(
  pitchClass: PitchClass,
  scaleId: ScaleId,
): readonly ScaleSpellingOption[] {
  const options: ScaleSpellingOption[] = [];

  for (const tonic of SPELLING_CANDIDATES[pitchClass]) {
    const notes = buildScale(tonic, scaleId);
    const hasDoubleAccidental = notes.some(
      (note) => accidentalCount(note) > 1,
    );
    if (hasDoubleAccidental) {
      continue;
    }

    const totalAccidentals = notes.reduce(
      (sum, note) => sum + accidentalCount(note),
      0,
    );
    options.push({
      tonic,
      notes,
      accidentalCount: totalAccidentals,
    });
  }

  return options.sort((a, b) => a.accidentalCount - b.accidentalCount);
}

export function getBestScaleSpellings(
  pitchClass: PitchClass,
  scaleId: ScaleId,
): readonly ScaleSpellingOption[] {
  const options = getScaleSpellingOptions(pitchClass, scaleId);
  const minimum = options[0].accidentalCount;
  return options.filter((option) => option.accidentalCount === minimum);
}

export function chooseScaleTonic(
  pitchClass: PitchClass,
  scaleId: ScaleId,
  preference: AccidentalPreference = 'sharp',
): SpelledNote {
  const best = getBestScaleSpellings(pitchClass, scaleId);
  const ordered = [...best].sort((a, b) =>
    preference === 'flat'
      ? a.tonic.accidental - b.tonic.accidental
      : b.tonic.accidental - a.tonic.accidental,
  );
  return ordered[0].tonic;
}

export function getScaleForPitchClass(
  pitchClass: PitchClass,
  scaleId: ScaleId,
  preference: AccidentalPreference = 'sharp',
): BuiltScale {
  const definition = getScaleDefinition(scaleId);
  const tonic = chooseScaleTonic(pitchClass, scaleId, preference);
  const details = buildScaleDetails(tonic, scaleId);

  return {
    tonic,
    scaleId,
    definition,
    notes: details.map((detail) => detail.note),
    details,
    alternatives: getBestScaleSpellings(pitchClass, scaleId),
  };
}

export function getModeFromParentMajor(
  parentMajor: SpelledNote,
  modeId: ModeId,
): ModeFromParentMajor {
  const degree = getModeDegree(modeId);

  const parentNotes = buildScale(parentMajor, 'ionian');
  const startIndex = degree - 1;
  const notes = [
    ...parentNotes.slice(startIndex),
    ...parentNotes.slice(0, startIndex),
  ];

  return {
    parentMajor,
    modeId,
    degree,
    tonic: notes[0],
    notes,
  };
}

export function getModesFromParentMajor(
  parentMajor: SpelledNote,
): readonly ModeFromParentMajor[] {
  return MODE_IDS.map((modeId) => getModeFromParentMajor(parentMajor, modeId));
}

export function getModeParentMajor(
  modeTonic: SpelledNote,
  modeId: ModeId,
): SpelledNote {
  const degree = getModeDegree(modeId);
  const semitones = IONIAN_SEMITONES[degree - 1];
  return transposeByInterval(modeTonic, {
    letterSteps: -(degree - 1),
    semitones: -semitones,
  });
}

export function getModeAlterations(modeId: ModeId): readonly string[] {
  assertModeId(modeId);
  const definition = getScaleDefinition(modeId);
  const ionian = getScaleDefinition('ionian');

  return definition.degrees.filter(
    (degree, index) => index > 0 && degree !== ionian.degrees[index],
  );
}
