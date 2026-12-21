export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;

export type Letter = (typeof LETTERS)[number];

export type Accidental = -2 | -1 | 0 | 1 | 2;

export type PitchClass = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

export interface SpelledNote {
  readonly letter: Letter;
  readonly accidental: Accidental;
}

export interface Interval {
  readonly letterSteps: number;
  readonly semitones: number;
}

export type AccidentalPreference = 'sharp' | 'flat';

export const NATURAL_PITCH_CLASS: Readonly<Record<Letter, PitchClass>> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

export const INTERVALS = {
  unison: { letterSteps: 0, semitones: 0 },
  minorSecond: { letterSteps: 1, semitones: 1 },
  majorSecond: { letterSteps: 1, semitones: 2 },
  minorThird: { letterSteps: 2, semitones: 3 },
  majorThird: { letterSteps: 2, semitones: 4 },
  perfectFourth: { letterSteps: 3, semitones: 5 },
  diminishedFifth: { letterSteps: 4, semitones: 6 },
  perfectFifth: { letterSteps: 4, semitones: 7 },
  minorSixth: { letterSteps: 5, semitones: 8 },
  majorSixth: { letterSteps: 5, semitones: 9 },
  minorSeventh: { letterSteps: 6, semitones: 10 },
  majorSeventh: { letterSteps: 6, semitones: 11 },
  octave: { letterSteps: 7, semitones: 12 },
} as const satisfies Record<string, Interval>;

const SHARP_SPELLINGS: Readonly<Record<PitchClass, SpelledNote>> = {
  0: { letter: 'C', accidental: 0 },
  1: { letter: 'C', accidental: 1 },
  2: { letter: 'D', accidental: 0 },
  3: { letter: 'D', accidental: 1 },
  4: { letter: 'E', accidental: 0 },
  5: { letter: 'F', accidental: 0 },
  6: { letter: 'F', accidental: 1 },
  7: { letter: 'G', accidental: 0 },
  8: { letter: 'G', accidental: 1 },
  9: { letter: 'A', accidental: 0 },
  10: { letter: 'A', accidental: 1 },
  11: { letter: 'B', accidental: 0 },
};

const FLAT_SPELLINGS: Readonly<Record<PitchClass, SpelledNote>> = {
  0: { letter: 'C', accidental: 0 },
  1: { letter: 'D', accidental: -1 },
  2: { letter: 'D', accidental: 0 },
  3: { letter: 'E', accidental: -1 },
  4: { letter: 'E', accidental: 0 },
  5: { letter: 'F', accidental: 0 },
  6: { letter: 'G', accidental: -1 },
  7: { letter: 'G', accidental: 0 },
  8: { letter: 'A', accidental: -1 },
  9: { letter: 'A', accidental: 0 },
  10: { letter: 'B', accidental: -1 },
  11: { letter: 'B', accidental: 0 },
};

function mod(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor;
}

function toPitchClass(value: number): PitchClass {
  return mod(value, 12) as PitchClass;
}

function isLetter(value: string): value is Letter {
  return (LETTERS as readonly string[]).includes(value);
}

export function parseNote(input: string): SpelledNote {
  if (typeof input !== 'string') {
    throw new Error('Invalid note: expected a string');
  }

  const trimmed = input.trim();
  if (trimmed.length === 0) {
    throw new Error('Invalid note: empty string');
  }

  const letter = trimmed[0];
  if (!isLetter(letter)) {
    throw new Error(`Invalid note letter in "${input}"`);
  }

  const suffix = trimmed.slice(1);
  if (suffix.length === 0) {
    return { letter, accidental: 0 };
  }

  const isSharp = suffix[0] === '#' || suffix[0] === '♯';
  const isFlat = suffix[0] === 'b' || suffix[0] === '♭';
  if (!isSharp && !isFlat) {
    throw new Error(`Invalid note spelling "${input}"`);
  }

  let count = 0;
  for (const char of suffix) {
    const matches = isSharp
      ? char === '#' || char === '♯'
      : char === 'b' || char === '♭';
    if (!matches) {
      throw new Error(`Invalid note spelling "${input}"`);
    }
    count += 1;
  }

  if (count > 2) {
    throw new Error(`At most two accidentals are supported in "${input}"`);
  }

  const accidental = (isSharp ? count : -count) as Accidental;
  return { letter, accidental };
}

export function tryParseNote(input: string): SpelledNote | null {
  try {
    return parseNote(input);
  } catch {
    return null;
  }
}

export function formatNote(note: SpelledNote): string {
  if (note.accidental > 0) {
    return `${note.letter}${'#'.repeat(note.accidental)}`;
  }
  if (note.accidental < 0) {
    return `${note.letter}${'b'.repeat(-note.accidental)}`;
  }
  return note.letter;
}

export function notePitchClass(note: SpelledNote): PitchClass {
  return toPitchClass(NATURAL_PITCH_CLASS[note.letter] + note.accidental);
}

export function notesEqual(a: SpelledNote, b: SpelledNote): boolean {
  return a.letter === b.letter && a.accidental === b.accidental;
}

export function notesEnharmonic(a: SpelledNote, b: SpelledNote): boolean {
  return notePitchClass(a) === notePitchClass(b);
}

export function accidentalCount(note: SpelledNote): number {
  return Math.abs(note.accidental);
}

export function noteFromPitchClass(
  pitchClass: PitchClass,
  preference: AccidentalPreference = 'sharp',
): SpelledNote {
  return preference === 'flat'
    ? FLAT_SPELLINGS[pitchClass]
    : SHARP_SPELLINGS[pitchClass];
}

export function transposeByInterval(
  note: SpelledNote,
  interval: Interval,
): SpelledNote {
  const letterIndex = LETTERS.indexOf(note.letter);
  const targetLetter = LETTERS[mod(letterIndex + interval.letterSteps, 7)];
  const targetPc = toPitchClass(notePitchClass(note) + interval.semitones);
  const naturalPc = NATURAL_PITCH_CLASS[targetLetter];

  let difference = mod(targetPc - naturalPc, 12);
  if (difference > 6) {
    difference -= 12;
  }

  if (difference < -2 || difference > 2) {
    throw new Error(
      `Interval requires an accidental beyond a double for ${formatNote(note)}`,
    );
  }

  return { letter: targetLetter, accidental: difference as Accidental };
}

export function transposeChromatic(
  note: SpelledNote,
  semitones: number,
  preference: AccidentalPreference = note.accidental < 0 ? 'flat' : 'sharp',
): SpelledNote {
  return noteFromPitchClass(
    toPitchClass(notePitchClass(note) + semitones),
    preference,
  );
}
