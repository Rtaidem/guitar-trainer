import { describe, expect, it } from 'vitest';
import {
  DIATONIC_ROMAN_NUMERALS,
  PROGRESSION_DEFINITIONS,
  PROGRESSION_IDS,
  getDiatonicChords,
  getMinorKeyCharacteristics,
  getProgression,
  getProgressions,
  type ProgressionId,
} from './chords';
import { formatNote, notesEqual, parseNote } from './notes';

const DIATONIC_REFERENCE = {
  C: [
    ['I', 'C', 'C E G'],
    ['ii', 'Dm', 'D F A'],
    ['iii', 'Em', 'E G B'],
    ['IV', 'F', 'F A C'],
    ['V', 'G', 'G B D'],
    ['vi', 'Am', 'A C E'],
    ['vii°', 'Bdim', 'B D F'],
  ],
  Db: [
    ['I', 'Db', 'Db F Ab'],
    ['ii', 'Ebm', 'Eb Gb Bb'],
    ['iii', 'Fm', 'F Ab C'],
    ['IV', 'Gb', 'Gb Bb Db'],
    ['V', 'Ab', 'Ab C Eb'],
    ['vi', 'Bbm', 'Bb Db F'],
    ['vii°', 'Cdim', 'C Eb Gb'],
  ],
  D: [
    ['I', 'D', 'D F# A'],
    ['ii', 'Em', 'E G B'],
    ['iii', 'F#m', 'F# A C#'],
    ['IV', 'G', 'G B D'],
    ['V', 'A', 'A C# E'],
    ['vi', 'Bm', 'B D F#'],
    ['vii°', 'C#dim', 'C# E G'],
  ],
  Eb: [
    ['I', 'Eb', 'Eb G Bb'],
    ['ii', 'Fm', 'F Ab C'],
    ['iii', 'Gm', 'G Bb D'],
    ['IV', 'Ab', 'Ab C Eb'],
    ['V', 'Bb', 'Bb D F'],
    ['vi', 'Cm', 'C Eb G'],
    ['vii°', 'Ddim', 'D F Ab'],
  ],
  E: [
    ['I', 'E', 'E G# B'],
    ['ii', 'F#m', 'F# A C#'],
    ['iii', 'G#m', 'G# B D#'],
    ['IV', 'A', 'A C# E'],
    ['V', 'B', 'B D# F#'],
    ['vi', 'C#m', 'C# E G#'],
    ['vii°', 'D#dim', 'D# F# A'],
  ],
  F: [
    ['I', 'F', 'F A C'],
    ['ii', 'Gm', 'G Bb D'],
    ['iii', 'Am', 'A C E'],
    ['IV', 'Bb', 'Bb D F'],
    ['V', 'C', 'C E G'],
    ['vi', 'Dm', 'D F A'],
    ['vii°', 'Edim', 'E G Bb'],
  ],
  'F#': [
    ['I', 'F#', 'F# A# C#'],
    ['ii', 'G#m', 'G# B D#'],
    ['iii', 'A#m', 'A# C# E#'],
    ['IV', 'B', 'B D# F#'],
    ['V', 'C#', 'C# E# G#'],
    ['vi', 'D#m', 'D# F# A#'],
    ['vii°', 'E#dim', 'E# G# B'],
  ],
  Gb: [
    ['I', 'Gb', 'Gb Bb Db'],
    ['ii', 'Abm', 'Ab Cb Eb'],
    ['iii', 'Bbm', 'Bb Db F'],
    ['IV', 'Cb', 'Cb Eb Gb'],
    ['V', 'Db', 'Db F Ab'],
    ['vi', 'Ebm', 'Eb Gb Bb'],
    ['vii°', 'Fdim', 'F Ab Cb'],
  ],
  G: [
    ['I', 'G', 'G B D'],
    ['ii', 'Am', 'A C E'],
    ['iii', 'Bm', 'B D F#'],
    ['IV', 'C', 'C E G'],
    ['V', 'D', 'D F# A'],
    ['vi', 'Em', 'E G B'],
    ['vii°', 'F#dim', 'F# A C'],
  ],
  Ab: [
    ['I', 'Ab', 'Ab C Eb'],
    ['ii', 'Bbm', 'Bb Db F'],
    ['iii', 'Cm', 'C Eb G'],
    ['IV', 'Db', 'Db F Ab'],
    ['V', 'Eb', 'Eb G Bb'],
    ['vi', 'Fm', 'F Ab C'],
    ['vii°', 'Gdim', 'G Bb Db'],
  ],
  A: [
    ['I', 'A', 'A C# E'],
    ['ii', 'Bm', 'B D F#'],
    ['iii', 'C#m', 'C# E G#'],
    ['IV', 'D', 'D F# A'],
    ['V', 'E', 'E G# B'],
    ['vi', 'F#m', 'F# A C#'],
    ['vii°', 'G#dim', 'G# B D'],
  ],
  Bb: [
    ['I', 'Bb', 'Bb D F'],
    ['ii', 'Cm', 'C Eb G'],
    ['iii', 'Dm', 'D F A'],
    ['IV', 'Eb', 'Eb G Bb'],
    ['V', 'F', 'F A C'],
    ['vi', 'Gm', 'G Bb D'],
    ['vii°', 'Adim', 'A C Eb'],
  ],
  B: [
    ['I', 'B', 'B D# F#'],
    ['ii', 'C#m', 'C# E G#'],
    ['iii', 'D#m', 'D# F# A#'],
    ['IV', 'E', 'E G# B'],
    ['V', 'F#', 'F# A# C#'],
    ['vi', 'G#m', 'G# B D#'],
    ['vii°', 'A#dim', 'A# C# E'],
  ],
  'C#': [
    ['I', 'C#', 'C# E# G#'],
    ['ii', 'D#m', 'D# F# A#'],
    ['iii', 'E#m', 'E# G# B#'],
    ['IV', 'F#', 'F# A# C#'],
    ['V', 'G#', 'G# B# D#'],
    ['vi', 'A#m', 'A# C# E#'],
    ['vii°', 'B#dim', 'B# D# F#'],
  ],
} as const;

