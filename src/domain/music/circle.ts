import { getKeySignature, type KeySignature } from './keySignature';
import {
  INTERVALS,
  formatNote,
  noteFromPitchClass,
  notePitchClass,
  parseNote,
  transposeByInterval,
  type AccidentalPreference,
  type PitchClass,
  type SpelledNote,
} from './notes';

export interface CircleSlot {
  readonly index: number;
  readonly majorSpellings: readonly SpelledNote[];
}

export interface CircleEntry {
  readonly index: number;
  readonly major: SpelledNote;
  readonly majorName: string;
  readonly majorSpellings: readonly SpelledNote[];
  readonly relativeMinor: SpelledNote;
  readonly relativeMinorName: string;
  readonly keySignature: KeySignature;
}

export interface KeyInfo {
  readonly tonic: SpelledNote;
  readonly majorName: string;
  readonly circleIndex: number;
  readonly keySignature: KeySignature;
  readonly relativeMinor: SpelledNote;
  readonly relativeMinorName: string;
  readonly dominant: SpelledNote;
  readonly subdominant: SpelledNote;
}

export type CircleDirection = 'clockwise' | 'counterclockwise';

export type KeyRelation = 'dominant' | 'subdominant';

export interface CircleStep {
  readonly direction: CircleDirection;
  readonly relation: KeyRelation;
  readonly next: SpelledNote;
  readonly nextSignature: KeySignature;
  readonly signatureDelta: number;
  readonly circleSpelling: SpelledNote;
  readonly enharmonicReplacement: boolean;
}

function buildCircleSlots(): CircleSlot[] {
  const sharpSide: SpelledNote[] = [parseNote('C')];
  for (let step = 0; step < 5; step += 1) {
    sharpSide.push(
      transposeByInterval(
        sharpSide[sharpSide.length - 1],
        INTERVALS.perfectFifth,
      ),
    );
  }

  const fSharp = transposeByInterval(sharpSide[5], INTERVALS.perfectFifth);
  const gFlat = noteFromPitchClass(notePitchClass(fSharp), 'flat');

  const flatSide: SpelledNote[] = [
    transposeByInterval(gFlat, INTERVALS.perfectFifth),
  ];
  for (let step = 0; step < 4; step += 1) {
    flatSide.push(
      transposeByInterval(
        flatSide[flatSide.length - 1],
        INTERVALS.perfectFifth,
      ),
    );
  }

  const majorSpellings: Array<readonly SpelledNote[]> = [
    ...sharpSide.map((note) => [note]),
    [fSharp, gFlat],
    ...flatSide.map((note) => [note]),
  ];

  return majorSpellings.map((spellings, index) => ({
    index,
    majorSpellings: spellings,
  }));
}

export const CIRCLE_SLOTS: readonly CircleSlot[] = buildCircleSlots();

const CIRCLE_SPELLING_SET: ReadonlySet<string> = new Set(
  CIRCLE_SLOTS.flatMap((slot) => slot.majorSpellings.map(formatNote)),
);

export function getCircleIndexForPitchClass(pitchClass: PitchClass): number {
  return (pitchClass * 7) % 12;
}

export function getRelativeMinor(tonic: SpelledNote): SpelledNote {
  return transposeByInterval(tonic, INTERVALS.majorSixth);
}

export function getRelativeMinorName(tonic: SpelledNote): string {
  return `${formatNote(getRelativeMinor(tonic))}m`;
}

export function getCircleEntries(
  preference: AccidentalPreference = 'sharp',
): readonly CircleEntry[] {
  return CIRCLE_SLOTS.map((slot) => {
    const useFlat = preference === 'flat' && slot.majorSpellings.length > 1;
    const major = slot.majorSpellings[useFlat ? 1 : 0];
    const relativeMinor = getRelativeMinor(major);

    return {
      index: slot.index,
      major,
      majorName: formatNote(major),
      majorSpellings: slot.majorSpellings,
      relativeMinor,
      relativeMinorName: `${formatNote(relativeMinor)}m`,
      keySignature: getKeySignature(major),
    };
  });
}

export function getKeyInfo(tonic: SpelledNote): KeyInfo {
  const relativeMinor = getRelativeMinor(tonic);

  return {
    tonic,
    majorName: formatNote(tonic),
    circleIndex: getCircleIndexForPitchClass(notePitchClass(tonic)),
    keySignature: getKeySignature(tonic),
    relativeMinor,
    relativeMinorName: `${formatNote(relativeMinor)}m`,
    dominant: transposeByInterval(tonic, INTERVALS.perfectFifth),
    subdominant: transposeByInterval(tonic, INTERVALS.perfectFourth),
  };
}

function getCircleSpellingForPitchClass(pitchClass: PitchClass): SpelledNote {
  const slot = CIRCLE_SLOTS[getCircleIndexForPitchClass(pitchClass)];
  return slot.majorSpellings[0];
}

export function getCircleStep(
  tonic: SpelledNote,
  direction: CircleDirection,
): CircleStep {
  if (direction !== 'clockwise' && direction !== 'counterclockwise') {
    throw new Error(`Unknown circle direction: ${String(direction)}`);
  }

  if (!CIRCLE_SPELLING_SET.has(formatNote(tonic))) {
    throw new Error(
      `Note ${formatNote(tonic)} is not a circle key spelling`,
    );
  }

  const clockwise = direction === 'clockwise';
  const next = transposeByInterval(
    tonic,
    clockwise ? INTERVALS.perfectFifth : INTERVALS.perfectFourth,
  );
  const fromSignature = getKeySignature(tonic);
  const nextSignature = getKeySignature(next);
  const enharmonicReplacement = !CIRCLE_SPELLING_SET.has(formatNote(next));
  const circleSpelling = enharmonicReplacement
    ? getCircleSpellingForPitchClass(notePitchClass(next))
    : next;

  return {
    direction,
    relation: clockwise ? 'dominant' : 'subdominant',
    next,
    nextSignature,
    signatureDelta: nextSignature.value - fromSignature.value,
    circleSpelling,
    enharmonicReplacement,
  };
}
