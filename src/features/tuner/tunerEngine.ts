import { detectPitch, type PitchResult } from './pitchDetection';

export const TUNER_FFT_SIZE = 16384;
export const TUNER_ANALYSIS_INTERVAL_MS = 80;
export const SUCCESS_CHIME_SUPPRESSION_MS = 450;

const DETECT_MIN_HZ = 25;
const DETECT_MAX_HZ = 1500;
const SUCCESS_CHIME_NOTES: readonly { frequency: number; offset: number }[] = [
  { frequency: 880, offset: 0 },
  { frequency: 1318.51, offset: 0.09 },
];

export type TunerErrorCode =
  | 'denied'
  | 'no-device'
  | 'unsupported'
  | 'busy'
  | 'audio'
  | 'unavailable';

export interface PitchSample {
  readonly frequency: number;
  readonly clarity: number;
}

export interface AudioLevel {
  readonly rms: number;
  readonly peak: number;
}

export interface TunerEngineOptions {
  readonly createAudioContext?: () => AudioContext;
  readonly requestMicrophone?: () => Promise<MediaStream>;
  readonly onPitch: (sample: PitchSample | null) => void;
  readonly onLevel?: (level: AudioLevel) => void;
  readonly onError: (code: TunerErrorCode) => void;
  readonly detect?: typeof detectPitch;
  readonly intervalMs?: number;
}

const TUNER_SILENCE_THRESHOLD = 0.0005;
const MIN_CLARITY = 0.5;
const ANTI_ALIAS_TAPS = 31;
const ANTI_ALIAS_HALF = (ANTI_ALIAS_TAPS - 1) / 2;
const ANTI_ALIAS_CUTOFF = 0.21;

const ANTI_ALIAS_COEFFICIENTS = ((): Float64Array => {
  const coefficients = new Float64Array(ANTI_ALIAS_TAPS);
  let sum = 0;
  for (let index = 0; index < ANTI_ALIAS_TAPS; index += 1) {
    const offset = index - ANTI_ALIAS_HALF;
    const sinc =
      offset === 0
        ? 2 * ANTI_ALIAS_CUTOFF
        : Math.sin(2 * Math.PI * ANTI_ALIAS_CUTOFF * offset) /
          (Math.PI * offset);
    const window =
      0.54 - 0.46 * Math.cos((2 * Math.PI * index) / (ANTI_ALIAS_TAPS - 1));
    coefficients[index] = sinc * window;
    sum += coefficients[index];
  }
  for (let index = 0; index < ANTI_ALIAS_TAPS; index += 1) {
    coefficients[index] /= sum;
  }
  return coefficients;
})();

function downsampleByTwo(
  input: Float32Array,
  output: Float32Array,
): void {
  const length = input.length;
  for (let index = 0; index < output.length; index += 1) {
    const center = index * 2;
    let value = 0;
    for (let tap = 0; tap < ANTI_ALIAS_TAPS; tap += 1) {
      const source = center + tap - ANTI_ALIAS_HALF;
      if (source >= 0 && source < length) {
        value += input[source] * ANTI_ALIAS_COEFFICIENTS[tap];
      }
    }
    output[index] = value;
  }
}

export function createBrowserAudioContext(): AudioContext {
  if (typeof window === 'undefined') {
    throw new Error('AudioContext is not available');
  }
  const scoped = window as typeof window & {
    readonly webkitAudioContext?: typeof AudioContext;
  };
  const AudioContextConstructor =
    window.AudioContext ?? scoped.webkitAudioContext;
  if (!AudioContextConstructor) {
    throw new Error('AudioContext is not available');
  }
  return new AudioContextConstructor();
}

export async function requestBrowserMicrophone(): Promise<MediaStream> {
  if (
    typeof navigator === 'undefined' ||
    typeof navigator.mediaDevices?.getUserMedia !== 'function'
  ) {
    throw Object.assign(new Error('getUserMedia is not available'), {
      name: 'NotSupportedError',
    });
  }
  const constraints: MediaStreamConstraints = {
    audio: {
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
      channelCount: 1,
    },
  };
  try {
    return await navigator.mediaDevices.getUserMedia(constraints);
  } catch (error) {
    const name =
      error !== null && typeof error === 'object' && 'name' in error
        ? String((error as { readonly name?: unknown }).name)
        : '';
    if (name !== 'OverconstrainedError' && name !== 'TypeError') {
      throw error;
    }
    return navigator.mediaDevices.getUserMedia({ audio: true });
  }
}

export function mapMicrophoneError(error: unknown): TunerErrorCode {
  const name =
    error !== null && typeof error === 'object' && 'name' in error
      ? String((error as { readonly name?: unknown }).name)
      : '';
  if (
    name === 'NotAllowedError' ||
    name === 'PermissionDeniedError'
  ) {
    return 'denied';
  }
  if (
    name === 'NotFoundError' ||
    name === 'DevicesNotFoundError' ||
    name === 'OverconstrainedError'
  ) {
    return 'no-device';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'busy';
  }
  if (
    name === 'NotSupportedError' ||
    name === 'SecurityError' ||
    name === 'TypeError'
  ) {
    return 'unsupported';
  }
  return 'unavailable';
}

