import { describe, expect, it } from 'vitest';
import { createPitchTracker } from './pitchTracker';

const sample = (frequency: number, clarity = 0.95) => ({
  frequency,
  clarity,
});

describe('createPitchTracker', () => {
  it('ignores a single onset frame and acquires once two frames agree', () => {
    const tracker = createPitchTracker();
    tracker.reset();
    expect(tracker.push(sample(412)).pitch).toBeNull();
    expect(tracker.push(sample(82.41)).pitch).toBeNull();
    const acquired = tracker.push(sample(82.41));
    expect(acquired.pitch?.frequency).toBeCloseTo(82.41, 2);
    expect(acquired.cleared).toBe(false);
  });

  it('smooths small jitter with a median but reacts immediately to real changes', () => {
    const tracker = createPitchTracker();
    tracker.push(sample(440));
    tracker.push(sample(440));
    expect(tracker.push(sample(444)).pitch?.frequency).toBeCloseTo(442, 1);
    expect(tracker.push(sample(444)).pitch?.frequency).toBeCloseTo(444, 1);
    expect(tracker.push(sample(430)).pitch?.frequency).toBeCloseTo(430, 1);
  });

  it('holds the stable note through a brief octave error and switches after a sustained jump', () => {
    const tracker = createPitchTracker();
    tracker.push(sample(329.63));
    tracker.push(sample(329.63));
    for (let frame = 0; frame < 5; frame += 1) {
      expect(tracker.push(sample(82.41)).pitch?.frequency).toBeCloseTo(
        329.63,
        1,
      );
    }
    expect(tracker.push(sample(82.41)).pitch?.frequency).toBeCloseTo(82.41, 1);
  });

  it('confirms a non-harmonic note change sooner than an octave jump', () => {
    const tracker = createPitchTracker();
    tracker.push(sample(110));
    tracker.push(sample(110));
    expect(tracker.push(sample(146.83)).pitch?.frequency).toBeCloseTo(110, 1);
    expect(tracker.push(sample(146.83)).pitch?.frequency).toBeCloseTo(110, 1);
    expect(tracker.push(sample(146.83)).pitch?.frequency).toBeCloseTo(
      146.83,
      1,
    );
  });

  it('holds the last reading for one silent frame and clears after two', () => {
    const tracker = createPitchTracker();
    tracker.push(sample(110));
    tracker.push(sample(110));
    expect(tracker.push(null).pitch?.frequency).toBeCloseTo(110, 1);
    const cleared = tracker.push(null);
    expect(cleared.pitch).toBeNull();
    expect(cleared.cleared).toBe(true);
    expect(tracker.push(sample(329.63)).pitch).toBeNull();
  });

  it('resets all state explicitly', () => {
    const tracker = createPitchTracker();
    tracker.push(sample(110));
    tracker.push(sample(110));
    tracker.reset();
    expect(tracker.push(sample(110)).pitch).toBeNull();
  });
});
