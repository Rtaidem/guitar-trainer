import { describe, expect, it } from 'vitest';
import {
  A4_DEFAULT,
  A4_MAX,
  A4_MIN,
  centsBetween,
  clampA4,
  findNearestString,
  getChromaticReading,
  getStringFrequency,
  getStringLabel,
  getStringReading,
  midiToFrequency,
  noteWithOctaveToMidi,
  type TuningString,
} from './tunings';
import { formatNote, parseNote } from './notes';

function string(number: number, note: string, octave: number): TuningString {
  return { number, note: parseNote(note), octave };
}

const GUITAR_STANDARD: readonly TuningString[] = [
  string(6, 'E', 2),
  string(5, 'A', 2),
  string(4, 'D', 3),
  string(3, 'G', 3),
  string(2, 'B', 3),
  string(1, 'E', 4),
];

describe('tuning math', () => {
  it('clamps and normalizes the A4 calibration', () => {
    expect(A4_DEFAULT).toBe(440);
    expect(A4_MIN).toBe(430);
    expect(A4_MAX).toBe(450);
    expect(clampA4(440.4)).toBe(440);
    expect(clampA4(429)).toBe(430);
    expect(clampA4(451)).toBe(450);
    expect(clampA4(Number.NaN)).toBe(440);
  });

  it('converts spelled notes and octaves to MIDI numbers', () => {
    expect(noteWithOctaveToMidi(parseNote('C'), 4)).toBe(60);
    expect(noteWithOctaveToMidi(parseNote('A'), 4)).toBe(69);
    expect(noteWithOctaveToMidi(parseNote('E'), 2)).toBe(40);
    expect(noteWithOctaveToMidi(parseNote('E'), 1)).toBe(28);
    expect(noteWithOctaveToMidi(parseNote('B'), 0)).toBe(23);
    expect(noteWithOctaveToMidi(parseNote('A'), 0)).toBe(21);
    expect(noteWithOctaveToMidi(parseNote('Eb'), 2)).toBe(39);
    expect(noteWithOctaveToMidi(parseNote('F#'), 3)).toBe(54);
  });

  it('computes equal-tempered frequencies around A4 = 440 Hz', () => {
    expect(midiToFrequency(69)).toBeCloseTo(440, 5);
    expect(midiToFrequency(60)).toBeCloseTo(261.6256, 3);
    expect(midiToFrequency(40)).toBeCloseTo(82.4069, 3);
    expect(midiToFrequency(28)).toBeCloseTo(41.2034, 3);
    expect(midiToFrequency(23)).toBeCloseTo(30.8677, 3);
    expect(midiToFrequency(21)).toBeCloseTo(27.5, 3);
    expect(midiToFrequency(69, 432)).toBeCloseTo(432, 5);
    expect(midiToFrequency(69, 442)).toBeCloseTo(442, 5);
  });

  it('returns string labels and frequencies with the selected A4', () => {
    expect(GUITAR_STANDARD.map(getStringLabel)).toEqual([
      'E2',
      'A2',
      'D3',
      'G3',
      'B3',
      'E4',
    ]);
    expect(getStringFrequency(GUITAR_STANDARD[0])).toBeCloseTo(82.4069, 3);
    expect(getStringFrequency(GUITAR_STANDARD[5])).toBeCloseTo(329.6276, 3);
    expect(getStringFrequency(GUITAR_STANDARD[5], 442)).toBeCloseTo(
      329.6276 * (442 / 440),
      2,
    );
  });

  it('computes cents between detected and target frequencies', () => {
    expect(centsBetween(440, 440)).toBe(0);
    expect(centsBetween(880, 440)).toBeCloseTo(1200, 6);
    expect(centsBetween(220, 440)).toBeCloseTo(-1200, 6);
    expect(centsBetween(452, 440)).toBeCloseTo(46.99, 1);
    expect(centsBetween(432, 440)).toBeCloseTo(-31.77, 1);
  });

  it('reads the nearest chromatic note and cents for any frequency', () => {
    const a4 = getChromaticReading(440);
    expect(a4.noteName).toBe('A4');
    expect(formatNote(a4.note)).toBe('A');
    expect(a4.octave).toBe(4);
    expect(a4.targetFrequency).toBeCloseTo(440, 5);
    expect(a4.cents).toBeCloseTo(0, 5);

    const detuned = getChromaticReading(452);
    expect(detuned.noteName).toBe('A4');
    expect(detuned.cents).toBeCloseTo(46.99, 1);

    expect(getChromaticReading(110).noteName).toBe('A2');
    expect(getChromaticReading(82.41).noteName).toBe('E2');
    expect(getChromaticReading(41.2).noteName).toBe('E1');
    expect(getChromaticReading(30.87).noteName).toBe('B0');
    expect(getChromaticReading(523.25).noteName).toBe('C5');
    expect(getChromaticReading(277.18).noteName).toBe('C#4');

    const calibrated = getChromaticReading(432, 432);
    expect(calibrated.noteName).toBe('A4');
    expect(calibrated.cents).toBeCloseTo(0, 5);
    expect(getChromaticReading(440, 432).cents).toBeGreaterThan(0);
  });

  it('finds the nearest guitar string and measures cents to it', () => {
    const closeToA2 = findNearestString(110.5, GUITAR_STANDARD);
    expect(closeToA2?.string.number).toBe(5);
    expect(closeToA2?.stringLabel).toBe('A2');
    expect(closeToA2?.targetFrequency).toBeCloseTo(110, 5);
    expect(closeToA2?.cents).toBeCloseTo(7.85, 1);

    const lowE = findNearestString(82.4, GUITAR_STANDARD);
    expect(lowE?.string.number).toBe(6);
    expect(lowE?.stringLabel).toBe('E2');

    const highE = findNearestString(330, GUITAR_STANDARD);
    expect(highE?.string.number).toBe(1);
    expect(highE?.stringLabel).toBe('E4');

    expect(findNearestString(110, [])).toBeNull();
  });

  it('calculates a reading for an explicitly selected string', () => {
    const reading = getStringReading(108.5, GUITAR_STANDARD[1]);
    expect(reading.string.number).toBe(5);
    expect(reading.stringLabel).toBe('A2');
    expect(reading.targetFrequency).toBeCloseTo(110, 5);
    expect(reading.cents).toBeCloseTo(-23.79, 1);
  });
});
