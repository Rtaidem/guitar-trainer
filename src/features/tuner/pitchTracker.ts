import { centsBetween } from '../../domain/music';
import type { PitchSample } from './tunerEngine';

export interface PitchTrackerUpdate {
  readonly pitch: PitchSample | null;
  readonly cleared: boolean;
}

export interface PitchTracker {
  push(sample: PitchSample | null): PitchTrackerUpdate;
  reset(): void;
}

const ACQUIRE_FRAMES = 2;
const JUMP_CONFIRM_FRAMES = 3;
const HARMONIC_JUMP_FRAMES = 6;
const CANDIDATE_TOLERANCE_CENTS = 60;
const STABLE_TOLERANCE_CENTS = 100;
const HISTORY_RESET_RATIO = 0.02;
const SILENCE_CLEAR_FRAMES = 2;
const HISTORY_LENGTH = 3;
const CANDIDATE_HISTORY_LENGTH = 12;
const HARMONIC_RATIOS = [
  2, 3, 4, 5, 6, 1 / 2, 1 / 3, 1 / 4, 1 / 5, 1 / 6,
] as const;
const HARMONIC_MATCH_CENTS = 35;

interface JumpCandidate {
  readonly frequencies: number[];
  frames: number;
}

function median(values: readonly number[]): number {
  const sorted = [...values].sort((left, right) => left - right);
  const middle = sorted.length / 2;
  if (sorted.length % 2 === 0) {
    return (sorted[middle - 1] + sorted[middle]) / 2;
  }
  return sorted[Math.floor(middle)];
}

function isHarmonicRatio(frequency: number, reference: number): boolean {
  return HARMONIC_RATIOS.some(
    (ratio) =>
      Math.abs(centsBetween(frequency, reference * ratio)) <=
      HARMONIC_MATCH_CENTS,
  );
}

export function createPitchTracker(): PitchTracker {
  let held: PitchSample | null = null;
  let history: number[] = [];
  let candidate: JumpCandidate | null = null;
  let nullFrames = 0;

  const advanceCandidate = (frequency: number): number => {
    const last = candidate?.frequencies[candidate.frequencies.length - 1];
    if (
      candidate !== null &&
      last !== undefined &&
      Math.abs(centsBetween(frequency, last)) <= CANDIDATE_TOLERANCE_CENTS
    ) {
      candidate.frames += 1;
      candidate.frequencies.push(frequency);
      if (candidate.frequencies.length > CANDIDATE_HISTORY_LENGTH) {
        candidate.frequencies.shift();
      }
      return candidate.frames;
    }
    candidate = { frequencies: [frequency], frames: 1 };
    return 1;
  };

  const candidatePitch = (clarity: number): PitchSample => {
    const frequencies = candidate?.frequencies ?? [];
    return {
      frequency: median(frequencies.slice(-HISTORY_LENGTH)),
      clarity,
    };
  };

  return {
    push(sample) {
      if (!sample) {
        candidate = null;
        nullFrames += 1;
        if (nullFrames >= SILENCE_CLEAR_FRAMES) {
          const wasActive = held !== null;
          held = null;
          history = [];
          return { pitch: null, cleared: wasActive };
        }
        return { pitch: held, cleared: false };
      }

      nullFrames = 0;
      if (!held) {
        const frames = advanceCandidate(sample.frequency);
        if (frames < ACQUIRE_FRAMES) {
          return { pitch: null, cleared: false };
        }
        const acquired = candidatePitch(sample.clarity);
        history = [acquired.frequency];
        held = acquired;
        candidate = null;
        return { pitch: held, cleared: false };
      }

      if (
        Math.abs(centsBetween(sample.frequency, held.frequency)) <=
        STABLE_TOLERANCE_CENTS
      ) {
        candidate = null;
        const lastRaw = history[history.length - 1];
        if (
          lastRaw !== undefined &&
          Math.abs(sample.frequency - lastRaw) / lastRaw > HISTORY_RESET_RATIO
        ) {
          history = [];
        }
        history.push(sample.frequency);
        if (history.length > HISTORY_LENGTH) {
          history.shift();
        }
        held = { frequency: median(history), clarity: sample.clarity };
        return { pitch: held, cleared: false };
      }

      const frames = advanceCandidate(sample.frequency);
      const required = isHarmonicRatio(sample.frequency, held.frequency)
        ? HARMONIC_JUMP_FRAMES
        : JUMP_CONFIRM_FRAMES;
      if (frames < required) {
        return { pitch: held, cleared: false };
      }
      const next = candidatePitch(sample.clarity);
      history = [next.frequency];
      held = next;
      candidate = null;
      return { pitch: held, cleared: false };
    },
    reset() {
      held = null;
      history = [];
      candidate = null;
      nullFrames = 0;
    },
  };
}
