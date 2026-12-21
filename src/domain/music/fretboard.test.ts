import { describe, expect, it } from 'vitest';
import {
  GUITAR_TUNING,
  MAX_FRET,
  getFretboard,
} from './fretboard';
import {
  accidentalCount,
  formatNote,
  notePitchClass,
  parseNote,
  type PitchClass,
} from './notes';
import {
  SCALE_IDS,
  buildScaleDetails,
  chooseScaleTonic,
} from './scales';

describe('standard guitar tuning', () => {
  it('uses standard E A D G B E tuning from low to high', () => {
    expect(GUITAR_TUNING).toHaveLength(6);
    expect(GUITAR_TUNING.map((string) => formatNote(string.openNote))).toEqual([
      'E',
      'A',
      'D',
      'G',
      'B',
      'E',
    ]);
    expect(GUITAR_TUNING.map((string) => string.openOctave)).toEqual([
      2, 2, 3, 3, 3, 4,
    ]);
    expect(GUITAR_TUNING.map((string) => string.openMidi)).toEqual([
      40, 45, 50, 55, 59, 64,
    ]);
    expect(GUITAR_TUNING.map((string) => string.index)).toEqual([
      0, 1, 2, 3, 4, 5,
    ]);
    expect(GUITAR_TUNING.map((string) => string.number)).toEqual([
      6, 5, 4, 3, 2, 1,
    ]);
  });

  it('supports frets 0 through 15', () => {
    expect(MAX_FRET).toBe(15);
  });
});

describe('fretboard positions', () => {
  it('builds six strings with sixteen positions each (96 total)', () => {
    const board = getFretboard(parseNote('C'), 'ionian');

    expect(board.tonic).toEqual(parseNote('C'));
    expect(board.scaleId).toBe('ionian');
    expect(board.strings).toHaveLength(6);
    expect(board.positions).toHaveLength(96);

    board.strings.forEach((string, stringIndex) => {
      expect(string.string).toBe(GUITAR_TUNING[stringIndex]);
      expect(string.positions).toHaveLength(16);
      string.positions.forEach((position, fret) => {
        expect(position.stringIndex).toBe(stringIndex);
        expect(position.stringNumber).toBe(GUITAR_TUNING[stringIndex].number);
        expect(position.fret).toBe(fret);
        expect(position.midi).toBe(
          GUITAR_TUNING[stringIndex].openMidi + fret,
        );
        expect(position.pitchClass).toBe(position.midi % 12);
      });
    });

    expect(
      board.positions.map((position) => `${position.stringIndex}:${position.fret}`),
    ).toEqual(
      board.strings.flatMap((string) =>
        string.positions.map(
          (position) => `${position.stringIndex}:${position.fret}`,
        ),
      ),
    );
    expect(new Set(board.positions.map((position) => `${position.stringIndex}:${position.fret}`)).size).toBe(96);
  });

  it('shows notes, octaves and degrees for C major on the low E string', () => {
    const board = getFretboard(parseNote('C'), 'ionian');
    const lowE = board.strings[0].positions;

    expect(
      lowE.map((position) => `${formatNote(position.note)}${position.octave}`),
    ).toEqual([
      'E2',
      'F2',
      'F#2',
      'G2',
      'G#2',
      'A2',
      'A#2',
      'B2',
      'C3',
      'C#3',
      'D3',
      'D#3',
      'E3',
      'F3',
      'F#3',
      'G3',
    ]);
    expect(lowE.map((position) => position.inScale)).toEqual([
      true,
      true,
      false,
      true,
      false,
      true,
      false,
      true,
      true,
      false,
      true,
      false,
      true,
      true,
      false,
      true,
    ]);
    expect(lowE.map((position) => position.degree)).toEqual([
      '3',
      '4',
      null,
      '5',
      null,
      '6',
      null,
      '7',
      '1',
      null,
      '2',
      null,
      '3',
      '4',
      null,
      '5',
    ]);
    expect(lowE[8].isTonic).toBe(true);
    expect(lowE[0].isTonic).toBe(false);
    expect(lowE.filter((position) => position.isTonic)).toHaveLength(1);
  });

  it('shows open string degrees in C major', () => {
    const board = getFretboard(parseNote('C'), 'ionian');
    const openStrings = board.strings.map((string) => string.positions[0]);

    expect(
      openStrings.map((position) => [
        formatNote(position.note),
        position.octave,
        position.degree,
      ]),
    ).toEqual([
      ['E', 2, '3'],
      ['A', 2, '6'],
      ['D', 3, '2'],
      ['G', 3, '5'],
      ['B', 3, '7'],
      ['E', 4, '3'],
    ]);
  });

  it('shows C Dorian spelling and degrees along the low E string', () => {
    const board = getFretboard(parseNote('C'), 'dorian');
    const lowE = board.strings[0].positions;

    expect(
      lowE.map((position) => `${formatNote(position.note)}${position.octave}`),
    ).toEqual([
      'E2',
      'F2',
      'Gb2',
      'G2',
      'Ab2',
      'A2',
      'Bb2',
      'B2',
      'C3',
      'Db3',
      'D3',
      'Eb3',
      'E3',
      'F3',
      'Gb3',
      'G3',
    ]);
    expect(lowE.map((position) => position.degree)).toEqual([
      null,
      '4',
      null,
      '5',
      null,
      '6',
      'b7',
      null,
      '1',
      null,
      '2',
      'b3',
      null,
      '4',
      null,
      '5',
    ]);
    expect(lowE[8].isTonic).toBe(true);
  });

  it('keeps F# Ionian and Gb Ionian spellings and octaves consistent', () => {
    const fSharp = getFretboard(parseNote('F#'), 'ionian');
    const gFlat = getFretboard(parseNote('Gb'), 'ionian');

    const fSharpBOpen = fSharp.strings[4].positions[0];
    const gFlatBOpen = gFlat.strings[4].positions[0];

    expect(fSharpBOpen.inScale).toBe(true);
    expect(fSharpBOpen.degree).toBe('4');
    expect(formatNote(fSharpBOpen.note)).toBe('B');
    expect(fSharpBOpen.octave).toBe(3);

    expect(gFlatBOpen.inScale).toBe(true);
    expect(gFlatBOpen.degree).toBe('4');
    expect(formatNote(gFlatBOpen.note)).toBe('Cb');
    expect(gFlatBOpen.octave).toBe(4);

    expect(
      gFlat.strings[4].positions[2].degree,
    ).toBe('5');
    expect(formatNote(gFlat.strings[4].positions[2].note)).toBe('Db');
    expect(gFlat.strings[4].positions[2].octave).toBe(4);

    for (const position of fSharp.positions.filter((item) => item.inScale)) {
      expect(accidentalCount(position.note)).toBeLessThanOrEqual(1);
    }
    for (const position of gFlat.positions.filter((item) => item.inScale)) {
      expect(accidentalCount(position.note)).toBeLessThanOrEqual(1);
    }
  });

  it('marks tonic positions with degree 1 on several strings', () => {
    const board = getFretboard(parseNote('Gb'), 'ionian');
    const tonicPositions = board.positions.filter(
      (position) => position.isTonic,
    );

    expect(tonicPositions).toHaveLength(8);
    expect(
      tonicPositions.map(
        (position) =>
          `${position.stringNumber}:${position.fret}:${formatNote(position.note)}${position.octave}`,
      ),
    ).toEqual([
      '6:2:Gb2',
      '6:14:Gb3',
      '5:9:Gb3',
      '4:4:Gb3',
      '3:11:Gb4',
      '2:7:Gb4',
      '1:2:Gb4',
      '1:14:Gb5',
    ]);
  });
});

