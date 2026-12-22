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
  getModesFromParentMajor,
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
  getCircleChordBadges,
  getCircleEntries,
  getCircleIndexForPitchClass,
  getCircleKeySelection,
  getCircleKeyStep,
  getCircleStep,
  getKeyInfo,
  getRelativeMinor,
  getRelativeMinorName,
} from './circle';
export type {
  CircleChordBadge,
  CircleDirection,
  CircleEntry,
  CircleKeyInput,
  CircleKeySelection,
  CircleSlot,
  CircleStep,
  KeyInfo,
  KeyRelation,
} from './circle';

export {
  DIATONIC_ROMAN_NUMERALS,
  MINOR_DIATONIC_ROMAN_NUMERALS,
  MINOR_PROGRESSION_DEFINITIONS,
  MINOR_PROGRESSION_IDS,
  PROGRESSION_DEFINITIONS,
  PROGRESSION_IDS,
  getDiatonicChords,
  getMinorKeyCharacteristics,
  getMinorProgression,
  getMinorProgressions,
  getProgression,
  getProgressions,
} from './chords';
export type {
  Chord,
  ChordQuality,
  DegreeNumber,
  KeyQuality,
  MinorKeyCharacteristics,
  MinorProgressionId,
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

export {
  A4_DEFAULT,
  A4_MAX,
  A4_MIN,
  centsBetween,
  clampA4,
  findNearestString,
  getChromaticReading,
  getStringFrequency,
  getStringLabel,
  getStringReading,
  midiToFrequency,
  noteWithOctaveToMidi,
} from './tunings';
export type {
  ChromaticReading,
  StringReading,
  TuningInstrument,
  TuningPreset,
  TuningString,
} from './tunings';
