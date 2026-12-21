import { describe, expect, it } from 'vitest';
import {
  accidentalCount,
  formatNote,
  notePitchClass,
  parseNote,
  type PitchClass,
} from './notes';
import {
  SCALE_IDS,
  chooseScaleTonic,
  getScaleForPitchClass,
  type ScaleId,
} from './scales';

const MATRIX = {
  0: {
    ionian: ['C', 'C D E F G A B'],
    dorian: ['C', 'C D Eb F G A Bb'],
    phrygian: ['C', 'C Db Eb F G Ab Bb'],
    lydian: ['C', 'C D E F# G A B'],
    mixolydian: ['C', 'C D E F G A Bb'],
    aeolian: ['C', 'C D Eb F G Ab Bb'],
    locrian: ['C', 'C Db Eb F Gb Ab Bb'],
    majorPentatonic: ['C', 'C D E G A'],
    minorPentatonic: ['C', 'C Eb F G Bb'],
  },
  1: {
    ionian: ['Db', 'Db Eb F Gb Ab Bb C'],
    dorian: ['C#', 'C# D# E F# G# A# B'],
    phrygian: ['C#', 'C# D E F# G# A B'],
    lydian: ['Db', 'Db Eb F G Ab Bb C'],
    mixolydian: ['C#', 'C# D# E# F# G# A# B'],
    aeolian: ['C#', 'C# D# E F# G# A B'],
    locrian: ['C#', 'C# D E F# G A B'],
    majorPentatonic: ['Db', 'Db Eb F Ab Bb'],
    minorPentatonic: ['C#', 'C# E F# G# B'],
  },
  2: {
    ionian: ['D', 'D E F# G A B C#'],
    dorian: ['D', 'D E F G A B C'],
    phrygian: ['D', 'D Eb F G A Bb C'],
    lydian: ['D', 'D E F# G# A B C#'],
    mixolydian: ['D', 'D E F# G A B C'],
    aeolian: ['D', 'D E F G A Bb C'],
    locrian: ['D', 'D Eb F G Ab Bb C'],
    majorPentatonic: ['D', 'D E F# A B'],
    minorPentatonic: ['D', 'D F G A C'],
  },
  3: {
    ionian: ['Eb', 'Eb F G Ab Bb C D'],
    dorian: ['Eb', 'Eb F Gb Ab Bb C Db'],
    phrygian: ['D#', 'D# E F# G# A# B C#'],
    lydian: ['Eb', 'Eb F G A Bb C D'],
    mixolydian: ['Eb', 'Eb F G Ab Bb C Db'],
    aeolian: ['D#', 'D# E# F# G# A# B C#'],
    locrian: ['D#', 'D# E F# G# A B C#'],
    majorPentatonic: ['Eb', 'Eb F G Bb C'],
    minorPentatonic: ['D#', 'D# F# G# A# C#'],
  },
  4: {
    ionian: ['E', 'E F# G# A B C# D#'],
    dorian: ['E', 'E F# G A B C# D'],
    phrygian: ['E', 'E F G A B C D'],
    lydian: ['E', 'E F# G# A# B C# D#'],
    mixolydian: ['E', 'E F# G# A B C# D'],
    aeolian: ['E', 'E F# G A B C D'],
    locrian: ['E', 'E F G A Bb C D'],
    majorPentatonic: ['E', 'E F# G# B C#'],
    minorPentatonic: ['E', 'E G A B D'],
  },
  5: {
    ionian: ['F', 'F G A Bb C D E'],
    dorian: ['F', 'F G Ab Bb C D Eb'],
    phrygian: ['F', 'F Gb Ab Bb C Db Eb'],
    lydian: ['F', 'F G A B C D E'],
    mixolydian: ['F', 'F G A Bb C D Eb'],
    aeolian: ['F', 'F G Ab Bb C Db Eb'],
    locrian: ['F', 'F Gb Ab Bb Cb Db Eb'],
    majorPentatonic: ['F', 'F G A C D'],
    minorPentatonic: ['F', 'F Ab Bb C Eb'],
  },
  6: {
    ionian: ['F#', 'F# G# A# B C# D# E#'],
    dorian: ['F#', 'F# G# A B C# D# E'],
    phrygian: ['F#', 'F# G A B C# D E'],
    lydian: ['Gb', 'Gb Ab Bb C Db Eb F'],
    mixolydian: ['F#', 'F# G# A# B C# D# E'],
    aeolian: ['F#', 'F# G# A B C# D E'],
    locrian: ['F#', 'F# G A B C D E'],
    majorPentatonic: ['F#', 'F# G# A# C# D#'],
    minorPentatonic: ['F#', 'F# A B C# E'],
  },
  7: {
    ionian: ['G', 'G A B C D E F#'],
    dorian: ['G', 'G A Bb C D E F'],
    phrygian: ['G', 'G Ab Bb C D Eb F'],
    lydian: ['G', 'G A B C# D E F#'],
    mixolydian: ['G', 'G A B C D E F'],
    aeolian: ['G', 'G A Bb C D Eb F'],
    locrian: ['G', 'G Ab Bb C Db Eb F'],
    majorPentatonic: ['G', 'G A B D E'],
    minorPentatonic: ['G', 'G Bb C D F'],
  },
  8: {
    ionian: ['Ab', 'Ab Bb C Db Eb F G'],
    dorian: ['G#', 'G# A# B C# D# E# F#'],
    phrygian: ['G#', 'G# A B C# D# E F#'],
    lydian: ['Ab', 'Ab Bb C D Eb F G'],
    mixolydian: ['Ab', 'Ab Bb C Db Eb F Gb'],
    aeolian: ['G#', 'G# A# B C# D# E F#'],
    locrian: ['G#', 'G# A B C# D E F#'],
    majorPentatonic: ['Ab', 'Ab Bb C Eb F'],
    minorPentatonic: ['G#', 'G# B C# D# F#'],
  },
  9: {
    ionian: ['A', 'A B C# D E F# G#'],
    dorian: ['A', 'A B C D E F# G'],
    phrygian: ['A', 'A Bb C D E F G'],
    lydian: ['A', 'A B C# D# E F# G#'],
    mixolydian: ['A', 'A B C# D E F# G'],
    aeolian: ['A', 'A B C D E F G'],
    locrian: ['A', 'A Bb C D Eb F G'],
    majorPentatonic: ['A', 'A B C# E F#'],
    minorPentatonic: ['A', 'A C D E G'],
  },
  10: {
    ionian: ['Bb', 'Bb C D Eb F G A'],
    dorian: ['Bb', 'Bb C Db Eb F G Ab'],
    phrygian: ['A#', 'A# B C# D# E# F# G#'],
    lydian: ['Bb', 'Bb C D E F G A'],
    mixolydian: ['Bb', 'Bb C D Eb F G Ab'],
    aeolian: ['Bb', 'Bb C Db Eb F Gb Ab'],
    locrian: ['A#', 'A# B C# D# E F# G#'],
    majorPentatonic: ['Bb', 'Bb C D F G'],
    minorPentatonic: ['Bb', 'Bb Db Eb F Ab'],
  },
  11: {
    ionian: ['B', 'B C# D# E F# G# A#'],
    dorian: ['B', 'B C# D E F# G# A'],
    phrygian: ['B', 'B C D E F# G A'],
    lydian: ['B', 'B C# D# E# F# G# A#'],
    mixolydian: ['B', 'B C# D# E F# G# A'],
    aeolian: ['B', 'B C# D E F# G A'],
    locrian: ['B', 'B C D E F G A'],
    majorPentatonic: ['B', 'B C# D# F# G#'],
    minorPentatonic: ['B', 'B D E F# A'],
  },
} as const satisfies Record<PitchClass, Record<ScaleId, readonly [string, string]>>;

