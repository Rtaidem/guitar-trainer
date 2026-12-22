import { describe, expect, it } from 'vitest';
import {
  ALL_TUNINGS,
  BASS_4_TUNINGS,
  BASS_5_TUNINGS,
  GUITAR_TUNINGS,
  getDefaultTuning,
  getTunings,
} from './tunings';
import { formatNote } from '../domain/music';

function labels(tuning: (typeof ALL_TUNINGS)[number]): string[] {
  return tuning.strings.map(
    (item) => `${formatNote(item.note)}${item.octave}`,
  );
}

describe('tuning presets content', () => {
  it('has unique ids across all guitar and bass presets', () => {
    const ids = ALL_TUNINGS.map((tuning) => tuning.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(GUITAR_TUNINGS).toHaveLength(10);
    expect(BASS_4_TUNINGS).toHaveLength(4);
    expect(BASS_5_TUNINGS).toHaveLength(3);
    expect(ALL_TUNINGS).toHaveLength(17);
  });

  it('covers the required guitar tunings with correct low-to-high notes', () => {
    const byId = new Map(GUITAR_TUNINGS.map((tuning) => [tuning.id, tuning]));
    expect(byId.get('guitar-standard')?.name).toBe(
      'Стандартный E (E A D G B E)',
    );
    expect(labels(byId.get('guitar-standard')!)).toEqual([
      'E2', 'A2', 'D3', 'G3', 'B3', 'E4',
    ]);
    expect(labels(byId.get('guitar-drop-d')!)).toEqual([
      'D2', 'A2', 'D3', 'G3', 'B3', 'E4',
    ]);
    expect(labels(byId.get('guitar-eb-standard')!)).toEqual([
      'Eb2', 'Ab2', 'Db3', 'Gb3', 'Bb3', 'Eb4',
    ]);
    expect(labels(byId.get('guitar-drop-c-sharp')!)).toEqual([
      'C#2', 'G#2', 'C#3', 'F#3', 'A#3', 'D#4',
    ]);
    expect(labels(byId.get('guitar-d-standard')!)).toEqual([
      'D2', 'G2', 'C3', 'F3', 'A3', 'D4',
    ]);
    expect(labels(byId.get('guitar-drop-c')!)).toEqual([
      'C2', 'G2', 'C3', 'F3', 'A3', 'D4',
    ]);
    expect(labels(byId.get('guitar-open-d')!)).toEqual([
      'D2', 'A2', 'D3', 'F#3', 'A3', 'D4',
    ]);
    expect(labels(byId.get('guitar-open-g')!)).toEqual([
      'D2', 'G2', 'D3', 'G3', 'B3', 'D4',
    ]);
    expect(labels(byId.get('guitar-open-e')!)).toEqual([
      'E2', 'B2', 'E3', 'G#3', 'B3', 'E4',
    ]);
    expect(labels(byId.get('guitar-dadgad')!)).toEqual([
      'D2', 'A2', 'D3', 'G3', 'A3', 'D4',
    ]);
  });

  it('covers four-string and five-string bass tunings', () => {
    const four = new Map(BASS_4_TUNINGS.map((tuning) => [tuning.id, tuning]));
    expect(labels(four.get('bass4-standard')!)).toEqual([
      'E1', 'A1', 'D2', 'G2',
    ]);
    expect(labels(four.get('bass4-drop-d')!)).toEqual([
      'D1', 'A1', 'D2', 'G2',
    ]);
    expect(labels(four.get('bass4-eb-standard')!)).toEqual([
      'Eb1', 'Ab1', 'Db2', 'Gb2',
    ]);
    expect(labels(four.get('bass4-d-standard')!)).toEqual([
      'D1', 'G1', 'C2', 'F2',
    ]);

    const five = new Map(BASS_5_TUNINGS.map((tuning) => [tuning.id, tuning]));
    expect(labels(five.get('bass5-standard')!)).toEqual([
      'B0', 'E1', 'A1', 'D2', 'G2',
    ]);
    expect(labels(five.get('bass5-drop-a')!)).toEqual([
      'A0', 'E1', 'A1', 'D2', 'G2',
    ]);
    expect(labels(five.get('bass5-eb-standard')!)).toEqual([
      'Bb0', 'Eb1', 'Ab1', 'Db2', 'Gb2',
    ]);
  });

  it('marks instrument, string count and descending string numbers', () => {
    for (const tuning of GUITAR_TUNINGS) {
      expect(tuning.instrument).toBe('guitar');
      expect(tuning.stringCount).toBe(6);
      expect(tuning.strings.map((item) => item.number)).toEqual([
        6, 5, 4, 3, 2, 1,
      ]);
      expect(tuning.name.trim().length).toBeGreaterThan(0);
    }
    for (const tuning of BASS_4_TUNINGS) {
      expect(tuning.instrument).toBe('bass');
      expect(tuning.stringCount).toBe(4);
      expect(tuning.strings.map((item) => item.number)).toEqual([4, 3, 2, 1]);
    }
    for (const tuning of BASS_5_TUNINGS) {
      expect(tuning.instrument).toBe('bass');
      expect(tuning.stringCount).toBe(5);
      expect(tuning.strings.map((item) => item.number)).toEqual([
        5, 4, 3, 2, 1,
      ]);
    }
  });

  it('returns presets and defaults per instrument and bass string count', () => {
    expect(getTunings('guitar')).toBe(GUITAR_TUNINGS);
    expect(getTunings('bass', 4)).toBe(BASS_4_TUNINGS);
    expect(getTunings('bass', 5)).toBe(BASS_5_TUNINGS);
    expect(getDefaultTuning('guitar').id).toBe('guitar-standard');
    expect(getDefaultTuning('bass', 4).id).toBe('bass4-standard');
    expect(getDefaultTuning('bass', 5).id).toBe('bass5-standard');
  });
});