const DIATONIC_CASES = Object.entries(DIATONIC_REFERENCE).map(
  ([key, chords]) => ({ key, chords }),
);

const PROGRESSION_REFERENCE = [
  {
    id: 'I-V-vi-IV',
    degrees: [1, 5, 6, 4],
    romanNumerals: ['I', 'V', 'vi', 'IV'],
    cNames: ['C', 'G', 'Am', 'F'],
  },
  {
    id: 'I-IV-V',
    degrees: [1, 4, 5],
    romanNumerals: ['I', 'IV', 'V'],
    cNames: ['C', 'F', 'G'],
  },
  {
    id: 'ii-V-I',
    degrees: [2, 5, 1],
    romanNumerals: ['ii', 'V', 'I'],
    cNames: ['Dm', 'G', 'C'],
  },
  {
    id: 'I-vi-ii-V',
    degrees: [1, 6, 2, 5],
    romanNumerals: ['I', 'vi', 'ii', 'V'],
    cNames: ['C', 'Am', 'Dm', 'G'],
  },
] as const;

describe('diatonic triads in major keys', () => {
  it('exposes the canonical roman numerals for the seven degrees', () => {
    expect(DIATONIC_ROMAN_NUMERALS).toEqual([
      'I',
      'ii',
      'iii',
      'IV',
      'V',
      'vi',
      'vii°',
    ]);
  });

  it.each(DIATONIC_CASES)(
    'builds all seven diatonic triads in $key major',
    ({ key, chords }) => {
      const tonic = parseNote(key);
      const result = getDiatonicChords(tonic);

      expect(result).toHaveLength(7);
      expect(result.map((chord) => chord.romanNumeral)).toEqual(
        chords.map(([roman]) => roman),
      );
      expect(result.map((chord) => chord.name)).toEqual(
        chords.map(([, name]) => name),
      );
      expect(result.map((chord) => chord.notes.map(formatNote).join(' '))).toEqual(
        chords.map(([, , notes]) => notes),
      );
      expect(result.map((chord) => chord.quality)).toEqual([
        'major',
        'minor',
        'minor',
        'major',
        'major',
        'minor',
        'diminished',
      ]);

      result.forEach((chord, index) => {
        const expectedNotes = chords[index][2].split(' ');
        expect(formatNote(chord.root)).toBe(expectedNotes[0]);
        expect(notesEqual(chord.notes[0], chord.root)).toBe(true);
      });
    },
  );

  it('does not mix F# and Gb spellings in the same key', () => {
    const fSharp = getDiatonicChords(parseNote('F#'));
    const gFlat = getDiatonicChords(parseNote('Gb'));

    expect(fSharp.map((chord) => chord.name)).toEqual([
      'F#',
      'G#m',
      'A#m',
      'B',
      'C#',
      'D#m',
      'E#dim',
    ]);
    expect(gFlat.map((chord) => chord.name)).toEqual([
      'Gb',
      'Abm',
      'Bbm',
      'Cb',
      'Db',
      'Ebm',
      'Fdim',
    ]);
    expect(fSharp[4].notes.map(formatNote)).toEqual(['C#', 'E#', 'G#']);
    expect(gFlat[4].notes.map(formatNote)).toEqual(['Db', 'F', 'Ab']);
  });

  it('keeps C# and Db as distinct spellings', () => {
    const cSharp = getDiatonicChords(parseNote('C#'));
    const dFlat = getDiatonicChords(parseNote('Db'));

    expect(cSharp[2].name).toBe('E#m');
    expect(cSharp[2].notes.map(formatNote)).toEqual(['E#', 'G#', 'B#']);
    expect(dFlat[2].name).toBe('Fm');
    expect(dFlat[2].notes.map(formatNote)).toEqual(['F', 'Ab', 'C']);
  });
});

