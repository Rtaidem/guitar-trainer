import { describe, expect, it } from 'vitest';
import {
  BPM_MAX,
  BPM_MIN,
  DEFAULT_BPM,
  TAP_TIMEOUT_MS,
  TIME_SIGNATURES,
  buildBeatPattern,
  clampBpm,
  computeTapTempo,
  getBeatCount,
  getSecondsPerBeat,
  getTimeSignature,
} from './metronomeLogic';

describe('metronome constants', () => {
  it('defines the supported tempo range and default tempo', () => {
    expect(BPM_MIN).toBe(40);
    expect(BPM_MAX).toBe(240);
    expect(DEFAULT_BPM).toBe(120);
  });

  it('defines the four supported time signatures with beat counts', () => {
    expect(TIME_SIGNATURES.map((item) => item.value)).toEqual([
      '2/4',
      '3/4',
      '4/4',
      '6/8',
    ]);
    expect(TIME_SIGNATURES.map((item) => item.beats)).toEqual([2, 3, 4, 6]);
    expect(getTimeSignature('6/8').hint).toMatch(/восьмой/);
  });
});

describe('clampBpm', () => {
  it('keeps values inside 40–240 BPM', () => {
    expect(clampBpm(120)).toBe(120);
    expect(clampBpm(40)).toBe(40);
    expect(clampBpm(240)).toBe(240);
  });

  it('clamps and rounds values outside the range', () => {
    expect(clampBpm(39)).toBe(40);
    expect(clampBpm(-100)).toBe(40);
    expect(clampBpm(241)).toBe(240);
    expect(clampBpm(999)).toBe(240);
    expect(clampBpm(120.4)).toBe(120);
    expect(clampBpm(120.6)).toBe(121);
  });

  it('falls back to the default tempo for non-finite values', () => {
    expect(clampBpm(Number.NaN)).toBe(DEFAULT_BPM);
    expect(clampBpm(Number.POSITIVE_INFINITY)).toBe(DEFAULT_BPM);
    expect(clampBpm(Number.NEGATIVE_INFINITY)).toBe(DEFAULT_BPM);
  });
});

describe('beat patterns', () => {
  it.each([
    ['2/4', 2],
    ['3/4', 3],
    ['4/4', 4],
    ['6/8', 6],
  ] as const)('builds %s with %i beats and an accent on the first beat', (signature, count) => {
    expect(getBeatCount(signature)).toBe(count);
    const pattern = buildBeatPattern(signature, true);
    expect(pattern).toHaveLength(count);
    expect(pattern.map((beat) => beat.number)).toEqual(
      Array.from({ length: count }, (_, index) => index + 1),
    );
    expect(pattern.map((beat) => beat.accent)).toEqual(
      Array.from({ length: count }, (_, index) => index === 0),
    );
  });

  it('disables all accents when accent is turned off', () => {
    const pattern = buildBeatPattern('4/4', false);
    expect(pattern).toHaveLength(4);
    expect(pattern.every((beat) => !beat.accent)).toBe(true);
  });

  it('treats 6/8 as six eighth-note clicks with the accent on beat one', () => {
    const pattern = buildBeatPattern('6/8', true);
    expect(pattern).toHaveLength(6);
    expect(pattern[0]).toMatchObject({ index: 0, number: 1, accent: true });
    expect(pattern.slice(1).every((beat) => !beat.accent)).toBe(true);
  });
});

describe('getSecondsPerBeat', () => {
  it('converts BPM to seconds per beat', () => {
    expect(getSecondsPerBeat(120)).toBeCloseTo(0.5, 6);
    expect(getSecondsPerBeat(60)).toBeCloseTo(1, 6);
    expect(getSecondsPerBeat(40)).toBeCloseTo(1.5, 6);
    expect(getSecondsPerBeat(240)).toBeCloseTo(0.25, 6);
  });

  it('uses the clamped tempo', () => {
    expect(getSecondsPerBeat(10)).toBeCloseTo(60 / 40, 6);
    expect(getSecondsPerBeat(1000)).toBeCloseTo(60 / 240, 6);
  });
});

describe('computeTapTempo', () => {
  it('returns null until at least two taps are recorded', () => {
    expect(computeTapTempo([])).toBeNull();
    expect(computeTapTempo([1000])).toBeNull();
  });

  it('computes the tempo from evenly spaced taps', () => {
    expect(computeTapTempo([0, 500, 1000])).toBe(120);
    expect(computeTapTempo([0, 400, 800, 1200])).toBe(150);
    expect(computeTapTempo([0, 250, 500])).toBe(240);
  });

  it('averages uneven intervals', () => {
    // Intervals 400 and 600 ms average 500 ms -> 120 BPM.
    expect(computeTapTempo([0, 400, 1000])).toBe(120);
  });

  it('clamps the computed tempo to 40–240 BPM', () => {
    expect(computeTapTempo([0, 100, 200])).toBe(240);
    expect(computeTapTempo([0, 2000])).toBe(40);
  });

  it('ignores taps separated by a pause longer than the timeout', () => {
    const pause = TAP_TIMEOUT_MS + 1000;
    expect(computeTapTempo([0, 500, pause, pause + 400, pause + 800])).toBe(150);
    expect(computeTapTempo([0, pause])).toBeNull();
  });

  it('returns null for non-increasing or invalid timestamps', () => {
    expect(computeTapTempo([1000, 1000])).toBeNull();
    expect(computeTapTempo([1000, 500])).toBeNull();
    expect(computeTapTempo([0, Number.NaN])).toBeNull();
  });
});
