import {
  chooseScaleTonic,
  getBestScaleSpellings,
  notePitchClass,
  notesEqual,
  type AccidentalPreference,
  type PitchClass,
  type ScaleId,
  type SpelledNote,
} from '../domain/music';

export const TONIC_PITCH_CLASSES: readonly PitchClass[] = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
];

/**
 * Keeps an explicit spelling when it is one of the best spellings for the
 * scale; otherwise picks a best enharmonic spelling without double accidentals.
 */
export function resolveTonicForScale(
  tonic: SpelledNote,
  scaleId: ScaleId,
): SpelledNote {
  const pitchClass = notePitchClass(tonic);
  const best = getBestScaleSpellings(pitchClass, scaleId);
  if (best.some((option) => notesEqual(option.tonic, tonic))) {
    return tonic;
  }

  const preference: AccidentalPreference =
    tonic.accidental < 0 ? 'flat' : 'sharp';
  return chooseScaleTonic(pitchClass, scaleId, preference);
}

/** One default tonic per pitch class (sharp spelling wins ties). */
export function getTonicChoices(scaleId: ScaleId): readonly SpelledNote[] {
  return TONIC_PITCH_CLASSES.map((pitchClass) =>
    chooseScaleTonic(pitchClass, scaleId, 'sharp'),
  );
}

/** All best spellings for the tonic's pitch class in the given scale. */
export function getSpellingAlternatives(
  tonic: SpelledNote,
  scaleId: ScaleId,
): readonly SpelledNote[] {
  return getBestScaleSpellings(notePitchClass(tonic), scaleId).map(
    (option) => option.tonic,
  );
}

/** Clicking the active pitch class keeps the current spelling. */
export function selectPitchClassTonic(
  current: SpelledNote,
  pitchClass: PitchClass,
  scaleId: ScaleId,
): SpelledNote {
  if (notePitchClass(current) === pitchClass) {
    return current;
  }
  return chooseScaleTonic(pitchClass, scaleId, 'sharp');
}
