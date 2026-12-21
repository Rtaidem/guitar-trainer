import { describe, expect, it } from 'vitest';
import {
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
  type PitchClass,
} from './notes';

describe('note spelling model', () => {
  it('defines the seven natural letters in order and their pitch classes', () => {
    expect(LETTERS).toEqual(['C', 'D', 'E', 'F', 'G', 'A', 'B']);
    expect(NATURAL_PITCH_CLASS).toEqual({
      C: 0,
      D: 2,
      E: 4,
      F: 5,
      G: 7,
      A: 9,
      B: 11,
    });
  });

  it.each([
    ['C', { letter: 'C', accidental: 0 }],
    ['C#', { letter: 'C', accidental: 1 }],
    ['Db', { letter: 'D', accidental: -1 }],
    ['F##', { letter: 'F', accidental: 2 }],
    ['Bbb', { letter: 'B', accidental: -2 }],
    [' C# ', { letter: 'C', accidental: 1 }],
    ['F♯', { letter: 'F', accidental: 1 }],
    ['B♭', { letter: 'B', accidental: -1 }],
  ] as const)('parses %j', (input, expected) => {
    expect(parseNote(input)).toEqual(expected);
  });

  it.each([
    '',
    ' ',
    'H',
    'c',
    'C#b',
    'Cb#',
    'C###',
    'Bbbb',
    'C#4',
    'Cx',
    '1',
  ])('rejects invalid note spelling %j', (input) => {
    expect(() => parseNote(input)).toThrow();
    expect(tryParseNote(input)).toBeNull();
  });

  it('rejects non-string input at runtime', () => {
    expect(() => parseNote(null as unknown as string)).toThrow(/string/i);
    expect(tryParseNote(42 as unknown as string)).toBeNull();
  });

  it('returns the parsed note from tryParseNote for valid input', () => {
    expect(tryParseNote('Gb')).toEqual({ letter: 'G', accidental: -1 });
  });

  it.each([
    [{ letter: 'C', accidental: 0 }, 'C'],
    [{ letter: 'C', accidental: 1 }, 'C#'],
    [{ letter: 'D', accidental: -1 }, 'Db'],
    [{ letter: 'F', accidental: 2 }, 'F##'],
    [{ letter: 'B', accidental: -2 }, 'Bbb'],
  ] as const)('formats %j as %s', (note, expected) => {
    expect(formatNote(note)).toBe(expected);
    expect(formatNote(parseNote(expected))).toBe(expected);
  });

  it.each([
    ['C', 0],
    ['C#', 1],
    ['Db', 1],
    ['D', 2],
    ['E', 4],
    ['F', 5],
    ['F##', 7],
    ['G', 7],
    ['B', 11],
    ['B#', 0],
    ['Cb', 11],
    ['Bbb', 9],
  ] as const)('computes the pitch class of %s as %i', (input, expected) => {
    expect(notePitchClass(parseNote(input))).toBe(expected);
  });

  it('distinguishes exact spelling from enharmonic equivalence', () => {
    const cSharp = parseNote('C#');
    const dFlat = parseNote('Db');
    const fDoubleSharp = parseNote('F##');
    const g = parseNote('G');

    expect(notesEqual(cSharp, dFlat)).toBe(false);
    expect(notesEqual(dFlat, parseNote('Db'))).toBe(true);
    expect(notesEqual(cSharp, cSharp)).toBe(true);
    expect(notesEnharmonic(cSharp, dFlat)).toBe(true);
    expect(notesEnharmonic(parseNote('B#'), parseNote('C'))).toBe(true);
    expect(notesEnharmonic(fDoubleSharp, g)).toBe(true);
    expect(notesEnharmonic(parseNote('C'), parseNote('D'))).toBe(false);
  });

  it('counts accidentals by magnitude', () => {
    expect(accidentalCount(parseNote('C'))).toBe(0);
    expect(accidentalCount(parseNote('C#'))).toBe(1);
    expect(accidentalCount(parseNote('Bb'))).toBe(1);
    expect(accidentalCount(parseNote('F##'))).toBe(2);
  });

  it('spells every pitch class with the requested accidental preference', () => {
    const naturalNotes = [
      [0, 'C'],
      [2, 'D'],
      [4, 'E'],
      [5, 'F'],
      [7, 'G'],
      [9, 'A'],
      [11, 'B'],
    ] as const;
    for (const [pc, name] of naturalNotes) {
      expect(formatNote(noteFromPitchClass(pc as PitchClass, 'sharp'))).toBe(name);
      expect(formatNote(noteFromPitchClass(pc as PitchClass, 'flat'))).toBe(name);
    }

    const sharpNotes = ['C#', 'D#', 'F#', 'G#', 'A#'];
    const flatNotes = ['Db', 'Eb', 'Gb', 'Ab', 'Bb'];
    const blackPitchClasses = [1, 3, 6, 8, 10] as const;
    blackPitchClasses.forEach((pc, index) => {
      expect(formatNote(noteFromPitchClass(pc, 'sharp'))).toBe(sharpNotes[index]);
      expect(formatNote(noteFromPitchClass(pc, 'flat'))).toBe(flatNotes[index]);
    });
  });
});

