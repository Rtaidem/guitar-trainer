import { describe, expect, it } from 'vitest';
import {
  MINOR_PROGRESSION_IDS,
  PROGRESSION_IDS,
  getDiatonicChords,
  getMinorProgression,
  getMinorProgressions,
  getProgression,
  type MinorProgressionId,
} from './chords';
import {
  getCircleChordBadges,
  getCircleEntries,
  getCircleKeySelection,
  getCircleKeyStep,
  type KeyQuality,
} from './circle';
import { formatNote, parseNote } from './notes';

const ROMAN_MAJOR = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
const ROMAN_MINOR = ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'];

const MINOR_CHORD_REFERENCE: ReadonlyArray<{
  readonly key: string;
  readonly names: readonly string[];
}> = [
  { key: 'A', names: ['Am', 'Bdim', 'C', 'Dm', 'Em', 'F', 'G'] },
  { key: 'C', names: ['Cm', 'Ddim', 'Eb', 'Fm', 'Gm', 'Ab', 'Bb'] },
  { key: 'E', names: ['Em', 'F#dim', 'G', 'Am', 'Bm', 'C', 'D'] },
  { key: 'F#', names: ['F#m', 'G#dim', 'A', 'Bm', 'C#m', 'D', 'E'] },
  { key: 'Eb', names: ['Ebm', 'Fdim', 'Gb', 'Abm', 'Bbm', 'Cb', 'Db'] },
  { key: 'D', names: ['Dm', 'Edim', 'F', 'Gm', 'Am', 'Bb', 'C'] },
];

function badgeKey(badge: {
  readonly slotIndex: number;
  readonly quality: KeyQuality;
}): string {
  return `${badge.slotIndex}:${badge.quality}`;
}

describe('natural minor diatonic chords', () => {
  it.each(MINOR_CHORD_REFERENCE)(
    'builds the seven natural-minor triads in $key',
    ({ key, names }) => {
      const chords = getDiatonicChords(parseNote(key), 'minor');

      expect(chords.map((chord) => chord.name)).toEqual(names);
      expect(chords.map((chord) => chord.romanNumeral)).toEqual(ROMAN_MINOR);
    },
  );

  it('keeps the major quality default unchanged', () => {
    const defaultChords = getDiatonicChords(parseNote('C'));
    const majorChords = getDiatonicChords(parseNote('C'), 'major');

    expect(defaultChords).toEqual(majorChords);
    expect(majorChords.map((chord) => chord.romanNumeral)).toEqual(ROMAN_MAJOR);
  });

  it('spells every chord tone of A minor and Eb minor correctly', () => {
    const aMinor = getDiatonicChords(parseNote('A'), 'minor');
    expect(aMinor.map((chord) => chord.notes.map(formatNote))).toEqual([
      ['A', 'C', 'E'],
      ['B', 'D', 'F'],
      ['C', 'E', 'G'],
      ['D', 'F', 'A'],
      ['E', 'G', 'B'],
      ['F', 'A', 'C'],
      ['G', 'B', 'D'],
    ]);

    const ebMinor = getDiatonicChords(parseNote('Eb'), 'minor');
    expect(ebMinor[5].name).toBe('Cb');
    expect(ebMinor[5].notes.map(formatNote)).toEqual(['Cb', 'Eb', 'Gb']);
    expect(ebMinor[6].name).toBe('Db');
  });
});

