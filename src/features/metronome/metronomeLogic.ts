export const BPM_MIN = 40;
export const BPM_MAX = 240;
export const DEFAULT_BPM = 120;
export const TAP_TIMEOUT_MS = 2000;
export const TAP_HISTORY_LIMIT = 8;

export type TimeSignature = '2/4' | '3/4' | '4/4' | '6/8';

export interface TimeSignatureOption {
  readonly value: TimeSignature;
  readonly label: string;
  readonly beats: number;
  readonly hint: string;
}

export const TIME_SIGNATURES: readonly TimeSignatureOption[] = [
  {
    value: '2/4',
    label: '2/4',
    beats: 2,
    hint: 'Две четверти в такте, акцент на первую долю.',
  },
  {
    value: '3/4',
    label: '3/4',
    beats: 3,
    hint: 'Три четверти в такте, акцент на первую долю.',
  },
  {
    value: '4/4',
    label: '4/4',
    beats: 4,
    hint: 'Четыре четверти в такте, акцент на первую долю.',
  },
  {
    value: '6/8',
    label: '6/8',
    beats: 6,
    hint: 'Шесть восьмых в такте, акцент на первую долю; BPM — частота восьмой.',
  },
];

export interface BeatMarker {
  readonly index: number;
  readonly number: number;
  readonly accent: boolean;
}

export function getTimeSignature(value: TimeSignature): TimeSignatureOption {
  const option = TIME_SIGNATURES.find((item) => item.value === value);
  if (!option) {
    throw new Error(`Unsupported time signature: ${value}`);
  }
  return option;
}

export function getBeatCount(timeSignature: TimeSignature): number {
  return getTimeSignature(timeSignature).beats;
}

export function clampBpm(value: number): number {
  if (!Number.isFinite(value)) {
    return DEFAULT_BPM;
  }
  return Math.min(BPM_MAX, Math.max(BPM_MIN, Math.round(value)));
}

export function getSecondsPerBeat(bpm: number): number {
  return 60 / clampBpm(bpm);
}

export function buildBeatPattern(
  timeSignature: TimeSignature,
  accentEnabled = true,
): readonly BeatMarker[] {
  const beats = getBeatCount(timeSignature);
  return Array.from({ length: beats }, (_, index) => ({
    index,
    number: index + 1,
    accent: accentEnabled && index === 0,
  }));
}

export function computeTapTempo(timestamps: readonly number[]): number | null {
  if (timestamps.length < 2) {
    return null;
  }

  const intervals: number[] = [];
  for (let index = timestamps.length - 1; index > 0; index -= 1) {
    const gap = timestamps[index] - timestamps[index - 1];
    if (!Number.isFinite(gap) || gap <= 0 || gap > TAP_TIMEOUT_MS) {
      break;
    }
    intervals.push(gap);
  }

  if (intervals.length === 0) {
    return null;
  }

  const averageGap =
    intervals.reduce((total, gap) => total + gap, 0) / intervals.length;
  return clampBpm(60000 / averageGap);
}
