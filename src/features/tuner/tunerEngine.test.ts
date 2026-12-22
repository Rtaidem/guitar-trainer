import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  SUCCESS_CHIME_SUPPRESSION_MS,
  TUNER_ANALYSIS_INTERVAL_MS,
  TUNER_FFT_SIZE,
  TunerEngine,
  mapMicrophoneError,
  requestBrowserMicrophone,
  type AudioLevel,
  type PitchSample,
  type TunerErrorCode,
} from './tunerEngine';

class FakeAudioParam {
  value = 0;
  setValueAtTime = vi.fn();
  exponentialRampToValueAtTime = vi.fn();
}

class FakeOscillator {
  type: OscillatorType = 'sine';
  frequency = new FakeAudioParam();
  connect = vi.fn();
  disconnect = vi.fn();
  start = vi.fn();
  stop = vi.fn();
  onended: (() => void) | null = null;
}

class FakeGainNode {
  gain = new FakeAudioParam();
  connect = vi.fn();
  disconnect = vi.fn();
}

class FakeAnalyser {
  fftSize = 2048;
  smoothingTimeConstant = 0;
  frequency = 110;
  amplitude = 0.5;
  connect = vi.fn();
  disconnect = vi.fn();
  getFloatTimeDomainData = vi.fn((buffer: Float32Array) => {
    const sampleRate = this.owner?.sampleRate ?? 48000;
    for (let index = 0; index < buffer.length; index += 1) {
      buffer[index] =
        this.amplitude *
        Math.sin((2 * Math.PI * this.frequency * index) / sampleRate);
    }
  });
  private readonly owner: FakeAudioContext;
  constructor(owner: FakeAudioContext) {
    this.owner = owner;
  }
}

class FakeSourceNode {
  connect = vi.fn();
  disconnect = vi.fn();
}

class FakeAudioContext {
  sampleRate = 48000;
  currentTime = 0;
  state: AudioContextState = 'running';
  destination = {};
  analyser: FakeAnalyser;
  sources: FakeSourceNode[] = [];
  oscillators: FakeOscillator[] = [];
  gains: FakeGainNode[] = [];

  constructor() {
    this.analyser = new FakeAnalyser(this);
  }

  createMediaStreamSource = vi.fn(() => {
    const source = new FakeSourceNode();
    this.sources.push(source);
    return source;
  });
  createAnalyser = vi.fn(() => this.analyser);
  createOscillator = vi.fn(() => {
    const oscillator = new FakeOscillator();
    this.oscillators.push(oscillator);
    return oscillator;
  });
  createGain = vi.fn(() => {
    const gain = new FakeGainNode();
    this.gains.push(gain);
    return gain;
  });
  resume = vi.fn(async () => {
    this.state = 'running';
  });
  close = vi.fn(async () => {
    this.state = 'closed';
  });
}

function createStream() {
  const stop = vi.fn();
  const track = { stop } as unknown as MediaStreamTrack;
  const stream = {
    getTracks: () => [track],
  } as unknown as MediaStream;
  return { stream, stop };
}

function setup(
  options: {
    frequency?: number;
    amplitude?: number;
    detect?: (samples: Float32Array, sampleRate: number) => {
      frequency: number;
      clarity: number;
    } | null;
  } = {},
) {
  const fake = new FakeAudioContext();
  if (options.frequency !== undefined) {
    fake.analyser.frequency = options.frequency;
  }
  if (options.amplitude !== undefined) {
    fake.analyser.amplitude = options.amplitude;
  }
  const { stream, stop } = createStream();
  const onPitch = vi.fn<(sample: PitchSample | null) => void>();
  const onLevel = vi.fn<(level: AudioLevel) => void>();
  const onError = vi.fn<(code: TunerErrorCode) => void>();
  const requestMicrophone = vi.fn(async () => stream);
  const engine = new TunerEngine({
    createAudioContext: () => fake as unknown as AudioContext,
    requestMicrophone,
    onPitch,
    onLevel,
    onError,
    detect: options.detect as never,
    intervalMs: TUNER_ANALYSIS_INTERVAL_MS,
  });
  return {
    engine,
    fake,
    stop,
    onPitch,
    onLevel,
    onError,
    requestMicrophone,
  };
}