describe('natural minor progressions', () => {
  it('defines four natural-minor progressions in order', () => {
    expect(MINOR_PROGRESSION_IDS).toEqual([
      'i-VI-III-VII',
      'i-iv-v',
      'i-VII-VI',
      'i-VI-VII',
    ]);
    expect(PROGRESSION_IDS).toHaveLength(4);
  });

  it('transposes each minor progression from A minor', () => {
    const expected: ReadonlyArray<readonly string[]> = [
      ['Am', 'F', 'C', 'G'],
      ['Am', 'Dm', 'Em'],
      ['Am', 'G', 'F'],
      ['Am', 'F', 'G'],
    ];

    MINOR_PROGRESSION_IDS.forEach((id, index) => {
      const progression = getMinorProgression(parseNote('A'), id);

      expect(progression.id).toBe(id);
      expect(progression.tonic).toEqual(parseNote('A'));
      expect(progression.chords.map((chord) => chord.name)).toEqual(
        expected[index],
      );
    });
  });

  it('returns all minor progressions and rejects unknown ids', () => {
    expect(
      getMinorProgressions(parseNote('D')).map(
        (progression) => progression.id,
      ),
    ).toEqual([...MINOR_PROGRESSION_IDS]);
    expect(
      getMinorProgression(parseNote('D'), 'i-VI-III-VII').chords.map(
        (chord) => chord.name,
      ),
    ).toEqual(['Dm', 'Bb', 'F', 'C']);

    expect(() =>
      getMinorProgression(parseNote('A'), 'I-V-vi-IV' as MinorProgressionId),
    ).toThrow(/progression/i);
  });

  it('keeps major progressions untouched', () => {
    expect(
      getProgression(parseNote('C'), 'I-V-vi-IV').chords.map(
        (chord) => chord.name,
      ),
    ).toEqual(['C', 'G', 'Am', 'F']);
  });
});

describe('circle key selection', () => {
  it('normalizes major keys to the circle spelling and slot', () => {
    expect(getCircleKeySelection(parseNote('C'), 'major')).toEqual({
      tonic: parseNote('C'),
      quality: 'major',
      slotIndex: 0,
    });
    expect(getCircleKeySelection(parseNote('A#'), 'major')).toEqual({
      tonic: parseNote('Bb'),
      quality: 'major',
      slotIndex: 10,
    });
    expect(getCircleKeySelection(parseNote('C#'), 'major')).toEqual({
      tonic: parseNote('Db'),
      quality: 'major',
      slotIndex: 7,
    });
    expect(getCircleKeySelection(parseNote('F#'), 'major')).toEqual({
      tonic: parseNote('F#'),
      quality: 'major',
      slotIndex: 6,
    });
    expect(getCircleKeySelection(parseNote('Gb'), 'major')).toEqual({
      tonic: parseNote('Gb'),
      quality: 'major',
      slotIndex: 6,
    });
  });

  it('normalizes minor keys to the inner-ring key of the same pitch class', () => {
    expect(getCircleKeySelection(parseNote('A'), 'minor')).toEqual({
      tonic: parseNote('A'),
      quality: 'minor',
      slotIndex: 0,
    });
    expect(getCircleKeySelection(parseNote('F#'), 'minor')).toEqual({
      tonic: parseNote('F#'),
      quality: 'minor',
      slotIndex: 3,
    });
    expect(getCircleKeySelection(parseNote('D#'), 'minor')).toEqual({
      tonic: parseNote('D#'),
      quality: 'minor',
      slotIndex: 6,
    });
    expect(getCircleKeySelection(parseNote('Eb'), 'minor')).toEqual({
      tonic: parseNote('Eb'),
      quality: 'minor',
      slotIndex: 6,
    });
    expect(getCircleKeySelection(parseNote('Gb'), 'minor')).toEqual({
      tonic: parseNote('F#'),
      quality: 'minor',
      slotIndex: 3,
    });
    expect(getCircleKeySelection(parseNote('C#'), 'minor')).toEqual({
      tonic: parseNote('C#'),
      quality: 'minor',
      slotIndex: 4,
    });
  });

  it('defaults to the major quality', () => {
    expect(getCircleKeySelection(parseNote('C'))).toEqual({
      tonic: parseNote('C'),
      quality: 'major',
      slotIndex: 0,
    });
  });
});

