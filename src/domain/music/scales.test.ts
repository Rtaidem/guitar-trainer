import { describe, expect, it } from 'vitest';
import {
  accidentalCount,
  formatNote,
  notePitchClass,
  notesEnharmonic,
  notesEqual,
  parseNote,
  type PitchClass,
  type SpelledNote,
} from './notes';
import {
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
  getModesFromParentMajor,
  getScaleDefinition,
  getScaleForPitchClass,
  getScaleSpellingOptions,
  isModeId,
  type ScaleId,
} from './scales';

function names(notes: readonly SpelledNote[]): string[] {
  return notes.map(formatNote);
}

describe('scale definitions', () => {
  it('contains exactly seven modes and two pentatonic scales in canonical order', () => {
    expect(SCALE_IDS).toEqual([
      'ionian',
      'dorian',
      'phrygian',
      'lydian',
      'mixolydian',
      'aeolian',
      'locrian',
      'majorPentatonic',
      'minorPentatonic',
    ]);
    expect(MODE_IDS).toEqual([
      'ionian',
      'dorian',
      'phrygian',
      'lydian',
      'mixolydian',
      'aeolian',
      'locrian',
    ]);
    expect(SCALE_DEFINITIONS).toHaveLength(9);
  });

  it.each([
    ['ionian', 'mode', [0, 2, 4, 5, 7, 9, 11], ['1', '2', '3', '4', '5', '6', '7'], 1],
    ['dorian', 'mode', [0, 2, 3, 5, 7, 9, 10], ['1', '2', 'b3', '4', '5', '6', 'b7'], 2],
    ['phrygian', 'mode', [0, 1, 3, 5, 7, 8, 10], ['1', 'b2', 'b3', '4', '5', 'b6', 'b7'], 3],
    ['lydian', 'mode', [0, 2, 4, 6, 7, 9, 11], ['1', '2', '3', '#4', '5', '6', '7'], 4],
    ['mixolydian', 'mode', [0, 2, 4, 5, 7, 9, 10], ['1', '2', '3', '4', '5', '6', 'b7'], 5],
    ['aeolian', 'mode', [0, 2, 3, 5, 7, 8, 10], ['1', '2', 'b3', '4', '5', 'b6', 'b7'], 6],
    ['locrian', 'mode', [0, 1, 3, 5, 6, 8, 10], ['1', 'b2', 'b3', '4', 'b5', 'b6', 'b7'], 7],
    ['majorPentatonic', 'pentatonic', [0, 2, 4, 7, 9], ['1', '2', '3', '5', '6'], null],
    ['minorPentatonic', 'pentatonic', [0, 3, 5, 7, 10], ['1', 'b3', '4', '5', 'b7'], null],
  ] as const)(
    'matches the specification formula for %s',
    (id, family, semitones, degrees, modeDegree) => {
      const definition = getScaleDefinition(id);
      expect(definition).toEqual({
        id,
        family,
        semitones,
        degrees,
        modeDegree,
      });
    },
  );

  it('recognises mode identifiers', () => {
    expect(isModeId('ionian')).toBe(true);
    expect(isModeId('locrian')).toBe(true);
    expect(isModeId('majorPentatonic')).toBe(false);
    expect(isModeId('minorPentatonic')).toBe(false);
  });

  it('rejects unknown scale identifiers', () => {
    expect(() => getScaleDefinition('unknown' as ScaleId)).toThrow(/scale/i);
  });
});