describe('TunerEngine', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('maps microphone and browser errors to friendly codes', () => {
    const error = (name: string) => Object.assign(new Error(name), { name });
    expect(mapMicrophoneError(error('NotAllowedError'))).toBe('denied');
    expect(mapMicrophoneError(error('PermissionDeniedError'))).toBe('denied');
    expect(mapMicrophoneError(error('NotFoundError'))).toBe('no-device');
    expect(mapMicrophoneError(error('OverconstrainedError'))).toBe('no-device');
    expect(mapMicrophoneError(error('NotReadableError'))).toBe('busy');
    expect(mapMicrophoneError(error('NotSupportedError'))).toBe('unsupported');
    expect(mapMicrophoneError(error('SecurityError'))).toBe('unsupported');
    expect(mapMicrophoneError(error('TypeError'))).toBe('unsupported');
    expect(mapMicrophoneError(error('WeirdError'))).toBe('unavailable');
    expect(mapMicrophoneError(null)).toBe('unavailable');
  });

  it('starts the microphone, detects pitch frames and cleans everything up on stop', async () => {
    vi.useFakeTimers();
    const { engine, fake, stop, onPitch, onLevel, onError, requestMicrophone } =
      setup({ frequency: 110 });

    await expect(engine.start()).resolves.toBe(true);
    expect(requestMicrophone).toHaveBeenCalledTimes(1);
    expect(fake.analyser.fftSize).toBe(TUNER_FFT_SIZE);
    expect(fake.analyser.smoothingTimeConstant).toBe(0);
    expect(fake.sources[0]?.connect).toHaveBeenCalledWith(fake.analyser);

    vi.advanceTimersByTime(TUNER_ANALYSIS_INTERVAL_MS);
    expect(onPitch).toHaveBeenCalledTimes(1);
    const sample = onPitch.mock.calls[0]?.[0];
    expect(sample).not.toBeNull();
    expect(Math.abs((sample?.frequency ?? 0) - 110)).toBeLessThan(0.5);
    expect(sample?.clarity).toBeGreaterThan(0.8);
    expect(onError).not.toHaveBeenCalled();
    expect(onLevel).toHaveBeenCalledTimes(1);
    expect(onLevel.mock.calls[0]?.[0].peak).toBeCloseTo(0.5, 1);
    expect(onLevel.mock.calls[0]?.[0].rms).toBeGreaterThan(0.3);

    engine.stop();
    expect(stop).toHaveBeenCalledTimes(1);
    expect(fake.sources[0]?.disconnect).toHaveBeenCalledTimes(1);
    expect(fake.close).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(TUNER_ANALYSIS_INTERVAL_MS * 3);
    expect(onPitch).toHaveBeenCalledTimes(1);
  });

  it('detects very quiet acoustic-level signals and reports their level', async () => {
    vi.useFakeTimers();
    const { engine, onPitch, onLevel } = setup({
      frequency: 110,
      amplitude: 0.001,
    });
    await expect(engine.start()).resolves.toBe(true);
    vi.advanceTimersByTime(TUNER_ANALYSIS_INTERVAL_MS);
    const sample = onPitch.mock.calls[0]?.[0];
    expect(sample).not.toBeNull();
    expect(Math.abs((sample?.frequency ?? 0) - 110)).toBeLessThan(0.5);
    expect(onLevel.mock.calls[0]?.[0].rms).toBeCloseTo(0.00071, 4);
    engine.stop();
  });

  it('ignores low-clarity candidates instead of showing a wrong note', async () => {
    vi.useFakeTimers();
    const { engine, onPitch } = setup({
      detect: () => ({ frequency: 110, clarity: 0.2 }),
    });
    await expect(engine.start()).resolves.toBe(true);
    vi.advanceTimersByTime(TUNER_ANALYSIS_INTERVAL_MS);
    expect(onPitch).toHaveBeenCalledWith(null);
    engine.stop();
  });

  it('attenuates out-of-band high frequencies before decimation', async () => {
    vi.useFakeTimers();
    const detect = vi.fn<
      (samples: Float32Array, sampleRate: number) => null
    >(() => null);
    const { engine } = setup({
      frequency: 23500,
      amplitude: 0.5,
      detect,
    });
    await expect(engine.start()).resolves.toBe(true);
    vi.advanceTimersByTime(TUNER_ANALYSIS_INTERVAL_MS);
    const samples = detect.mock.calls[0]?.[0] as Float32Array | undefined;
    expect(samples).toBeDefined();
    let sumSquares = 0;
    for (let index = 0; index < (samples?.length ?? 0); index += 1) {
      const value = samples?.[index] ?? 0;
      sumSquares += value * value;
    }
    const rms = Math.sqrt(sumSquares / (samples?.length ?? 1));
    expect(rms).toBeLessThan(0.003);
    engine.stop();
  });

  it('falls back to default microphone constraints when the device rejects them', async () => {
    const stream = createStream().stream;
    const getUserMedia = vi
      .fn()
      .mockRejectedValueOnce(
        Object.assign(new Error('bad constraint'), {
          name: 'OverconstrainedError',
        }),
      )
      .mockResolvedValueOnce(stream);
    vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } });
    try {
      await expect(requestBrowserMicrophone()).resolves.toBe(stream);
      expect(getUserMedia).toHaveBeenNthCalledWith(2, { audio: true });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('is idempotent while running and reports silence as null pitch', async () => {
    vi.useFakeTimers();
    const { engine, fake, onPitch } = setup();
    fake.analyser.getFloatTimeDomainData.mockImplementation((buffer) => {
      buffer.fill(0);
    });

    await expect(engine.start()).resolves.toBe(true);
    await expect(engine.start()).resolves.toBe(true);
    vi.advanceTimersByTime(TUNER_ANALYSIS_INTERVAL_MS);
    expect(onPitch).toHaveBeenCalledWith(null);
    engine.stop();
  });

  it('reports permission and device failures without creating audio context', async () => {
    vi.useFakeTimers();
    const { engine, onError, requestMicrophone, fake } = setup();
    requestMicrophone.mockRejectedValueOnce(
      Object.assign(new Error('denied'), { name: 'NotAllowedError' }),
    );
    await expect(engine.start()).resolves.toBe(false);
    expect(onError).toHaveBeenLastCalledWith('denied');
    expect(fake.createAnalyser).not.toHaveBeenCalled();

    requestMicrophone.mockRejectedValueOnce(
      Object.assign(new Error('missing'), { name: 'NotFoundError' }),
    );
    await expect(engine.start()).resolves.toBe(false);
    expect(onError).toHaveBeenLastCalledWith('no-device');
  });

  it('stops the stream when the audio context cannot be started', async () => {
    const fake = new FakeAudioContext();
    const { stream, stop } = createStream();
    const onPitch = vi.fn();
    const onError = vi.fn<(code: TunerErrorCode) => void>();
    const engine = new TunerEngine({
      createAudioContext: () => {
        throw new Error('no web audio');
      },
      requestMicrophone: async () => stream,
      onPitch,
      onError,
    });

    await expect(engine.start()).resolves.toBe(false);
    expect(onError).toHaveBeenLastCalledWith('audio');
    expect(stop).toHaveBeenCalledTimes(1);
    expect(onPitch).not.toHaveBeenCalled();
    expect(fake.close).not.toHaveBeenCalled();
  });

  it('plays a two-note success chime and suppresses analysis for a short moment', async () => {
    vi.useFakeTimers();
    const { engine, fake, onPitch } = setup({ frequency: 440 });
    await expect(engine.start()).resolves.toBe(true);

    // Let one frame establish a reading, then silence it.
    onPitch.mockClear();
    engine.playSuccessChime();
    expect(fake.oscillators).toHaveLength(2);
    expect(fake.gains).toHaveLength(2);
    for (const oscillator of fake.oscillators) {
      expect(oscillator.start).toHaveBeenCalledTimes(1);
      expect(oscillator.stop).toHaveBeenCalledTimes(1);
      expect(oscillator.connect).toHaveBeenCalledTimes(1);
    }
    for (const gain of fake.gains) {
      expect(gain.connect).toHaveBeenCalledWith(fake.destination);
    }

    vi.advanceTimersByTime(SUCCESS_CHIME_SUPPRESSION_MS - 10);
    expect(onPitch).not.toHaveBeenCalled();
    vi.advanceTimersByTime(TUNER_ANALYSIS_INTERVAL_MS * 2);
    expect(onPitch).toHaveBeenCalled();
    engine.stop();
  });

  it('does not emit callbacks after stop and supports dispose', async () => {
    vi.useFakeTimers();
    const { engine, stop, onPitch } = setup();
    await engine.start();
    engine.dispose();
    expect(stop).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(TUNER_ANALYSIS_INTERVAL_MS * 2);
    expect(onPitch).not.toHaveBeenCalled();
  });
});
