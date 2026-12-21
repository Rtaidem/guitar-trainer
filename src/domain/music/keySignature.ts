import { formatNote, type SpelledNote } from './notes';
import { buildScale } from './scales';

export type KeySignatureType = 'natural' | 'sharp' | 'flat';

export interface KeySignature {
  readonly type: KeySignatureType;
  readonly count: number;
  readonly value: number;
  readonly label: string;
}

const SHARP_LABELS = [
  'без знаков',
  '1 диез',
  '2 диеза',
  '3 диеза',
  '4 диеза',
  '5 диезов',
  '6 диезов',
  '7 диезов',
] as const;

const FLAT_LABELS = [
  'без знаков',
  '1 бемоль',
  '2 бемоля',
  '3 бемоля',
  '4 бемоля',
  '5 бемолей',
  '6 бемолей',
  '7 бемолей',
] as const;

export function getKeySignature(tonic: SpelledNote): KeySignature {
  const notes = buildScale(tonic, 'ionian');
  let sharps = 0;
  let flats = 0;

  for (const note of notes) {
    if (note.accidental > 1 || note.accidental < -1) {
      throw new Error(
        `No standard key signature for ${formatNote(tonic)} major`,
      );
    }
    if (note.accidental === 1) {
      sharps += 1;
    } else if (note.accidental === -1) {
      flats += 1;
    }
  }

  if (sharps > 0) {
    return {
      type: 'sharp',
      count: sharps,
      value: sharps,
      label: SHARP_LABELS[sharps],
    };
  }

  if (flats > 0) {
    return {
      type: 'flat',
      count: flats,
      value: -flats,
      label: FLAT_LABELS[flats],
    };
  }

  return {
    type: 'natural',
    count: 0,
    value: 0,
    label: SHARP_LABELS[0],
  };
}