describe('building scales from a spelled tonic', () => {
  it('builds C Dorian with the reference spelling', () => {
    expect(names(buildScale(parseNote('C'), 'dorian'))).toEqual([
      'C',
      'D',
      'Eb',
      'F',
      'G',
      'A',
      'Bb',
    ]);
  });

  it('builds D Dorian with the notes of C major', () => {
    const dDorian = buildScale(parseNote('D'), 'dorian');
    const cMajor = buildScale(parseNote('C'), 'ionian');

    expect(names(dDorian)).toEqual(['D', 'E', 'F', 'G', 'A', 'B', 'C']);
    expect(new Set(dDorian.map(notePitchClass))).toEqual(
      new Set(cMajor.map(notePitchClass)),
    );
  });

  it('builds F# Ionian and Gb Ionian as distinct enharmonic spellings', () => {
    const fSharp = buildScale(parseNote('F#'), 'ionian');
    const gFlat = buildScale(parseNote('Gb'), 'ionian');

    expect(names(fSharp)).toEqual(['F#', 'G#', 'A#', 'B', 'C#', 'D#', 'E#']);
    expect(names(gFlat)).toEqual(['Gb', 'Ab', 'Bb', 'Cb', 'Db', 'Eb', 'F']);
    expect(fSharp.map(notePitchClass)).toEqual(gFlat.map(notePitchClass));
    expect(notesEqual(parseNote('E#'), parseNote('F'))).toBe(false);
    expect(notesEnharmonic(parseNote('E#'), parseNote('F'))).toBe(true);
    expect(notesEqual(parseNote('Cb'), parseNote('B'))).toBe(false);
  });

  it('builds C# and Db major with different spellings and equal pitch classes', () => {
    const cSharp = buildScale(parseNote('C#'), 'ionian');
    const dFlat = buildScale(parseNote('Db'), 'ionian');

    expect(names(cSharp)).toEqual(['C#', 'D#', 'E#', 'F#', 'G#', 'A#', 'B#']);
    expect(names(dFlat)).toEqual(['Db', 'Eb', 'F', 'Gb', 'Ab', 'Bb', 'C']);
    expect(cSharp.map(notePitchClass)).toEqual(dFlat.map(notePitchClass));
    expect(notesEqual(cSharp[2], dFlat[2])).toBe(false);
  });

  it('supports explicit spellings that need double accidentals', () => {
    expect(names(buildScale(parseNote('Gb'), 'dorian'))).toEqual([
      'Gb',
      'Ab',
      'Bbb',
      'Cb',
      'Db',
      'Eb',
      'Fb',
    ]);
    expect(names(buildScale(parseNote('C#'), 'lydian'))).toEqual([
      'C#',
      'D#',
      'E#',
      'F##',
      'G#',
      'A#',
      'B#',
    ]);
  });

  it('returns detailed scale notes with degrees and semitone offsets', () => {
    const details = buildScaleDetails(parseNote('C'), 'dorian');

    expect(details.map((item) => item.degree)).toEqual([
      '1',
      '2',
      'b3',
      '4',
      '5',
      '6',
      'b7',
    ]);
    expect(details.map((item) => item.semitones)).toEqual([
      0, 2, 3, 5, 7, 9, 10,
    ]);
    expect(details.map((item) => formatNote(item.note))).toEqual([
      'C',
      'D',
      'Eb',
      'F',
      'G',
      'A',
      'Bb',
    ]);
  });

  it('builds every scale with ascending pitch classes equal to its formula', () => {
    for (const scaleId of SCALE_IDS) {
      const definition = getScaleDefinition(scaleId);
      const scale = buildScale(parseNote('C'), scaleId);
      const root = notePitchClass(parseNote('C'));
      const relativePitchClasses = scale.map(
        (note) => ((notePitchClass(note) - root + 12) % 12) as PitchClass,
      );
      expect(relativePitchClasses).toEqual([...definition.semitones]);
    }
  });
});

