import { describe, expect, it } from 'vitest';
import {
  CIRCLE_SLOTS,
  getCircleEntries,
  getCircleIndexForPitchClass,
  getCircleStep,
  getKeyInfo,
  getRelativeMinor,
  getRelativeMinorName,
} from './circle';
import {
  formatNote,
  notePitchClass,
  parseNote,
  type PitchClass,
} from './notes';

describe('circle of fifths structure', () => {
  it('has twelve slots in clockwise fifths order with F#/Gb as one slot', () => {
    expect(CIRCLE_SLOTS).toHaveLength(12);
    expect(
      CIRCLE_SLOTS.map((slot) => slot.majorSpellings.map(formatNote)),
    ).toEqual([
      ['C'],
      ['G'],
      ['D'],
      ['A'],
      ['E'],
      ['B'],
      ['F#', 'Gb'],
      ['Db'],
      ['Ab'],
      ['Eb'],
      ['Bb'],
      ['F'],
    ]);
    expect(CIRCLE_SLOTS.map((slot) => slot.index)).toEqual([
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
    ]);
  });

  it('builds the default sharp-side circle with major keys, minors and signatures', () => {
    const entries = getCircleEntries();

    expect(entries).toHaveLength(12);
    expect(entries.map((entry) => entry.majorName)).toEqual([
      'C',
      'G',
      'D',
      'A',
      'E',
      'B',
      'F#',
      'Db',
      'Ab',
      'Eb',
      'Bb',
      'F',
    ]);
    expect(entries.map((entry) => entry.relativeMinorName)).toEqual([
      'Am',
      'Em',
      'Bm',
      'F#m',
      'C#m',
      'G#m',
      'D#m',
      'Bbm',
      'Fm',
      'Cm',
      'Gm',
      'Dm',
    ]);
    expect(entries.map((entry) => entry.keySignature.value)).toEqual([
      0, 1, 2, 3, 4, 5, 6, -5, -4, -3, -2, -1,
    ]);
    expect(entries.map((entry) => entry.index)).toEqual([
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
    ]);
    expect(entries[6].majorSpellings.map(formatNote)).toEqual(['F#', 'Gb']);
    expect(entries[6].relativeMinor).toEqual(parseNote('D#'));
    expect(entries[0].majorSpellings.map(formatNote)).toEqual(['C']);
  });

  it('switches the F#/Gb slot to Gb and Ebm in flat mode', () => {
    const entries = getCircleEntries('flat');
    const slot = entries[6];

    expect(slot.majorName).toBe('Gb');
    expect(slot.relativeMinorName).toBe('Ebm');
    expect(slot.relativeMinor).toEqual(parseNote('Eb'));
    expect(slot.keySignature).toEqual({
      type: 'flat',
      count: 6,
      value: -6,
      label: '6 бемолей',
    });
    expect(slot.majorSpellings.map(formatNote)).toEqual(['F#', 'Gb']);
    expect(entries.map((entry) => entry.majorName).slice(0, 6)).toEqual([
      'C',
      'G',
      'D',
      'A',
      'E',
      'B',
    ]);
    expect(entries.map((entry) => entry.majorName).slice(7)).toEqual([
      'Db',
      'Ab',
      'Eb',
      'Bb',
      'F',
    ]);
  });

  it.each([
    [0, 0],
    [1, 7],
    [2, 2],
    [3, 9],
    [4, 4],
    [5, 11],
    [6, 6],
    [7, 1],
    [8, 8],
    [9, 3],
    [10, 10],
    [11, 5],
  ] as const)('maps pitch class %i to circle slot %i', (pitchClass, expected) => {
    expect(getCircleIndexForPitchClass(pitchClass as PitchClass)).toBe(expected);
  });
});

describe('relative minors and neighbors', () => {
  it.each([
    ['C', 'A', 'Am', 'G', 'F'],
    ['G', 'E', 'Em', 'D', 'C'],
    ['D', 'B', 'Bm', 'A', 'G'],
    ['A', 'F#', 'F#m', 'E', 'D'],
    ['E', 'C#', 'C#m', 'B', 'A'],
    ['B', 'G#', 'G#m', 'F#', 'E'],
    ['F#', 'D#', 'D#m', 'C#', 'B'],
    ['Gb', 'Eb', 'Ebm', 'Db', 'Cb'],
    ['Db', 'Bb', 'Bbm', 'Ab', 'Gb'],
    ['Ab', 'F', 'Fm', 'Eb', 'Db'],
    ['Eb', 'C', 'Cm', 'Bb', 'Ab'],
    ['Bb', 'G', 'Gm', 'F', 'Eb'],
    ['F', 'D', 'Dm', 'C', 'Bb'],
    ['C#', 'A#', 'A#m', 'G#', 'F#'],
    ['Cb', 'Ab', 'Abm', 'Gb', 'Fb'],
  ] as const)(
    '%s major: relative minor %s, dominant %s, subdominant %s',
    (tonicName, minorName, minorKeyName, dominantName, subdominantName) => {
      const tonic = parseNote(tonicName);
      const info = getKeyInfo(tonic);

      expect(formatNote(info.tonic)).toBe(tonicName);
      expect(info.majorName).toBe(tonicName);
      expect(formatNote(getRelativeMinor(tonic))).toBe(minorName);
      expect(getRelativeMinorName(tonic)).toBe(minorKeyName);
      expect(formatNote(info.relativeMinor)).toBe(minorName);
      expect(info.relativeMinorName).toBe(minorKeyName);
      expect(formatNote(info.dominant)).toBe(dominantName);
      expect(formatNote(info.subdominant)).toBe(subdominantName);
      expect(info.circleIndex).toBe(
        getCircleIndexForPitchClass(notePitchClass(tonic)),
      );
    },
  );

  it('keeps key info signatures and circle indices consistent with the circle entries', () => {
    for (const entry of getCircleEntries()) {
      const info = getKeyInfo(entry.major);
      expect(info.keySignature).toEqual(entry.keySignature);
      expect(info.circleIndex).toBe(entry.index);
      expect(info.relativeMinor).toEqual(entry.relativeMinor);
      expect(info.relativeMinorName).toBe(entry.relativeMinorName);
    }
  });
});

