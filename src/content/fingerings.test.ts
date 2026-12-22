import { describe, expect, it } from 'vitest';
import {
  FINGERING_PATTERNS,
  getFingeringsForScale,
  resolveFingering,
  resolveFingeringsForScale,
} from './index';
import {
  GUITAR_TUNING,
  MAX_FRET,
  MODE_IDS,
  SCALE_IDS,
  buildScaleDetails,
  chooseScaleTonic,
  formatNote,
  getFretboard,
  getScaleDefinition,
  notePitchClass,
  parseNote,
  type PitchClass,
} from '../domain/music';

const PITCH_CLASSES: readonly PitchClass[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

function stringPitchClass(
  stringNumber: number,
  fret: number,
): PitchClass {
  const string = GUITAR_TUNING.find((item) => item.number === stringNumber);
  if (!string) {
    throw new Error(`Unknown string: ${stringNumber}`);
  }
  return ((string.openMidi + fret) % 12) as PitchClass;
}

describe('fingering patterns content', () => {
  it('provides two positions per mode and five boxes per pentatonic', () => {
    const ids = FINGERING_PATTERNS.map((pattern) => pattern.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const modeId of MODE_IDS) {
      const patterns = FINGERING_PATTERNS.filter(
        (pattern) => pattern.scaleId === modeId,
      );
      expect(patterns, `${modeId} patterns`).toHaveLength(2);
      expect(patterns[0].anchor.string).toBe(6);
      expect(patterns[1].anchor.string).toBe(5);
      expect(patterns[1].name).toBe('Позиция 2: тоника на 5-й струне');
    }

    for (const pentatonicId of ['majorPentatonic', 'minorPentatonic'] as const) {
      const patterns = FINGERING_PATTERNS.filter(
        (pattern) => pattern.scaleId === pentatonicId,
      );
      expect(patterns, `${pentatonicId} boxes`).toHaveLength(5);
      expect(patterns.map((pattern) => pattern.anchor.string)).toEqual([
        6, 5, 4, 3, 2,
      ]);
      expect(patterns.map((pattern) => pattern.name)).toEqual([
        'Бокс 1: тоника на 6-й струне',
        'Бокс 2: тоника на 5-й струне',
        'Бокс 3: тоника на 4-й струне',
        'Бокс 4: тоника на 3-й струне',
        'Бокс 5: тоника на 2-й струне',
      ]);
    }

    expect(FINGERING_PATTERNS).toHaveLength(24);

    for (const pattern of FINGERING_PATTERNS) {
      expect(SCALE_IDS).toContain(pattern.scaleId);
      expect(pattern.name.trim().length).toBeGreaterThan(0);
      expect(pattern.description.trim().length).toBeGreaterThan(0);
      expect(pattern.cells.length).toBeGreaterThan(0);
      expect(pattern.anchor.string).toBeGreaterThanOrEqual(1);
      expect(pattern.anchor.string).toBeLessThanOrEqual(6);
      expect(Number.isInteger(pattern.anchor.fretOffset)).toBe(true);
      expect(pattern.anchor.fretOffset).toBeGreaterThanOrEqual(0);
    }
  });

  it('plays C Ionian from the 5th string and shifts the position for other tonics', () => {
    const pattern = FINGERING_PATTERNS.find(
      (item) => item.id === 'ionian-position-2',
    );
    if (!pattern) {
      throw new Error('Missing ionian-position-2');
    }

    const cIonian = resolveFingering(pattern, parseNote('C'));
    expect(cIonian.baseFret).toBe(3);
    expect(cIonian.minFret).toBe(3);
    expect(cIonian.maxFret).toBe(7);
    const fifthString = cIonian.cells.filter((cell) => cell.string === 5);
    expect(fifthString.map((cell) => [cell.fret, cell.degree, cell.noteName])).toEqual([
      [3, '1', 'C'],
      [5, '2', 'D'],
      [7, '3', 'E'],
    ]);

    const dIonian = resolveFingering(pattern, parseNote('D'));
    expect(dIonian.baseFret).toBe(5);
    expect(dIonian.minFret).toBe(5);
    expect(dIonian.maxFret).toBe(9);

    const aIonian = resolveFingering(pattern, parseNote('A'));
    expect(aIonian.baseFret).toBe(0);
    expect(aIonian.minFret).toBe(0);
    expect(aIonian.maxFret).toBe(4);

    for (const tonicName of ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'Db', 'Eb', 'Gb', 'Ab', 'Bb']) {
      const resolved = resolveFingering(pattern, parseNote(tonicName));
      expect(resolved.minFret, tonicName).toBeGreaterThanOrEqual(0);
      expect(resolved.maxFret, tonicName).toBeLessThanOrEqual(MAX_FRET);
    }
  });

  it('covers every scale degree, marks the tonic correctly and has a tonic anchor cell', () => {
    for (const pattern of FINGERING_PATTERNS) {
      const definition = getScaleDefinition(pattern.scaleId);
      const offsets = pattern.cells.map((cell) => cell.fretOffset);
      const minOffset = Math.min(...offsets);
      const maxOffset = Math.max(...offsets);

      expect(minOffset).toBe(0);
      expect(maxOffset).toBeLessThanOrEqual(4);
      expect(pattern.fretSpan).toBe(maxOffset - minOffset + 1);
      expect(pattern.fretSpan).toBeLessThanOrEqual(5);
      expect(pattern.anchor.fretOffset).toBeLessThanOrEqual(maxOffset);

      const cellKeys = pattern.cells.map(
        (cell) => `${cell.string}:${cell.fretOffset}`,
      );
      expect(new Set(cellKeys).size).toBe(cellKeys.length);

      const degrees = new Set(pattern.cells.map((cell) => cell.degree));
      expect([...degrees].sort()).toEqual([...definition.degrees].sort());

      for (const cell of pattern.cells) {
        expect(cell.string).toBeGreaterThanOrEqual(1);
        expect(cell.string).toBeLessThanOrEqual(6);
        expect(Number.isInteger(cell.fretOffset)).toBe(true);
        expect(cell.fretOffset).toBeGreaterThanOrEqual(0);
        expect(definition.degrees).toContain(cell.degree);
        expect(cell.isTonic).toBe(cell.degree === '1');
      }

      const anchorCell = pattern.cells.find(
        (cell) =>
          cell.string === pattern.anchor.string &&
          cell.fretOffset === pattern.anchor.fretOffset,
      );
      expect(anchorCell, `${pattern.id} anchor cell`).toBeDefined();
      expect(anchorCell?.isTonic).toBe(true);
    }
  });

  it('resolves into frets 0-15 and matches core degrees and notes for all 12 tonics', () => {
    for (const pattern of FINGERING_PATTERNS) {
      for (const pitchClass of PITCH_CLASSES) {
        const tonic = chooseScaleTonic(pitchClass, pattern.scaleId, 'sharp');
        expect(notePitchClass(tonic)).toBe(pitchClass);

        const resolved = resolveFingering(pattern, tonic);
        const details = buildScaleDetails(tonic, pattern.scaleId);
        const detailByPitchClass = new Map(
          details.map((detail) => [notePitchClass(detail.note), detail] as const),
        );
        const fretboard = getFretboard(tonic, pattern.scaleId);
        const positionByKey = new Map(
          fretboard.positions.map(
            (position) =>
              [`${position.stringNumber}:${position.fret}`, position] as const,
          ),
        );

        expect(resolved.patternId).toBe(pattern.id);
        expect(resolved.scaleId).toBe(pattern.scaleId);
        expect(resolved.tonic).toEqual(tonic);
        expect(resolved.baseFret).toBeGreaterThanOrEqual(0);
        expect(resolved.baseFret).toBeLessThanOrEqual(MAX_FRET);
        expect(resolved.minFret).toBeGreaterThanOrEqual(0);
        expect(resolved.maxFret).toBeLessThanOrEqual(MAX_FRET);
        expect(resolved.maxFret - resolved.minFret + 1).toBe(pattern.fretSpan);
        expect(resolved.cells).toHaveLength(pattern.cells.length);

        let tonicCells = 0;
        let anchorCell = null as (typeof resolved.cells)[number] | null;

        for (let index = 0; index < pattern.cells.length; index += 1) {
          const sourceCell = pattern.cells[index];
          const cell = resolved.cells[index];

          expect(cell.string).toBe(sourceCell.string);
          expect(cell.fret).toBe(resolved.baseFret + sourceCell.fretOffset);
          expect(Number.isInteger(cell.fret)).toBe(true);
          expect(cell.fret).toBeGreaterThanOrEqual(0);
          expect(cell.fret).toBeLessThanOrEqual(MAX_FRET);

          const actualPitchClass = stringPitchClass(cell.string, cell.fret);
          const detail = detailByPitchClass.get(actualPitchClass);
          expect(
            detail,
            `${pattern.id} ${formatNote(tonic)} ${cell.string}:${cell.fret}`,
          ).toBeDefined();
          expect(cell.degree).toBe(detail?.degree);
          expect(cell.isTonic).toBe(detail?.degree === '1');
          expect(cell.note).toEqual(detail?.note);
          expect(cell.noteName).toBe(formatNote(cell.note));

          const position = positionByKey.get(`${cell.string}:${cell.fret}`);
          expect(position).toBeDefined();
          expect(position?.inScale).toBe(true);
          expect(position?.degree).toBe(cell.degree);
          expect(position?.isTonic).toBe(cell.isTonic);
          expect(position?.note).toEqual(cell.note);

          if (cell.isTonic) {
            tonicCells += 1;
            expect(actualPitchClass).toBe(pitchClass);
          }
          if (
            cell.string === pattern.anchor.string &&
            cell.fret === resolved.baseFret + pattern.anchor.fretOffset
          ) {
            anchorCell = cell;
          }
        }

        expect(tonicCells).toBeGreaterThanOrEqual(1);
        expect(anchorCell).not.toBeNull();
        expect(anchorCell?.isTonic).toBe(true);
        expect(anchorCell?.degree).toBe('1');
      }
    }
  });

  it('keeps explicit F# and Gb Ionian spellings valid in 0-15', () => {
    const ionian = FINGERING_PATTERNS.find(
      (pattern) => pattern.scaleId === 'ionian',
    );
    if (!ionian) {
      throw new Error('Missing ionian pattern');
    }

    for (const tonicName of ['F#', 'Gb', 'C#', 'Db']) {
      const tonic = parseNote(tonicName);
      const resolved = resolveFingering(ionian, tonic);
      const detailByPitchClass = new Map(
        buildScaleDetails(tonic, 'ionian').map(
          (detail) => [notePitchClass(detail.note), detail] as const,
        ),
      );

      expect(resolved.minFret).toBeGreaterThanOrEqual(0);
      expect(resolved.maxFret).toBeLessThanOrEqual(MAX_FRET);
      for (const cell of resolved.cells) {
        expect(cell.fret).toBeGreaterThanOrEqual(0);
        expect(cell.fret).toBeLessThanOrEqual(MAX_FRET);
        const actualPitchClass = stringPitchClass(cell.string, cell.fret);
        const detail = detailByPitchClass.get(actualPitchClass);
        expect(detail).toBeDefined();
        expect(cell.degree).toBe(detail?.degree);
        expect(cell.note).toEqual(detail?.note);
      }
    }
  });

  it('filters patterns by scale and resolves all patterns for a scale', () => {
    for (const scaleId of SCALE_IDS) {
      const expected = FINGERING_PATTERNS.filter(
        (pattern) => pattern.scaleId === scaleId,
      );
      expect(getFingeringsForScale(scaleId)).toEqual(expected);
      expect(getFingeringsForScale(scaleId)).toHaveLength(
        scaleId === 'majorPentatonic' || scaleId === 'minorPentatonic' ? 5 : 2,
      );

      const tonic = chooseScaleTonic(2, scaleId, 'sharp');
      const resolved = resolveFingeringsForScale(tonic, scaleId);
      expect(resolved).toHaveLength(expected.length);
      expect(resolved.map((item) => item.patternId)).toEqual(
        expected.map((pattern) => pattern.id),
      );
      for (const item of resolved) {
        expect(item.scaleId).toBe(scaleId);
        expect(item.tonic).toEqual(tonic);
      }
    }
  });

  it('resolves every explicit pitch class tonic without throwing', () => {
    for (const pattern of FINGERING_PATTERNS) {
      for (const pitchClass of PITCH_CLASSES) {
        for (const preference of ['sharp', 'flat'] as const) {
          const tonic = chooseScaleTonic(
            pitchClass,
            pattern.scaleId,
            preference,
          );
          const resolved = resolveFingering(pattern, tonic);
          expect(resolved.cells.every((cell) => cell.fret <= MAX_FRET)).toBe(true);
          expect(resolved.cells.every((cell) => cell.fret >= 0)).toBe(true);
        }
      }
    }
  });

  it('rejects patterns that leave the 0-15 fret range', () => {
    const basePattern = FINGERING_PATTERNS[0];
    const tonic = parseNote('C');
    const tooHigh = {
      ...basePattern,
      cells: [{ ...basePattern.cells[0], fretOffset: 20 }],
    };
    const tooLow = {
      ...basePattern,
      cells: [{ ...basePattern.cells[0], fretOffset: -20 }],
    };

    expect(() => resolveFingering(tooHigh, tonic)).toThrow(
      /does not fit frets 0-15/,
    );
    expect(() => resolveFingering(tooLow, tonic)).toThrow(
      /does not fit frets 0-15/,
    );
  });
});