describe('spelling selection for twelve pitch classes', () => {
  it('chooses the common spelling with fewer accidentals', () => {
    expect(formatNote(chooseScaleTonic(1, 'ionian'))).toBe('Db');
    expect(formatNote(chooseScaleTonic(1, 'lydian'))).toBe('Db');
    expect(formatNote(chooseScaleTonic(6, 'lydian'))).toBe('Gb');
    expect(formatNote(chooseScaleTonic(1, 'dorian'))).toBe('C#');
    expect(formatNote(chooseScaleTonic(8, 'ionian'))).toBe('Ab');
  });

  it('uses the preferred spelling on an accidental tie', () => {
    expect(formatNote(chooseScaleTonic(6, 'ionian'))).toBe('F#');
    expect(formatNote(chooseScaleTonic(6, 'ionian', 'sharp'))).toBe('F#');
    expect(formatNote(chooseScaleTonic(6, 'ionian', 'flat'))).toBe('Gb');
    expect(formatNote(chooseScaleTonic(1, 'mixolydian', 'sharp'))).toBe('C#');
    expect(formatNote(chooseScaleTonic(1, 'mixolydian', 'flat'))).toBe('Db');
    expect(formatNote(chooseScaleTonic(3, 'aeolian', 'flat'))).toBe('Eb');
    expect(formatNote(chooseScaleTonic(6, 'ionian', 'flat'))).toBe('Gb');
  });

  it('ignores a preference that would require double accidentals', () => {
    expect(formatNote(chooseScaleTonic(1, 'dorian', 'flat'))).toBe('C#');
    expect(formatNote(chooseScaleTonic(6, 'dorian', 'flat'))).toBe('F#');
    expect(formatNote(chooseScaleTonic(3, 'ionian', 'sharp'))).toBe('Eb');
  });

  it('lists valid spelling options sorted by accidental count', () => {
    const ionianOptions = getScaleSpellingOptions(6, 'ionian');
    expect(ionianOptions.map((option) => formatNote(option.tonic))).toEqual([
      'F#',
      'Gb',
    ]);
    expect(ionianOptions.map((option) => option.accidentalCount)).toEqual([
      6, 6,
    ]);
    expect(names(ionianOptions[0].notes)).toEqual([
      'F#',
      'G#',
      'A#',
      'B',
      'C#',
      'D#',
      'E#',
    ]);
    expect(names(ionianOptions[1].notes)).toEqual([
      'Gb',
      'Ab',
      'Bb',
      'Cb',
      'Db',
      'Eb',
      'F',
    ]);

    const lydianOptions = getScaleSpellingOptions(6, 'lydian');
    expect(lydianOptions.map((option) => formatNote(option.tonic))).toEqual([
      'Gb',
      'F#',
    ]);
    expect(lydianOptions.map((option) => option.accidentalCount)).toEqual([
      5, 7,
    ]);

    const ionianOneOptions = getScaleSpellingOptions(1, 'ionian');
    expect(ionianOneOptions.map((option) => formatNote(option.tonic))).toEqual([
      'Db',
      'C#',
    ]);
    expect(ionianOneOptions.map((option) => option.accidentalCount)).toEqual([
      5, 7,
    ]);
  });

  it('returns only the optimal spellings from getBestScaleSpellings', () => {
    expect(
      getBestScaleSpellings(6, 'ionian').map((option) =>
        formatNote(option.tonic),
      ),
    ).toEqual(['F#', 'Gb']);
    expect(
      getBestScaleSpellings(6, 'lydian').map((option) =>
        formatNote(option.tonic),
      ),
    ).toEqual(['Gb']);
    expect(
      getBestScaleSpellings(1, 'mixolydian').map((option) =>
        formatNote(option.tonic),
      ),
    ).toEqual(['C#', 'Db']);
  });

  it('builds a scale for a pitch class with spelling alternatives', () => {
    const fSharp = getScaleForPitchClass(6, 'ionian');
    expect(formatNote(fSharp.tonic)).toBe('F#');
    expect(fSharp.scaleId).toBe('ionian');
    expect(fSharp.definition).toBe(getScaleDefinition('ionian'));
    expect(names(fSharp.notes)).toEqual([
      'F#',
      'G#',
      'A#',
      'B',
      'C#',
      'D#',
      'E#',
    ]);
    expect(fSharp.details.map((item) => item.degree)).toEqual([
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
    ]);
    expect(fSharp.alternatives.map((option) => formatNote(option.tonic))).toEqual(
      ['F#', 'Gb'],
    );

    const gFlat = getScaleForPitchClass(6, 'ionian', 'flat');
    expect(formatNote(gFlat.tonic)).toBe('Gb');
    expect(names(gFlat.notes)).toEqual([
      'Gb',
      'Ab',
      'Bb',
      'Cb',
      'Db',
      'Eb',
      'F',
    ]);
    expect(
      gFlat.alternatives.map((option) => formatNote(option.tonic)),
    ).toEqual(['F#', 'Gb']);

    const dFlatLydian = getScaleForPitchClass(1, 'lydian');
    expect(formatNote(dFlatLydian.tonic)).toBe('Db');
    expect(names(dFlatLydian.notes)).toEqual([
      'Db',
      'Eb',
      'F',
      'G',
      'Ab',
      'Bb',
      'C',
    ]);
    expect(
      dFlatLydian.alternatives.map((option) => formatNote(option.tonic)),
    ).toEqual(['Db']);
  });

  it('never returns double accidentals when selecting for a pitch class', () => {
    for (let pc = 0; pc < 12; pc += 1) {
      for (const scaleId of SCALE_IDS) {
        const built = getScaleForPitchClass(pc as PitchClass, scaleId);
        for (const note of built.notes) {
          expect(accidentalCount(note)).toBeLessThanOrEqual(1);
        }
      }
    }
  });
});