describe('stepping around the circle', () => {
  const CLOCKWISE = [
    ['C', 'G', 'G', false],
    ['G', 'D', 'D', false],
    ['D', 'A', 'A', false],
    ['A', 'E', 'E', false],
    ['E', 'B', 'B', false],
    ['B', 'F#', 'F#', false],
    ['F#', 'C#', 'Db', true],
    ['Gb', 'Db', 'Db', false],
    ['Db', 'Ab', 'Ab', false],
    ['Ab', 'Eb', 'Eb', false],
    ['Eb', 'Bb', 'Bb', false],
    ['Bb', 'F', 'F', false],
    ['F', 'C', 'C', false],
  ] as const;

  const COUNTERCLOCKWISE = [
    ['C', 'F', 'F', false],
    ['G', 'C', 'C', false],
    ['D', 'G', 'G', false],
    ['A', 'D', 'D', false],
    ['E', 'A', 'A', false],
    ['B', 'E', 'E', false],
    ['F#', 'B', 'B', false],
    ['Gb', 'Cb', 'B', true],
    ['Db', 'Gb', 'Gb', false],
    ['Ab', 'Db', 'Db', false],
    ['Eb', 'Ab', 'Ab', false],
    ['Bb', 'Eb', 'Eb', false],
    ['F', 'Bb', 'Bb', false],
  ] as const;

  it.each(CLOCKWISE)(
    'clockwise from %s adds the dominant %s (circle slot %s), enharmonic=%s',
    (tonicName, nextName, circleName, enharmonic) => {
      const step = getCircleStep(parseNote(tonicName), 'clockwise');

      expect(step.direction).toBe('clockwise');
      expect(step.relation).toBe('dominant');
      expect(formatNote(step.next)).toBe(nextName);
      expect(formatNote(step.circleSpelling)).toBe(circleName);
      expect(step.enharmonicReplacement).toBe(enharmonic);
      expect(step.signatureDelta).toBe(1);
      expect(step.nextSignature.value).toBe(
        getKeyInfo(parseNote(tonicName)).keySignature.value + 1,
      );
    },
  );

  it.each(COUNTERCLOCKWISE)(
    'counterclockwise from %s adds the subdominant %s (circle slot %s), enharmonic=%s',
    (tonicName, nextName, circleName, enharmonic) => {
      const step = getCircleStep(parseNote(tonicName), 'counterclockwise');

      expect(step.direction).toBe('counterclockwise');
      expect(step.relation).toBe('subdominant');
      expect(formatNote(step.next)).toBe(nextName);
      expect(formatNote(step.circleSpelling)).toBe(circleName);
      expect(step.enharmonicReplacement).toBe(enharmonic);
      expect(step.signatureDelta).toBe(-1);
      expect(step.nextSignature.value).toBe(
        getKeyInfo(parseNote(tonicName)).keySignature.value - 1,
      );
    },
  );

  it('describes the enharmonic boundaries with the selected spelling', () => {
    expect(
      formatNote(getKeyInfo(parseNote('Gb')).dominant),
    ).toBe('Db');
    expect(
      getCircleStep(parseNote('Gb'), 'clockwise').nextSignature.label,
    ).toBe('5 бемолей');

    const fSharpToCSharp = getCircleStep(parseNote('F#'), 'clockwise');
    expect(formatNote(fSharpToCSharp.next)).toBe('C#');
    expect(fSharpToCSharp.nextSignature.label).toBe('7 диезов');
    expect(formatNote(fSharpToCSharp.circleSpelling)).toBe('Db');
    expect(fSharpToCSharp.enharmonicReplacement).toBe(true);

    const gFlatToCb = getCircleStep(parseNote('Gb'), 'counterclockwise');
    expect(formatNote(gFlatToCb.next)).toBe('Cb');
    expect(gFlatToCb.nextSignature.label).toBe('7 бемолей');
    expect(formatNote(gFlatToCb.circleSpelling)).toBe('B');
    expect(gFlatToCb.enharmonicReplacement).toBe(true);
  });

  it('rejects spellings that are not part of the circle slots', () => {
    expect(() => getCircleStep(parseNote('C#'), 'clockwise')).toThrow(/circle/i);
    expect(() => getCircleStep(parseNote('Cb'), 'counterclockwise')).toThrow(
      /circle/i,
    );
    expect(() => getCircleStep(parseNote('D'), 'sideways' as never)).toThrow(
      /direction/i,
    );
  });
});
