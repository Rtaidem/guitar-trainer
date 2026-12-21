import { describe, expect, it } from 'vitest';
import {
  SCALE_IDS,
  accidentalCount,
  buildScale,
  chooseScaleTonic,
  formatNote,
  getBestScaleSpellings,
  notePitchClass,
  parseNote,
  type PitchClass,
  type ScaleId,
} from '../domain/music';
import {
  TONIC_PITCH_CLASSES,
  getSpellingAlternatives,
  getTonicChoices,
  resolveTonicForScale,
  selectPitchClassTonic,
} from './scaleSelection';

const EXPECTED_TIES: readonly {
  readonly scaleId: ScaleId;
  readonly pitchClass: PitchClass;
  readonly names: readonly [string, string];
}[] = [
  { scaleId: 'mixolydian', pitchClass: 1, names: ['C#', 'Db'] },
  { scaleId: 'aeolian', pitchClass: 3, names: ['D#', 'Eb'] },
  { scaleId: 'minorPentatonic', pitchClass: 3, names: ['D#', 'Eb'] },
  { scaleId: 'ionian', pitchClass: 6, names: ['F#', 'Gb'] },
  { scaleId: 'majorPentatonic', pitchClass: 6, names: ['F#', 'Gb'] },
  { scaleId: 'dorian', pitchClass: 8, names: ['G#', 'Ab'] },
  { scaleId: 'phrygian', pitchClass: 10, names: ['A#', 'Bb'] },
];

describe('scale tonic selection helpers', () => {
  it('lists all 12 pitch classes in chromatic order', () => {
    expect(TONIC_PITCH_CLASSES).toEqual([
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
    ]);
  });

  it('keeps explicit spellings that are already best for the scale', () => {
    expect(formatNote(resolveTonicForScale(parseNote('Gb'), 'ionian'))).toBe(
      'Gb',
    );
    expect(formatNote(resolveTonicForScale(parseNote('F#'), 'ionian'))).toBe(
      'F#',
    );
    expect(formatNote(resolveTonicForScale(parseNote('Db'), 'ionian'))).toBe(
      'Db',
    );
    expect(formatNote(resolveTonicForScale(parseNote('A#'), 'phrygian'))).toBe(
      'A#',
    );
    expect(formatNote(resolveTonicForScale(parseNote('Bb'), 'phrygian'))).toBe(
      'Bb',
    );
  });

  it('replaces explicit spellings that would require double accidentals', () => {
    expect(formatNote(resolveTonicForScale(parseNote('Db'), 'phrygian'))).toBe(
      'C#',
    );
    expect(formatNote(resolveTonicForScale(parseNote('F#'), 'lydian'))).toBe(
      'Gb',
    );
    expect(formatNote(resolveTonicForScale(parseNote('G#'), 'ionian'))).toBe(
      'Ab',
    );
    expect(formatNote(resolveTonicForScale(parseNote('A#'), 'ionian'))).toBe(
      'Bb',
    );
    expect(formatNote(resolveTonicForScale(parseNote('C#'), 'ionian'))).toBe(
      'Db',
    );
    expect(formatNote(resolveTonicForScale(parseNote('Db'), 'dorian'))).toBe(
      'C#',
    );
  });

  it('normalizes every explicit tonic to a spelling without double accidentals for all scales', () => {
    const explicitSpellings = [
      'C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'G#', 'Ab',
      'A', 'A#', 'Bb', 'B',
    ];
    for (const scaleId of SCALE_IDS) {
      for (const spelling of explicitSpellings) {
        const resolved = resolveTonicForScale(parseNote(spelling), scaleId);
        const notes = buildScale(resolved, scaleId);
        expect(notes.every((note) => accidentalCount(note) <= 1)).toBe(true);
        const bestNames = getBestScaleSpellings(
          notePitchClass(parseNote(spelling)),
          scaleId,
        ).map((option) => formatNote(option.tonic));
        expect(bestNames).toContain(formatNote(resolved));
      }
    }
  });

  it('offers 12 tonic choices, one per pitch class, with sharp spelling for ties', () => {
    for (const scaleId of SCALE_IDS) {
      const choices = getTonicChoices(scaleId);
      expect(choices).toHaveLength(12);
      expect(choices.map(notePitchClass)).toEqual([
        0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
      ]);
      for (const pc of TONIC_PITCH_CLASSES) {
        const choice = choices[pc];
        expect(choice).toEqual(chooseScaleTonic(pc, scaleId, 'sharp'));
        const notes = buildScale(choice, scaleId);
        expect(notes.every((note) => accidentalCount(note) <= 1)).toBe(true);
      }
    }

    const ionianChoices = getTonicChoices('ionian');
    expect(formatNote(ionianChoices[6])).toBe('F#');
    expect(formatNote(ionianChoices[1])).toBe('Db');

    const phrygianChoices = getTonicChoices('phrygian');
    expect(formatNote(phrygianChoices[10])).toBe('A#');
  });

  it('exposes all equal spelling alternatives, including F#/Gb and the other D-08 pairs', () => {
    for (const scaleId of SCALE_IDS) {
      for (const pc of TONIC_PITCH_CLASSES) {
        const tonic = chooseScaleTonic(pc, scaleId, 'sharp');
        const alternatives = getSpellingAlternatives(tonic, scaleId);
        const expected = getBestScaleSpellings(pc, scaleId).map(
          (option) => option.tonic,
        );
        expect(alternatives).toEqual(expected);
        expect(alternatives.length).toBeGreaterThanOrEqual(1);
        expect(alternatives.length).toBeLessThanOrEqual(2);
      }
    }

    expect(
      getSpellingAlternatives(parseNote('F#'), 'ionian').map(formatNote),
    ).toEqual(['F#', 'Gb']);
    expect(
      getSpellingAlternatives(parseNote('Gb'), 'ionian').map(formatNote),
    ).toEqual(['F#', 'Gb']);

    for (const tie of EXPECTED_TIES) {
      const tonic = chooseScaleTonic(tie.pitchClass, tie.scaleId, 'sharp');
      expect(formatNote(tonic)).toBe(tie.names[0]);
      expect(
        getSpellingAlternatives(tonic, tie.scaleId).map(formatNote),
      ).toEqual([...tie.names]);
    }

    expect(getSpellingAlternatives(parseNote('C'), 'ionian').map(formatNote)).toEqual(
      ['C'],
    );
  });

  it('keeps the current spelling when the active pitch class is clicked again', () => {
    const gb = parseNote('Gb');
    expect(selectPitchClassTonic(gb, 6, 'ionian')).toBe(gb);
    const d = parseNote('D');
    expect(selectPitchClassTonic(d, 2, 'dorian')).toBe(d);
  });

  it('chooses the default sharp spelling when selecting another pitch class', () => {
    expect(
      formatNote(selectPitchClassTonic(parseNote('C'), 6, 'ionian')),
    ).toBe('F#');
    expect(
      formatNote(selectPitchClassTonic(parseNote('Gb'), 2, 'ionian')),
    ).toBe('D');
    expect(
      formatNote(selectPitchClassTonic(parseNote('C'), 10, 'phrygian')),
    ).toBe('A#');
    expect(
      formatNote(selectPitchClassTonic(parseNote('C'), 1, 'ionian')),
    ).toBe('Db');
  });
});