describe('circle chord degree badges', () => {
  it('places the six diatonic triads of C major on the correct ring slices', () => {
    const badges = getCircleChordBadges({
      tonic: parseNote('C'),
      quality: 'major',
    });

    expect(
      badges.map((badge) => ({
        key: badgeKey(badge),
        degree: badge.degree,
        chord: badge.chordName,
        exact: badge.matchesSliceLabel,
      })),
    ).toEqual([
      { key: '0:major', degree: 'I', chord: 'C', exact: true },
      { key: '0:minor', degree: 'vi', chord: 'Am', exact: true },
      { key: '1:major', degree: 'V', chord: 'G', exact: true },
      { key: '1:minor', degree: 'iii', chord: 'Em', exact: true },
      { key: '11:major', degree: 'IV', chord: 'F', exact: true },
      { key: '11:minor', degree: 'ii', chord: 'Dm', exact: true },
    ]);
  });

  it('places the six diatonic triads of A minor on the correct ring slices', () => {
    const badges = getCircleChordBadges({
      tonic: parseNote('A'),
      quality: 'minor',
    });

    expect(
      badges.map((badge) => ({
        key: badgeKey(badge),
        degree: badge.degree,
        chord: badge.chordName,
        exact: badge.matchesSliceLabel,
      })),
    ).toEqual([
      { key: '0:major', degree: 'III', chord: 'C', exact: true },
      { key: '0:minor', degree: 'i', chord: 'Am', exact: true },
      { key: '1:major', degree: 'VII', chord: 'G', exact: true },
      { key: '1:minor', degree: 'v', chord: 'Em', exact: true },
      { key: '11:major', degree: 'VI', chord: 'F', exact: true },
      { key: '11:minor', degree: 'iv', chord: 'Dm', exact: true },
    ]);
  });

  it('covers all 12 major and 12 minor keys with six unique badges each', () => {
    const majorEntries = getCircleEntries('sharp');
    const keys = [
      ...majorEntries.map((entry) => ({
        tonic: entry.major,
        quality: 'major' as const,
      })),
      ...majorEntries.map((entry) => ({
        tonic: entry.relativeMinor,
        quality: 'minor' as const,
      })),
    ];

    for (const key of keys) {
      const badges = getCircleChordBadges(key);
      const expectedChords = getDiatonicChords(key.tonic, key.quality).filter(
        (chord) => chord.quality !== 'diminished',
      );

      expect(badges, `${formatNote(key.tonic)} ${key.quality}`).toHaveLength(6);
      expect(new Set(badges.map(badgeKey)).size).toBe(6);
      expect(
        badges.every(
          (badge) =>
            badge.quality === 'major' || badge.quality === 'minor',
        ),
      ).toBe(true);
      expect(badges.map((badge) => badge.degree).sort()).toEqual(
        expectedChords.map((chord) => chord.romanNumeral).sort(),
      );
      expect(badges.map((badge) => badge.chordName).sort()).toEqual(
        expectedChords.map((chord) => chord.name).sort(),
      );
    }
  });

  it('keeps true chord spellings on enharmonic seam keys', () => {
    const fSharpMajor = getCircleChordBadges({
      tonic: parseNote('F#'),
      quality: 'major',
    });
    const fSharpByDegree = new Map(
      fSharpMajor.map((badge) => [badge.degree, badge]),
    );

    expect(fSharpByDegree.get('V')).toMatchObject({
      slotIndex: 7,
      quality: 'major',
      chordName: 'C#',
      matchesSliceLabel: false,
    });
    expect(fSharpByDegree.get('iii')).toMatchObject({
      slotIndex: 7,
      quality: 'minor',
      chordName: 'A#m',
      matchesSliceLabel: false,
    });
    expect(fSharpByDegree.get('I')).toMatchObject({
      slotIndex: 6,
      quality: 'major',
      chordName: 'F#',
      matchesSliceLabel: true,
    });

    const gbMajor = getCircleChordBadges({
      tonic: parseNote('Gb'),
      quality: 'major',
    });
    const gbByDegree = new Map(
      gbMajor.map((badge) => [badge.degree, badge]),
    );
    expect(gbByDegree.get('IV')).toMatchObject({
      slotIndex: 5,
      quality: 'major',
      chordName: 'Cb',
      matchesSliceLabel: false,
    });
    expect(gbByDegree.get('ii')).toMatchObject({
      slotIndex: 5,
      quality: 'minor',
      chordName: 'Abm',
      matchesSliceLabel: false,
    });

    const ebm = getCircleChordBadges({
      tonic: parseNote('Eb'),
      quality: 'minor',
    });
    const ebmByDegree = new Map(ebm.map((badge) => [badge.degree, badge]));
    expect(ebmByDegree.get('iv')).toMatchObject({
      slotIndex: 5,
      quality: 'minor',
      chordName: 'Abm',
      matchesSliceLabel: false,
    });
    expect(ebmByDegree.get('VI')).toMatchObject({
      slotIndex: 5,
      quality: 'major',
      chordName: 'Cb',
      matchesSliceLabel: false,
    });
  });
});

