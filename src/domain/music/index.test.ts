import { describe, expect, it } from 'vitest';
import {
  CIRCLE_SLOTS,
  DIATONIC_ROMAN_NUMERALS,
  GUITAR_TUNING,
  INTERVALS,
  LETTERS,
  MAX_FRET,
  MODE_IDS,
  NATURAL_PITCH_CLASS,
  PROGRESSION_DEFINITIONS,
  PROGRESSION_IDS,
  SCALE_DEFINITIONS,
  SCALE_IDS,
  accidentalCount,
  buildScale,
  buildScaleDetails,
  chooseScaleTonic,
  formatNote,
  getBestScaleSpellings,
  getCircleEntries,
  getCircleIndexForPitchClass,
  getCircleStep,
  getDiatonicChords,
  getFretboard,
  getKeyInfo,
  getKeySignature,
  getModeAlterations,
  getModeFromParentMajor,
  getModeParentMajor,
  getProgression,
  getProgressions,
  getRelativeMinor,
  getRelativeMinorName,
  getScaleDefinition,
  getScaleForPitchClass,
  getScaleSpellingOptions,
  isModeId,
  noteFromPitchClass,
  notePitchClass,
  notesEnharmonic,
  notesEqual,
  parseNote,
  transposeByInterval,
  transposeChromatic,
  tryParseNote,
} from './index';

describe('public music API barrel', () => {
  it('exposes the complete core API', () => {
    expect(LETTERS).toHaveLength(7);
    expect(NATURAL_PITCH_CLASS.C).toBe(0);
    expect(SCALE_IDS).toHaveLength(9);
    expect(MODE_IDS).toHaveLength(7);
    expect(SCALE_DEFINITIONS).toHaveLength(9);
    expect(CIRCLE_SLOTS).toHaveLength(12);
    expect(DIATONIC_ROMAN_NUMERALS).toHaveLength(7);
    expect(PROGRESSION_IDS).toHaveLength(4);
    expect(PROGRESSION_DEFINITIONS).toHaveLength(4);
    expect(GUITAR_TUNING).toHaveLength(6);
    expect(MAX_FRET).toBe(15);

    const c = parseNote('C');
    expect(formatNote(c)).toBe('C');
    expect(tryParseNote('C#')).toEqual(parseNote('C#'));
    expect(notePitchClass(c)).toBe(0);
    expect(noteFromPitchClass(0)).toEqual(c);
    expect(notesEqual(c, parseNote('C'))).toBe(true);
    expect(notesEnharmonic(parseNote('C#'), parseNote('Db'))).toBe(true);
    expect(accidentalCount(c)).toBe(0);
    expect(formatNote(transposeByInterval(c, INTERVALS.perfectFifth))).toBe('G');
    expect(formatNote(transposeChromatic(c, 2))).toBe('D');

    expect(isModeId('dorian')).toBe(true);
    expect(getScaleDefinition('dorian').modeDegree).toBe(2);
    expect(buildScale(c, 'dorian')).toHaveLength(7);
    expect(buildScaleDetails(c, 'dorian')).toHaveLength(7);
    expect(getScaleSpellingOptions(0, 'dorian').length).toBeGreaterThan(0);
    expect(getBestScaleSpellings(0, 'dorian').length).toBeGreaterThan(0);
    expect(formatNote(chooseScaleTonic(0, 'dorian'))).toBe('C');
    expect(getScaleForPitchClass(0, 'dorian').notes).toHaveLength(7);
    expect(getModeAlterations('dorian')).toEqual(['b3', 'b7']);
    expect(formatNote(getModeFromParentMajor(c, 'dorian').tonic)).toBe('D');
    expect(formatNote(getModeParentMajor(parseNote('D'), 'dorian'))).toBe('C');

    expect(getKeySignature(c).label).toBe('без знаков');
    expect(getCircleIndexForPitchClass(0)).toBe(0);
    expect(getRelativeMinor(c)).toEqual(parseNote('A'));
    expect(getRelativeMinorName(c)).toBe('Am');
    expect(getKeyInfo(c).dominant).toEqual(parseNote('G'));
    expect(getCircleEntries()[0].major).toEqual(c);
    expect(getCircleStep(c, 'clockwise').relation).toBe('dominant');

    expect(getDiatonicChords(c)).toHaveLength(7);
    expect(getProgression(c, 'I-IV-V').chords).toHaveLength(3);
    expect(getProgressions(c)).toHaveLength(4);

    const board = getFretboard(c, 'ionian');
    expect(board.positions).toHaveLength(96);
  });
});
