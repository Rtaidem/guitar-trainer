import {
  formatNote,
  noteFromPitchClass,
  notePitchClass,
  type PitchClass,
  type SpelledNote,
} from './notes';

export const A4_DEFAULT = 440;
export const A4_MIN = 430;
export const A4_MAX = 450;

export type TuningInstrument = 'guitar' | 'bass';

export interface TuningString {
  readonly number: number;
  readonly note: SpelledNote;
  readonly octave: number;
}

export interface TuningPreset {
  readonly id: string;
  readonly instrument: TuningInstrument;
  readonly stringCount: number;
  readonly name: string;
  readonly strings: readonly TuningString[];
}

export interface ChromaticReading {
  readonly midi: number;
  readonly note: SpelledNote;
  readonly octave: number;
  readonly noteName: string;
  readonly frequency: number;
  readonly targetFrequency: number;
  readonly cents: number;
}

export interface StringReading {
  readonly string: TuningString;
  readonly stringLabel: string;
  readonly targetFrequency: number;
  readonly cents: number;
}

export function clampA4(value: number): number {
  if (!Number.isFinite(value)) {
    return A4_DEFAULT;
  }
  return Math.min(A4_MAX, Math.max(A4_MIN, Math.round(value)));
}

export function noteWithOctaveToMidi(
  note: SpelledNote,
  octave: number,
): number {
  return (octave + 1) * 12 + notePitchClass(note);
}

export function midiToFrequency(
  midi: number,
  a4: number = A4_DEFAULT,
): number {
  return a4 * 2 ** ((midi - 69) / 12);
}

export function getStringLabel(string: TuningString): string {
  return `${formatNote(string.note)}${string.octave}`;
}

export function getStringFrequency(
  string: TuningString,
  a4: number = A4_DEFAULT,
): number {
  return midiToFrequency(noteWithOctaveToMidi(string.note, string.octave), a4);
}

export function centsBetween(
  frequency: number,
  targetFrequency: number,
): number {
  return 1200 * Math.log2(frequency / targetFrequency);
}

export function getChromaticReading(
  frequency: number,
  a4: number = A4_DEFAULT,
): ChromaticReading {
  const midi = Math.round(69 + 12 * Math.log2(frequency / a4));
  const pitchClass = (((midi % 12) + 12) % 12) as PitchClass;
  const note = noteFromPitchClass(pitchClass, 'sharp');
  const octave = Math.floor(midi / 12) - 1;
  const targetFrequency = midiToFrequency(midi, a4);
  return {
    midi,
    note,
    octave,
    noteName: `${formatNote(note)}${octave}`,
    frequency,
    targetFrequency,
    cents: centsBetween(frequency, targetFrequency),
  };
}

export function getStringReading(
  frequency: number,
  string: TuningString,
  a4: number = A4_DEFAULT,
): StringReading {
  const targetFrequency = getStringFrequency(string, a4);
  return {
    string,
    stringLabel: getStringLabel(string),
    targetFrequency,
    cents: centsBetween(frequency, targetFrequency),
  };
}

export function findNearestString(
  frequency: number,
  strings: readonly TuningString[],
  a4: number = A4_DEFAULT,
): StringReading | null {
  let best: StringReading | null = null;
  for (const string of strings) {
    const reading = getStringReading(frequency, string, a4);
    if (
      best === null ||
      Math.abs(reading.cents) < Math.abs(best.cents)
    ) {
      best = reading;
    }
  }
  return best;
}