describe('two ways of deriving a mode', () => {
  it('derives a mode from the same tonic with its alterations', () => {
    const cDorian = buildScale(parseNote('C'), 'dorian');
    expect(names(cDorian)).toEqual(['C', 'D', 'Eb', 'F', 'G', 'A', 'Bb']);
  });

  it.each([
    ['ionian', [], 1, 'C'],
    ['dorian', ['b3', 'b7'], 2, 'D'],
    ['phrygian', ['b2', 'b3', 'b6', 'b7'], 3, 'E'],
    ['lydian', ['#4'], 4, 'F'],
    ['mixolydian', ['b7'], 5, 'G'],
    ['aeolian', ['b3', 'b6', 'b7'], 6, 'A'],
    ['locrian', ['b2', 'b3', 'b5', 'b6', 'b7'], 7, 'B'],
  ] as const)(
    'derives %s from C major parent as degree %i on %s',
    (modeId, alterations, degree, expectedTonic) => {
      const derived = getModeFromParentMajor(parseNote('C'), modeId);

      expect(derived.parentMajor).toEqual(parseNote('C'));
      expect(derived.modeId).toBe(modeId);
      expect(derived.degree).toBe(degree);
      expect(formatNote(derived.tonic)).toBe(expectedTonic);
      expect(getModeAlterations(modeId)).toEqual(alterations);
      expect(derived.notes).toHaveLength(7);
      expect(new Set(derived.notes.map(formatNote))).toEqual(
        new Set(['C', 'D', 'E', 'F', 'G', 'A', 'B']),
      );
      expect(derived.notes.map(notePitchClass).sort((a, b) => a - b)).toEqual(
        buildScale(parseNote('C'), 'ionian')
          .map(notePitchClass)
          .sort((a, b) => a - b),
      );
    },
  );

  it('produces the same spelling from the same tonic and from the parent major', () => {
    const fromParent = getModeFromParentMajor(parseNote('Bb'), 'dorian');
    const fromTonic = buildScale(parseNote('C'), 'dorian');

    expect(fromParent.degree).toBe(2);
    expect(formatNote(fromParent.tonic)).toBe('C');
    expect(fromParent.notes.map(formatNote)).toEqual(fromTonic.map(formatNote));
  });

  it('finds the parent major tonic for a mode', () => {
    expect(names([getModeParentMajor(parseNote('C'), 'ionian')])).toEqual(['C']);
    expect(names([getModeParentMajor(parseNote('D'), 'dorian')])).toEqual(['C']);
    expect(names([getModeParentMajor(parseNote('C'), 'dorian')])).toEqual(['Bb']);
    expect(names([getModeParentMajor(parseNote('G'), 'mixolydian')])).toEqual([
      'C',
    ]);
    expect(names([getModeParentMajor(parseNote('F#'), 'dorian')])).toEqual(['E']);
    expect(names([getModeParentMajor(parseNote('Gb'), 'lydian')])).toEqual(['Db']);
    expect(names([getModeParentMajor(parseNote('D#'), 'aeolian')])).toEqual(['F#']);
    expect(names([getModeParentMajor(parseNote('Eb'), 'aeolian')])).toEqual(['Gb']);
  });

  it('round-trips mode tonic and parent major spellings', () => {
    const samples: Array<[string, (typeof MODE_IDS)[number]]> = [
      ['C', 'lydian'],
      ['F#', 'ionian'],
      ['Gb', 'ionian'],
      ['D#', 'locrian'],
      ['Bb', 'aeolian'],
    ];

    for (const [tonicName, modeId] of samples) {
      const tonic = parseNote(tonicName);
      const parent = getModeParentMajor(tonic, modeId);
      const derived = getModeFromParentMajor(parent, modeId);

      expect(formatNote(derived.tonic)).toBe(tonicName);
      expect(derived.notes.map(formatNote)).toEqual(
        buildScale(tonic, modeId).map(formatNote),
      );
    }
  });

  it('lists all seven modes for a parent major scale', () => {
    const cModes = getModesFromParentMajor(parseNote('C'));
    expect(cModes.map((mode) => mode.modeId)).toEqual([...MODE_IDS]);
    expect(cModes.map((mode) => mode.degree)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(cModes.map((mode) => formatNote(mode.tonic))).toEqual([
      'C',
      'D',
      'E',
      'F',
      'G',
      'A',
      'B',
    ]);

    const fSharpModes = getModesFromParentMajor(parseNote('F#'));
    expect(fSharpModes.map((mode) => formatNote(mode.tonic))).toEqual([
      'F#',
      'G#',
      'A#',
      'B',
      'C#',
      'D#',
      'E#',
    ]);

    const gFlatModes = getModesFromParentMajor(parseNote('Gb'));
    expect(gFlatModes.map((mode) => formatNote(mode.tonic))).toEqual([
      'Gb',
      'Ab',
      'Bb',
      'Cb',
      'Db',
      'Eb',
      'F',
    ]);
  });

  it('rejects mode-only helpers for pentatonic identifiers at runtime', () => {
    expect(() =>
      getModeFromParentMajor(parseNote('C'), 'majorPentatonic' as never),
    ).toThrow(/mode/i);
    expect(() =>
      getModeParentMajor(parseNote('C'), 'minorPentatonic' as never),
    ).toThrow(/mode/i);
    expect(() => getModeAlterations('majorPentatonic' as never)).toThrow(
      /mode/i,
    );
  });
});