const MATRIX_CASES = (Object.keys(MATRIX).map(Number) as PitchClass[]).flatMap(
  (pitchClass) =>
    SCALE_IDS.map((scaleId) => {
      const [tonic, notes] = MATRIX[pitchClass][scaleId];
      return { pitchClass, scaleId, tonic, notes: notes.split(' ') };
    }),
);

const TIE_SPELLINGS = [
  { pitchClass: 1, scaleId: 'mixolydian', sharp: 'C#', flat: 'Db' },
  { pitchClass: 3, scaleId: 'aeolian', sharp: 'D#', flat: 'Eb' },
  { pitchClass: 3, scaleId: 'minorPentatonic', sharp: 'D#', flat: 'Eb' },
  { pitchClass: 6, scaleId: 'ionian', sharp: 'F#', flat: 'Gb' },
  { pitchClass: 6, scaleId: 'majorPentatonic', sharp: 'F#', flat: 'Gb' },
  { pitchClass: 8, scaleId: 'dorian', sharp: 'G#', flat: 'Ab' },
  { pitchClass: 10, scaleId: 'phrygian', sharp: 'A#', flat: 'Bb' },
] as const satisfies ReadonlyArray<{
  pitchClass: PitchClass;
  scaleId: ScaleId;
  sharp: string;
  flat: string;
}>;