export class TunerEngine {
  private readonly options: Required<
    Pick<TunerEngineOptions, 'createAudioContext' | 'requestMicrophone' | 'detect' | 'intervalMs'>
  > &
    TunerEngineOptions;
  private stream: MediaStream | null = null;
  private context: AudioContext | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private analyser: AnalyserNode | null = null;
  private samples: Float32Array<ArrayBuffer> | null = null;
  private downsampled: Float32Array<ArrayBuffer> | null = null;
  private timerId: number | null = null;
  private running = false;
  private suppressUntil = 0;

  constructor(options: TunerEngineOptions) {
    this.options = {
      ...options,
      createAudioContext:
        options.createAudioContext ?? createBrowserAudioContext,
      requestMicrophone:
        options.requestMicrophone ?? requestBrowserMicrophone,
      detect: options.detect ?? detectPitch,
      intervalMs: options.intervalMs ?? TUNER_ANALYSIS_INTERVAL_MS,
    };
  }

  async start(): Promise<boolean> {
    if (this.running) {
      return true;
    }

    let stream: MediaStream;
    try {
      stream = await this.options.requestMicrophone();
    } catch (error) {
      this.options.onError(mapMicrophoneError(error));
      return false;
    }

    let context: AudioContext | null = null;
    let source: MediaStreamAudioSourceNode | null = null;
    try {
      context = this.options.createAudioContext();
      if (context.state === 'suspended') {
        await context.resume();
      }
      source = context.createMediaStreamSource(stream);
      const analyser = context.createAnalyser();
      analyser.fftSize = TUNER_FFT_SIZE;
      analyser.smoothingTimeConstant = 0;
      source.connect(analyser);

      this.stream = stream;
      this.context = context;
      this.source = source;
      this.analyser = analyser;
      this.samples = new Float32Array(analyser.fftSize);
      this.downsampled = new Float32Array(
        Math.floor(analyser.fftSize / 2),
      );
      this.suppressUntil = 0;
      this.running = true;
      this.timerId = window.setInterval(
        () => this.analyseFrame(),
        this.options.intervalMs,
      );
      return true;
    } catch {
      for (const track of stream.getTracks()) {
        track.stop();
      }
      source?.disconnect();
      if (context) {
        void Promise.resolve(context.close()).catch(() => {});
      }
      this.options.onError('audio');
      return false;
    }
  }

  stop(): void {
    this.running = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.source) {
      this.source.disconnect();
      this.source = null;
    }
    if (this.analyser) {
      this.analyser.disconnect();
      this.analyser = null;
    }
    if (this.stream) {
      for (const track of this.stream.getTracks()) {
        track.stop();
      }
      this.stream = null;
    }
    if (this.context) {
      const context = this.context;
      this.context = null;
      void Promise.resolve(context.close()).catch(() => {});
    }
    this.samples = null;
    this.downsampled = null;
    this.suppressUntil = 0;
  }

  dispose(): void {
    this.stop();
  }

  playSuccessChime(): void {
    const context = this.context;
    if (!context || context.state === 'closed') {
      return;
    }
    if (context.state === 'suspended') {
      void Promise.resolve(context.resume()).catch(() => {});
    }
    this.suppressUntil = Date.now() + SUCCESS_CHIME_SUPPRESSION_MS;
    const now = context.currentTime;

    for (const note of SUCCESS_CHIME_NOTES) {
      const startTime = now + note.offset;
      const endTime = startTime + 0.3;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(note.frequency, startTime);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(0.12, startTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, endTime);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.onended = () => {
        oscillator.disconnect();
        gain.disconnect();
      };
      oscillator.start(startTime);
      oscillator.stop(endTime);
    }
  }

  private analyseFrame(): void {
    if (
      !this.running ||
      !this.analyser ||
      !this.context ||
      !this.samples ||
      !this.downsampled
    ) {
      return;
    }
    if (Date.now() < this.suppressUntil) {
      return;
    }

    this.analyser.getFloatTimeDomainData(this.samples);

    let sumSquares = 0;
    let peak = 0;
    for (let index = 0; index < this.samples.length; index += 1) {
      const value = this.samples[index];
      sumSquares += value * value;
      const absolute = Math.abs(value);
      if (absolute > peak) {
        peak = absolute;
      }
    }
    this.options.onLevel?.({
      rms: Math.sqrt(sumSquares / this.samples.length),
      peak,
    });

    downsampleByTwo(this.samples, this.downsampled);

    const result: PitchResult | null = this.options.detect(
      this.downsampled,
      this.context.sampleRate / 2,
      {
        minHz: DETECT_MIN_HZ,
        maxHz: DETECT_MAX_HZ,
        silenceThreshold: TUNER_SILENCE_THRESHOLD,
      },
    );
    this.options.onPitch(
      result && result.clarity >= MIN_CLARITY
        ? { frequency: result.frequency, clarity: result.clarity }
        : null,
    );
  }
}