describe('intervals and transposition', () => {
  it('exposes named intervals with letter steps and semitones', () => {
    expect(INTERVALS.unison).toEqual({ letterSteps: 0, semitones: 0 });
    expect(INTERVALS.minorSecond).toEqual({ letterSteps: 1, semitones: 1 });
    expect(INTERVALS.majorSecond).toEqual({ letterSteps: 1, semitones: 2 });
    expect(INTERVALS.minorThird).toEqual({ letterSteps: 2, semitones: 3 });
    expect(INTERVALS.majorThird).toEqual({ letterSteps: 2, semitones: 4 });
    expect(INTERVALS.perfectFourth).toEqual({ letterSteps: 3, semitones: 5 });
    expect(INTERVALS.diminishedFifth).toEqual({ letterSteps: 4, semitones: 6 });
    expect(INTERVALS.perfectFifth).toEqual({ letterSteps: 4, semitones: 7 });
    expect(INTERVALS.minorSixth).toEqual({ letterSteps: 5, semitones: 8 });
    expect(INTERVALS.majorSixth).toEqual({ letterSteps: 5, semitones: 9 });
    expect(INTERVALS.minorSeventh).toEqual({ letterSteps: 6, semitones: 10 });
    expect(INTERVALS.majorSeventh).toEqual({ letterSteps: 6, semitones: 11 });
    expect(INTERVALS.octave).toEqual({ letterSteps: 7, semitones: 12 });
  });

  it.each([
    ['C', 'perfectFifth', 'G'],
    ['G', 'perfectFifth', 'D'],
    ['B', 'perfectFifth', 'F#'],
    ['F#', 'perfectFifth', 'C#'],
    ['Gb', 'perfectFifth', 'Db'],
    ['Db', 'perfectFifth', 'Ab'],
    ['Ab', 'perfectFifth', 'Eb'],
    ['Eb', 'perfectFifth', 'Bb'],
    ['Bb', 'perfectFifth', 'F'],
    ['F', 'perfectFifth', 'C'],
    ['C', 'perfectFourth', 'F'],
    ['F', 'perfectFourth', 'Bb'],
    ['Gb', 'perfectFourth', 'Cb'],
    ['B', 'perfectFourth', 'E'],
    ['F#', 'perfectFourth', 'B'],
    ['Db', 'perfectFourth', 'Gb'],
    ['C', 'majorThird', 'E'],
    ['C', 'minorThird', 'Eb'],
    ['C#', 'minorThird', 'E'],
    ['Cb', 'majorThird', 'Eb'],
    ['B', 'diminishedFifth', 'F'],
    ['C', 'diminishedFifth', 'Gb'],
    ['C', 'majorSixth', 'A'],
    ['F#', 'majorSixth', 'D#'],
    ['Gb', 'majorSixth', 'Eb'],
    ['Db', 'majorSixth', 'Bb'],
    ['C', 'majorSeventh', 'B'],
    ['C', 'octave', 'C'],
    ['C', 'unison', 'C'],
  ] as const)(
    'transposes %s by %s to %s preserving spelling',
    (note, interval, expected) => {
      const result = transposeByInterval(
        parseNote(note),
        INTERVALS[interval],
      );
      expect(formatNote(result)).toBe(expected);
    },
  );

  it('supports descending intervals and explicit double accidentals', () => {
    expect(
      formatNote(
        transposeByInterval(parseNote('C'), {
          letterSteps: -4,
          semitones: -7,
        }),
      ),
    ).toBe('F');
    expect(
      formatNote(
        transposeByInterval(parseNote('C'), {
          letterSteps: -2,
          semitones: -4,
        }),
      ),
    ).toBe('Ab');
    expect(
      formatNote(transposeByInterval(parseNote('C##'), INTERVALS.majorThird)),
    ).toBe('E##');
    expect(
      formatNote(transposeByInterval(parseNote('B#'), INTERVALS.perfectFifth)),
    ).toBe('F##');
  });

  it('rejects interval transposition requiring more than a double accidental', () => {
    expect(() =>
      transposeByInterval(parseNote('B##'), INTERVALS.majorThird),
    ).toThrow(/accidental/i);
  });

  it.each([
    ['C', 2, undefined, 'D'],
    ['C', 1, undefined, 'C#'],
    ['C', 1, 'flat', 'Db'],
    ['C', -2, undefined, 'A#'],
    ['C', -2, 'flat', 'Bb'],
    ['C#', 1, undefined, 'D'],
    ['Db', 1, undefined, 'D'],
    ['Bb', 2, undefined, 'C'],
    ['Bb', -2, undefined, 'Ab'],
    ['F#', 2, undefined, 'G#'],
    ['Cb', 1, undefined, 'C'],
    ['G#', -1, undefined, 'G'],
    ['Ab', -1, undefined, 'G'],
  ] as const)(
    'transposes %s chromatically by %i semitones (preference %s) to %s',
    (note, semitones, preference, expected) => {
      const result = transposeChromatic(
        parseNote(note),
        semitones,
        preference,
      );
      expect(formatNote(result)).toBe(expected);
    },
  );
});
