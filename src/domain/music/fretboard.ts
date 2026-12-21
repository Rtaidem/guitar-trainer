import { getKeySignature } from './keySignature';
import {
  INTERVALS,
  NATURAL_PITCH_CLASS,
  noteFromPitchClass,
  notePitchClass,
  parseNote,
  transposeByInterval,
  type AccidentalPreference,
  type PitchClass,
  type SpelledNote,
} from './notes';
import {
  buildScaleDetails,
  getModeParentMajor,
  isModeId,
  type ScaleId,
  type ScaleNote,
} from './scales';

export const MAX_FRET = 15;

export interface GuitarString {
  readonly index: number;
  readonly number: number;
  readonly openNote: SpelledNote;
  readonly openOctave: number;
  readonly openMidi: number;
}

export interface FretPosition {
  readonly stringIndex: number;
  readonly stringNumber: number;
  readonly fret: number;
  readonly midi: number;
  readonly pitchClass: PitchClass;
  readonly note: SpelledNote;
  readonly octave: number;
  readonly inScale: boolean;
  readonly degree: string | null;
  readonly isTonic: boolean;
}

export interface FretboardString {
  readonly string: GuitarString;
  readonly positions: readonly FretPosition[];
}

export interface Fretboard {
  readonly tonic: SpelledNote;
  readonly scaleId: ScaleId;
  readonly strings: readonly FretboardString[];
  readonly positions: readonly FretPosition[];
}

function midiFor(note: SpelledNote, octave: number): number {
  return (octave + 1) * 12 + NATURAL_PITCH_CLASS[note.letter] + note.accidental;
}

const TUNING_SPEC = [
  { number: 6, noteName: 'E', octave: 2 },
  { number: 5, noteName: 'A', octave: 2 },
  { number: 4, noteName: 'D', octave: 3 },
  { number: 3, noteName: 'G', octave: 3 },
  { number: 2, noteName: 'B', octave: 3 },
  { number: 1, noteName: 'E', octave: 4 },
] as const;

export const GUITAR_TUNING: readonly GuitarString[] = TUNING_SPEC.map(
  (spec, index) => {
    const openNote = parseNote(spec.noteName);
    return {
      index,
      number: spec.number,
      openNote,
      openOctave: spec.octave,
      openMidi: midiFor(openNote, spec.octave),
    };
  },
);

function getParentMajorForScale(
  tonic: SpelledNote,
  scaleId: ScaleId,
): SpelledNote {
  if (isModeId(scaleId)) {
    return getModeParentMajor(tonic, scaleId);
  }
  if (scaleId === 'majorPentatonic') {
    return tonic;
  }
  return transposeByInterval(tonic, INTERVALS.minorThird);
}

function determineSpellingPreference(
  tonic: SpelledNote,
  scaleId: ScaleId,
  details: readonly ScaleNote[],
): AccidentalPreference {
  let sharps = 0;
  let flats = 0;

  for (const detail of details) {
    if (detail.note.accidental > 0) {
      sharps += detail.note.accidental;
    } else if (detail.note.accidental < 0) {
      flats += -detail.note.accidental;
    }
  }

  if (flats > sharps) {
    return 'flat';
  }
  if (sharps > flats) {
    return 'sharp';
  }

  const parentMajor = getParentMajorForScale(tonic, scaleId);
  const signature = getKeySignature(parentMajor);
  return signature.type === 'flat' ? 'flat' : 'sharp';
}

export function getFretboard(
  tonic: SpelledNote,
  scaleId: ScaleId,
): Fretboard {
  const details = buildScaleDetails(tonic, scaleId);
  const detailByPitchClass = new Map<PitchClass, ScaleNote>();
  for (const detail of details) {
    detailByPitchClass.set(notePitchClass(detail.note), detail);
  }

  const preference = determineSpellingPreference(tonic, scaleId, details);

  const strings: FretboardString[] = GUITAR_TUNING.map((string) => {
    const positions: FretPosition[] = [];

    for (let fret = 0; fret <= MAX_FRET; fret += 1) {
      const midi = string.openMidi + fret;
      const pitchClass = (midi % 12) as PitchClass;
      const scaleDetail = detailByPitchClass.get(pitchClass);
      const note = scaleDetail
        ? scaleDetail.note
        : noteFromPitchClass(pitchClass, preference);
      const octave = Math.floor((midi - note.accidental) / 12) - 1;

      positions.push({
        stringIndex: string.index,
        stringNumber: string.number,
        fret,
        midi,
        pitchClass,
        note,
        octave,
        inScale: scaleDetail !== undefined,
        degree: scaleDetail ? scaleDetail.degree : null,
        isTonic: scaleDetail?.degree === '1',
      });
    }

    return { string, positions };
  });

  return {
    tonic,
    scaleId,
    strings,
    positions: strings.flatMap((string) => string.positions),
  };
}