describe('fretboard consistency with the scale core', () => {
  it('matches scale notes and degrees for all 12 tonics and 9 scales', () => {
    for (let pc = 0; pc < 12; pc += 1) {
      for (const scaleId of SCALE_IDS) {
        const tonic = chooseScaleTonic(pc as PitchClass, scaleId);
        const details = buildScaleDetails(tonic, scaleId);
        const byPitchClass = new Map(
          details.map((detail) => [notePitchClass(detail.note), detail]),
        );
        const board = getFretboard(tonic, scaleId);

        expect(board.positions).toHaveLength(96);

        for (const position of board.positions) {
          const expected = byPitchClass.get(position.pitchClass);

          if (expected) {
            expect(position.inScale).toBe(true);
            expect(formatNote(position.note)).toBe(formatNote(expected.note));
            expect(position.degree).toBe(expected.degree);
            expect(position.isTonic).toBe(expected.degree === '1');
            expect(accidentalCount(position.note)).toBeLessThanOrEqual(1);
          } else {
            expect(position.inScale).toBe(false);
            expect(position.degree).toBeNull();
            expect(position.isTonic).toBe(false);
            expect(accidentalCount(position.note)).toBeLessThanOrEqual(1);
            expect(notePitchClass(position.note)).toBe(position.pitchClass);
          }
        }

        const inScaleCount = board.positions.filter(
          (position) => position.inScale,
        ).length;
        const tonicCount = board.positions.filter(
          (position) => position.isTonic,
        ).length;
        expect(inScaleCount).toBeGreaterThanOrEqual(details.length * 4);
        expect(tonicCount).toBeGreaterThan(0);
      }
    }
  });
});