function isTieCase(pitchClass: PitchClass, scaleId: ScaleId): boolean {
  return TIE_SPELLINGS.some(
    (item) => item.pitchClass === pitchClass && item.scaleId === scaleId,
  );
}

describe('scale spelling matrix 12 pitch classes x 9 scales', () => {
  it('covers every combination exactly once', () => {
    expect(MATRIX_CASES).toHaveLength(12 * 9);
    expect(new Set(MATRIX_CASES.map((c) => `${c.pitchClass}:${c.scaleId}`)).size).toBe(
      12 * 9,
    );
  });

  it.each(MATRIX_CASES)(
    'pitch class $pitchClass $scaleId -> $tonic | $notes',
    ({ pitchClass, scaleId, tonic, notes }) => {
      const built = getScaleForPitchClass(pitchClass, scaleId);

      expect(formatNote(built.tonic)).toBe(tonic);
      expect(built.notes.map(formatNote)).toEqual(notes);
    },
  );

  it.each(
    (Object.keys(MATRIX).map(Number) as PitchClass[]).flatMap((pitchClass) =>
      SCALE_IDS.map((scaleId) => ({ pitchClass, scaleId })),
    ),
  )(
    'pitch class $pitchClass $scaleId is a valid ascending scale without double accidentals',
    ({ pitchClass, scaleId }) => {
      const built = getScaleForPitchClass(pitchClass, scaleId);
      const definition = built.definition;
      const root = notePitchClass(built.tonic);

      expect(built.notes).toHaveLength(definition.semitones.length);
      expect(built.details).toHaveLength(definition.semitones.length);
      expect(notePitchClass(built.tonic)).toBe(pitchClass);
      expect(built.notes[0]).toEqual(built.tonic);

      for (let index = 0; index < built.notes.length; index += 1) {
        const note = built.notes[index];
        expect(accidentalCount(note)).toBeLessThanOrEqual(1);
        expect(notePitchClass(note)).toBe(
          (root + definition.semitones[index]) % 12,
        );
        expect(built.details[index]).toEqual({
          note,
          degree: definition.degrees[index],
          semitones: definition.semitones[index],
        });
      }

      expect(new Set(built.notes.map((note) => note.letter)).size).toBe(
        built.notes.length,
      );
      expect(new Set(built.notes.map(notePitchClass)).size).toBe(
        built.notes.length,
      );
    },
  );

  it.each(TIE_SPELLINGS)(
    'tie $pitchClass $scaleId uses $sharp by default and $flat with flat preference',
    ({ pitchClass, scaleId, sharp, flat }) => {
      expect(formatNote(chooseScaleTonic(pitchClass, scaleId))).toBe(sharp);
      expect(formatNote(chooseScaleTonic(pitchClass, scaleId, 'sharp'))).toBe(
        sharp,
      );
      expect(formatNote(chooseScaleTonic(pitchClass, scaleId, 'flat'))).toBe(
        flat,
      );

      const flatBuilt = getScaleForPitchClass(pitchClass, scaleId, 'flat');
      expect(formatNote(flatBuilt.tonic)).toBe(flat);
      expect(flatBuilt.alternatives).toHaveLength(2);
    },
  );

  it('flat preference does not alter non-tie spellings', () => {
    for (const { pitchClass, scaleId, tonic } of MATRIX_CASES) {
      if (isTieCase(pitchClass, scaleId)) {
        continue;
      }
      expect(formatNote(chooseScaleTonic(pitchClass, scaleId, 'flat'))).toBe(
        tonic,
      );
    }
  });

  it('reference examples match the specification', () => {
    expect(
      getScaleForPitchClass(0, 'dorian').notes.map(formatNote),
    ).toEqual(['C', 'D', 'Eb', 'F', 'G', 'A', 'Bb']);
    expect(
      [...getScaleForPitchClass(2, 'dorian').notes.map(formatNote)].sort(),
    ).toEqual(
      [...getScaleForPitchClass(0, 'ionian').notes.map(formatNote)].sort(),
    );
    expect(
      getScaleForPitchClass(6, 'ionian').notes.map(formatNote),
    ).toEqual(['F#', 'G#', 'A#', 'B', 'C#', 'D#', 'E#']);
    expect(
      getScaleForPitchClass(6, 'ionian', 'flat').notes.map(formatNote),
    ).toEqual(['Gb', 'Ab', 'Bb', 'Cb', 'Db', 'Eb', 'F']);
    expect(
      getScaleForPitchClass(1, 'ionian').notes.map(formatNote),
    ).toEqual(['Db', 'Eb', 'F', 'Gb', 'Ab', 'Bb', 'C']);
    expect(parseNote('C#').letter).not.toBe(parseNote('Db').letter);
  });
});
