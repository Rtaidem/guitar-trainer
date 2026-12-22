import { getDiatonicChords, type Chord, type KeyQuality } from './chords';
import { getKeySignature, type KeySignature } from './keySignature';
import {
  INTERVALS,
  formatNote,
  noteFromPitchClass,
  notePitchClass,
  notesEqual,
  parseNote,
  transposeByInterval,
  type AccidentalPreference,
  type PitchClass,
  type SpelledNote,
} from './notes';

export type { KeyQuality } from './chords';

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

export interface CircleKeySelection {
  readonly tonic: SpelledNote;
  readonly quality: KeyQuality;
  readonly slotIndex: number;
}

export interface CircleKeyInput {
  readonly tonic: SpelledNote;
  readonly quality: KeyQuality;
}

export interface CircleChordBadge {
  /** Circle slot (0 = C, 1 = G, …, 11 = F). */
  readonly slotIndex: number;
  /** Ring of the slice: outer major keys or inner parallel minors. */
  readonly quality: KeyQuality;
  /** Roman numeral of the diatonic triad in the selected key. */
  readonly degree: string;
  /** Exact chord name in the selected key's spelling (e.g. C#, Abm). */
  readonly chordName: string;
  readonly chord: Chord;
  /**
   * True when the chord root is spelled exactly like the key on its slice.
   * False on enharmonic seam chords (for example C# major on the Db slice).
   */
  readonly matchesSliceLabel: boolean;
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

/**
 * Maps any spelled tonic and quality to an actual key on the circle:
 * outer major keys keep F#/Gb as chosen; inner parallel minors are normalized
 * to standard circle spellings (for example Gb minor → F#m).
 */
export function getCircleKeySelection(
  tonic: SpelledNote,
  quality: KeyQuality = 'major',
): CircleKeySelection {
  const pitchClass = notePitchClass(tonic);

  if (quality === 'major') {
    const slotIndex = getCircleIndexForPitchClass(pitchClass);
    const slot = CIRCLE_SLOTS[slotIndex];
    const isKnownSpelling = slot.majorSpellings.some((spelling) =>
      notesEqual(spelling, tonic),
    );
    return {
      tonic: isKnownSpelling ? tonic : slot.majorSpellings[0],
      quality,
      slotIndex,
    };
  }

  if (quality === 'minor') {
    const preference: AccidentalPreference =
      tonic.accidental < 0 ? 'flat' : 'sharp';
    const entry = getCircleEntries(preference).find(
      (candidate) => notePitchClass(candidate.relativeMinor) === pitchClass,
    );
    if (!entry) {
      throw new Error(
        `No parallel minor on the circle for ${formatNote(tonic)}`,
      );
    }
    return { tonic: entry.relativeMinor, quality, slotIndex: entry.index };
  }

  throw new Error(`Unknown key quality: ${String(quality)}`);
}

/**
 * Diatonic triads of the selected major or natural-minor key placed on the
 * circle slices where those chords exist as keys: major triads on the outer
 * ring, minor triads on the inner ring. Diminished triads (vii° / ii°) have no
 * key on the circle and are omitted.
 */
export function getCircleChordBadges(
  key: CircleKeyInput,
): readonly CircleChordBadge[] {
  const selection = getCircleKeySelection(key.tonic, key.quality);
  const preference: AccidentalPreference =
    selection.tonic.accidental < 0 ? 'flat' : 'sharp';
  const entries = getCircleEntries(preference);
  const chords = getDiatonicChords(selection.tonic, selection.quality);
  const badges: CircleChordBadge[] = [];

  for (const chord of chords) {
    if (chord.quality === 'diminished') {
      continue;
    }

    const rootPitchClass = notePitchClass(chord.root);
    const quality: KeyQuality = chord.quality === 'major' ? 'major' : 'minor';
    const slotIndex =
      quality === 'major'
        ? getCircleIndexForPitchClass(rootPitchClass)
        : getCircleIndexForPitchClass(
            ((rootPitchClass + 3) % 12) as PitchClass,
          );
    const entry = entries[slotIndex];
    const sliceKey = quality === 'major' ? entry.major : entry.relativeMinor;

    badges.push({
      slotIndex,
      quality,
      degree: chord.romanNumeral,
      chordName: chord.name,
      chord,
      matchesSliceLabel: notesEqual(chord.root, sliceKey),
    });
  }

  return badges.sort(
    (left, right) =>
      left.slotIndex - right.slotIndex ||
      (left.quality === right.quality ? 0 : left.quality === 'major' ? -1 : 1),
  );
}

/**
 * Circle step for the selected quality. Major keys use getCircleStep
 * unchanged; minor keys step between parallel minors of the next circle slot
 * (Am → Em clockwise, Am → Dm counterclockwise), preserving signature changes
 * and enharmonic seam replacements.
 */
export function getCircleKeyStep(
  tonic: SpelledNote,
  quality: KeyQuality,
  direction: CircleDirection,
): CircleStep {
  if (quality === 'major') {
    return getCircleStep(tonic, direction);
  }
  if (quality !== 'minor') {
    throw new Error(`Unknown key quality: ${String(quality)}`);
  }

  const parallelMajor = transposeByInterval(tonic, INTERVALS.minorThird);
  const majorStep = getCircleStep(parallelMajor, direction);

  return {
    ...majorStep,
    next: getRelativeMinor(majorStep.next),
    circleSpelling: getRelativeMinor(majorStep.circleSpelling),
  };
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