describe('progression catalog and transposition', () => {
  it('defines the four required progressions in order', () => {
    expect(PROGRESSION_IDS).toEqual([
      'I-V-vi-IV',
      'I-IV-V',
      'ii-V-I',
      'I-vi-ii-V',
    ]);
    expect(PROGRESSION_DEFINITIONS).toEqual(
      PROGRESSION_REFERENCE.map(({ id, degrees, romanNumerals }) => ({
        id,
        degrees,
        romanNumerals,
      })),
    );
  });

  it.each(PROGRESSION_REFERENCE)(
    'transposes $id correctly in C major',
    ({ id, romanNumerals, cNames }) => {
      const progression = getProgression(parseNote('C'), id);

      expect(progression.id).toBe(id);
      expect(progression.tonic).toEqual(parseNote('C'));
      expect(progression.romanNumerals).toEqual(romanNumerals);
      expect(progression.chords.map((chord) => chord.name)).toEqual(cNames);
      expect(progression.chords.map((chord) => chord.romanNumeral)).toEqual(
        romanNumerals,
      );
    },
  );

  it.each(DIATONIC_CASES)(
    'transposes every progression across $key major using its diatonic chords',
    ({ key, chords }) => {
      const tonic = parseNote(key);
      const diatonic = chords;

      for (const definition of PROGRESSION_REFERENCE) {
        const progression = getProgression(tonic, definition.id);

        expect(progression.romanNumerals).toEqual(definition.romanNumerals);
        expect(progression.chords).toHaveLength(definition.degrees.length);

        progression.chords.forEach((chord, index) => {
          const degree = definition.degrees[index];
          const [expectedRoman, expectedName, expectedNotes] =
            diatonic[degree - 1];

          expect(chord.romanNumeral).toBe(expectedRoman);
          expect(chord.name).toBe(expectedName);
          expect(chord.notes.map(formatNote).join(' ')).toBe(expectedNotes);
        });
      }
    },
  );

  it('returns all four progressions from getProgressions', () => {
    const progressions = getProgressions(parseNote('F#'));

    expect(progressions.map((progression) => progression.id)).toEqual([
      ...PROGRESSION_IDS,
    ]);
    expect(progressions[0].chords.map((chord) => chord.name)).toEqual([
      'F#',
      'C#',
      'D#m',
      'B',
    ]);
    expect(progressions[2].chords.map((chord) => chord.name)).toEqual([
      'G#m',
      'C#',
      'F#',
    ]);
  });

  it('keeps progressions clean in Gb major', () => {
    const progressions = getProgressions(parseNote('Gb'));

    expect(progressions[0].chords.map((chord) => chord.name)).toEqual([
      'Gb',
      'Db',
      'Ebm',
      'Cb',
    ]);
    expect(progressions[0].chords[3].notes.map(formatNote)).toEqual([
      'Cb',
      'Eb',
      'Gb',
    ]);
  });

  it('rejects unknown progression identifiers at runtime', () => {
    expect(() =>
      getProgression(parseNote('C'), 'I-ii-iii' as ProgressionId),
    ).toThrow(/progression/i);
  });
});

describe('minor key characteristics', () => {
  it.each([
    ['A', 'F', 'F', 'Em', 'E'],
    ['E', 'C', 'C', 'Bm', 'B'],
    ['B', 'G', 'G', 'F#m', 'F#'],
    ['F#', 'D', 'D', 'C#m', 'C#'],
    ['C#', 'A', 'A', 'G#m', 'G#'],
    ['G#', 'E', 'E', 'D#m', 'D#'],
    ['Eb', 'Cb', 'Cb', 'Bbm', 'Bb'],
    ['Bb', 'Gb', 'Gb', 'Fm', 'F'],
    ['F', 'Db', 'Db', 'Cm', 'C'],
    ['C', 'Ab', 'Ab', 'Gm', 'G'],
    ['G', 'Eb', 'Eb', 'Dm', 'D'],
    ['D', 'Bb', 'Bb', 'Am', 'A'],
  ] as const)(
    'identifies b6 (VI) and the natural/harmonic dominants in %s minor',
    (tonicName, b6Note, viChord, naturalDominant, harmonicDominant) => {
      const facts = getMinorKeyCharacteristics(parseNote(tonicName));

      expect(facts.characteristicDegree).toBe('b6');
      expect(formatNote(facts.characteristicNote)).toBe(b6Note);
      expect(facts.characteristicChord.romanNumeral).toBe('VI');
      expect(facts.characteristicChord.quality).toBe('major');
      expect(facts.characteristicChord.name).toBe(viChord);
      expect(facts.naturalDominant.romanNumeral).toBe('v');
      expect(facts.naturalDominant.quality).toBe('minor');
      expect(facts.naturalDominant.name).toBe(naturalDominant);
      expect(facts.harmonicDominantName).toBe(harmonicDominant);
    },
  );

  it('keeps D# minor spellings free of double accidentals', () => {
    const facts = getMinorKeyCharacteristics(parseNote('D#'));
    expect(formatNote(facts.characteristicNote)).toBe('B');
    expect(facts.characteristicChord.name).toBe('B');
    expect(facts.naturalDominant.name).toBe('A#m');
    expect(facts.harmonicDominantName).toBe('A#');
  });
});