describe('circle steps for major and minor keys', () => {
  it('keeps major steps unchanged', () => {
    const clockwise = getCircleKeyStep(parseNote('C'), 'major', 'clockwise');
    expect(clockwise.next).toEqual(parseNote('G'));
    expect(clockwise.nextSignature.label).toBe('1 диез');
    expect(clockwise.enharmonicReplacement).toBe(false);

    const counterclockwise = getCircleKeyStep(
      parseNote('C'),
      'major',
      'counterclockwise',
    );
    expect(counterclockwise.next).toEqual(parseNote('F'));
    expect(counterclockwise.nextSignature.label).toBe('1 бемоль');
  });

  it('steps between parallel minors in both directions', () => {
    const fromA = getCircleKeyStep(parseNote('A'), 'minor', 'clockwise');
    expect(formatNote(fromA.next)).toBe('E');
    expect(fromA.nextSignature.label).toBe('1 диез');
    expect(fromA.enharmonicReplacement).toBe(false);

    const fromDm = getCircleKeyStep(parseNote('A'), 'minor', 'counterclockwise');
    expect(formatNote(fromDm.next)).toBe('D');
    expect(fromDm.nextSignature.label).toBe('1 бемоль');
  });

  it('handles enharmonic boundaries for minor keys', () => {
    const fromDSharpMinor = getCircleKeyStep(
      parseNote('D#'),
      'minor',
      'clockwise',
    );
    expect(formatNote(fromDSharpMinor.next)).toBe('A#');
    expect(fromDSharpMinor.nextSignature.label).toBe('7 диезов');
    expect(fromDSharpMinor.enharmonicReplacement).toBe(true);
    expect(formatNote(fromDSharpMinor.circleSpelling)).toBe('Bb');

    const fromEFlatMinor = getCircleKeyStep(
      parseNote('Eb'),
      'minor',
      'clockwise',
    );
    expect(formatNote(fromEFlatMinor.next)).toBe('Bb');
    expect(fromEFlatMinor.nextSignature.label).toBe('5 бемолей');
    expect(fromEFlatMinor.enharmonicReplacement).toBe(false);

    const fromEFlatMinorBack = getCircleKeyStep(
      parseNote('Eb'),
      'minor',
      'counterclockwise',
    );
    expect(formatNote(fromEFlatMinorBack.next)).toBe('Ab');
    expect(fromEFlatMinorBack.nextSignature.label).toBe('7 бемолей');
    expect(fromEFlatMinorBack.enharmonicReplacement).toBe(true);
    expect(formatNote(fromEFlatMinorBack.circleSpelling)).toBe('G#');
  });

  it('matches the parallel major signature change for all 12 minor keys', () => {
    for (const entry of getCircleEntries('sharp')) {
      const majorStep = getCircleKeyStep(entry.major, 'major', 'clockwise');
      const minorStep = getCircleKeyStep(
        entry.relativeMinor,
        'minor',
        'clockwise',
      );

      expect(minorStep.nextSignature).toEqual(majorStep.nextSignature);
      expect(minorStep.signatureDelta).toBe(majorStep.signatureDelta);
      expect(minorStep.enharmonicReplacement).toBe(
        majorStep.enharmonicReplacement,
      );
    }
  });
});
