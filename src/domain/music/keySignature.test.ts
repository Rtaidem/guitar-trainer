import { describe, expect, it } from 'vitest';
import { parseNote } from './notes';
import { getKeySignature } from './keySignature';

describe('major key signatures', () => {
  it.each([
    ['C', 'natural', 0, 0, 'без знаков'],
    ['G', 'sharp', 1, 1, '1 диез'],
    ['D', 'sharp', 2, 2, '2 диеза'],
    ['A', 'sharp', 3, 3, '3 диеза'],
    ['E', 'sharp', 4, 4, '4 диеза'],
    ['B', 'sharp', 5, 5, '5 диезов'],
    ['F#', 'sharp', 6, 6, '6 диезов'],
    ['C#', 'sharp', 7, 7, '7 диезов'],
    ['F', 'flat', 1, -1, '1 бемоль'],
    ['Bb', 'flat', 2, -2, '2 бемоля'],
    ['Eb', 'flat', 3, -3, '3 бемоля'],
    ['Ab', 'flat', 4, -4, '4 бемоля'],
    ['Db', 'flat', 5, -5, '5 бемолей'],
    ['Gb', 'flat', 6, -6, '6 бемолей'],
    ['Cb', 'flat', 7, -7, '7 бемолей'],
  ] as const)(
    '%s major has %i %s accidentals and label %s',
    (tonic, type, count, value, label) => {
      expect(getKeySignature(parseNote(tonic))).toEqual({
        type,
        count,
        value,
        label,
      });
    },
  );

  it('distinguishes enharmonic F# and Gb signatures', () => {
    const fSharp = getKeySignature(parseNote('F#'));
    const gFlat = getKeySignature(parseNote('Gb'));

    expect(fSharp.type).toBe('sharp');
    expect(fSharp.value).toBe(6);
    expect(gFlat.type).toBe('flat');
    expect(gFlat.value).toBe(-6);
  });

  it.each(['G#', 'D#', 'A#', 'E#', 'Fb'])(
    'rejects %s major because it needs double accidentals',
    (tonic) => {
      expect(() => getKeySignature(parseNote(tonic))).toThrow(/key signature/i);
    },
  );
});
