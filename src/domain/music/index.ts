export {
  INTERVALS,
  LETTERS,
  NATURAL_PITCH_CLASS,
  accidentalCount,
  formatNote,
  noteFromPitchClass,
  notePitchClass,
  notesEnharmonic,
  notesEqual,
  parseNote,
  transposeByInterval,
  transposeChromatic,
  tryParseNote,
} from './notes';
export type {
  Accidental,
  AccidentalPreference,
  Interval,
  Letter,
  PitchClass,
  SpelledNote,
} from './notes';

export {
  MODE_IDS,
  SCALE_DEFINITIONS,
  SCALE_IDS,
  buildScale,
  buildScaleDetails,
  chooseScaleTonic,
  getBestScaleSpellings,
  getModeAlterations,
  getModeFromParentMajor,
  getModeParentMajor,
  getScaleDefinition,
  getScaleForPitchClass,
  getScaleSpellingOptions,
  isModeId,
} from './scales';
export type {
  BuiltScale,
  ModeDegree,
  ModeFromParentMajor,
  ModeId,
  ScaleDefinition,
  ScaleFamily,
  ScaleId,
  ScaleNote,
  ScaleSpellingOption,
} from './scales';

export { getKeySignature } from './keySignature';
export type { KeySignature, KeySignatureType } from './keySignature';

export {
  CIRCLE_SLOTS,
  getCircleEntries,
  getCircleIndexForPitchClass,
  getCircleStep,
  getKeyInfo,
  getRelativeMinor,
  getRelativeMinorName,
} from './circle';
export type {
  CircleDirection,
  CircleEntry,
  CircleSlot,
  CircleStep,
  KeyInfo,
  KeyRelation,
} from './circle';

export {
  DIATONIC_ROMAN_NUMERALS,
  PROGRESSION_DEFINITIONS,
  PROGRESSION_IDS,
  getDiatonicChords,
  getProgression,
  getProgressions,
} from './chords';
export type {
  Chord,
  ChordQuality,
  DegreeNumber,
  Progression,
  ProgressionDefinition,
  ProgressionId,
} from './chords';

export {
  GUITAR_TUNING,
  MAX_FRET,
  getFretboard,
} from './fretboard';
export type {
  FretPosition,
  Fretboard,
  FretboardString,
  GuitarString,
} from './fretboard';
