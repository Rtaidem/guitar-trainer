import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ACCENT_FREQUENCY,
  BEAT_FREQUENCY,
  LOOKAHEAD_MS,
  MetronomeEngine,
  START_DELAY_SECONDS,
  createBrowserAudioContext,
} from './metronomeEngine';

class FakeAudioParam {
  value = 0;
  setValueAtTime = vi.fn((value: number) => {
    this.value = value;
  });
  linearRampToValueAtTime = vi.fn((value: number) => {
    this.value = value;
  });
  exponentialRampToValueAtTime = vi.fn((value: number) => {
    this.value = value;
  });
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

class FakeAudioContext {
  currentTime = 0;
  state: AudioContextState = 'suspended';
  destination = {};
  oscillators: FakeOscillator[] = [];
  gains: FakeGainNode[] = [];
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

function createFakeContext() {
  const fake = new FakeAudioContext();
  const factory = () => fake as unknown as AudioContext;
  return { fake, factory };
}

function startTimes(fake: FakeAudioContext): number[] {
  return fake.oscillators.map(
    (oscillator) => oscillator.start.mock.calls[0]?.[0] as number,
  );
}

describe('MetronomeEngine', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('starts the audio context on start and schedules clicks ahead', () => {
    const { fake, factory } = createFakeContext();
    const engine = new MetronomeEngine({
      createContext: factory,
      initialBpm: 120,
    });

    expect(engine.start()).toBe(true);
    expect(engine.isRunning).toBe(true);
    expect(fake.resume).toHaveBeenCalledTimes(1);
    expect(fake.oscillators).toHaveLength(1);

    const [oscillator] = fake.oscillators;
    expect(oscillator.start).toHaveBeenCalledWith(START_DELAY_SECONDS);
    expect(oscillator.frequency.setValueAtTime).toHaveBeenCalledWith(
      ACCENT_FREQUENCY,
      START_DELAY_SECONDS,
    );
    expect(oscillator.connect).toHaveBeenCalledWith(fake.gains[0]);
    expect(fake.gains[0].connect).toHaveBeenCalledWith(fake.destination);
    expect(vi.getTimerCount()).toBe(1);

    engine.stop();
  });

  it('schedules beats on an exact monotonic grid without drift', () => {
    const { fake, factory } = createFakeContext();
    const engine = new MetronomeEngine({
      createContext: factory,
      initialBpm: 120,
    });
    engine.start();

    for (let elapsed = LOOKAHEAD_MS; elapsed <= 2500; elapsed += LOOKAHEAD_MS) {
      fake.currentTime = elapsed / 1000;
      vi.advanceTimersByTime(LOOKAHEAD_MS);
    }

    const times = startTimes(fake);
    expect(times.length).toBeGreaterThanOrEqual(5);
    for (let index = 1; index < times.length; index += 1) {
      expect(times[index] - times[index - 1]).toBeCloseTo(0.5, 9);
    }
    expect(times[0]).toBeCloseTo(START_DELAY_SECONDS, 9);
    expect(vi.getTimerCount()).toBe(1);

    engine.stop();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('reports visual beats when their audio time is reached', () => {
    const { fake, factory } = createFakeContext();
    const beats: number[] = [];
    const engine = new MetronomeEngine({
      createContext: factory,
      initialBpm: 240,
      initialTimeSignature: '4/4',
      onBeat: (beat) => beats.push(beat),
    });
    engine.start();

    for (let elapsed = LOOKAHEAD_MS; elapsed <= 1300; elapsed += LOOKAHEAD_MS) {
      fake.currentTime = elapsed / 1000;
      vi.advanceTimersByTime(LOOKAHEAD_MS);
    }

    expect(beats.slice(0, 6)).toEqual([0, 1, 2, 3, 0, 1]);
    engine.stop();
  });

  it('produces six eighth-note beats for 6/8 with an accent only on beat one', () => {
    const { fake, factory } = createFakeContext();
    const beats: number[] = [];
    const engine = new MetronomeEngine({
      createContext: factory,
      initialBpm: 240,
      initialTimeSignature: '6/8',
      onBeat: (beat) => beats.push(beat),
    });
    engine.start();

    for (let elapsed = LOOKAHEAD_MS; elapsed <= 1800; elapsed += LOOKAHEAD_MS) {
      fake.currentTime = elapsed / 1000;
      vi.advanceTimersByTime(LOOKAHEAD_MS);
    }

    expect(beats.slice(0, 8)).toEqual([0, 1, 2, 3, 4, 5, 0, 1]);

    const frequencies = fake.oscillators.map(
      (oscillator) => oscillator.frequency.setValueAtTime.mock.calls[0]?.[0],
    );
    expect(frequencies[0]).toBe(ACCENT_FREQUENCY);
    expect(
      frequencies.slice(1, 6).every((value) => value === BEAT_FREQUENCY),
    ).toBe(true);
    expect(frequencies[6]).toBe(ACCENT_FREQUENCY);
    expect(fake.gains[0].gain.linearRampToValueAtTime.mock.calls[0]?.[0]).toBeCloseTo(
      0.7 * 0.9,
      6,
    );
    expect(fake.gains[1].gain.linearRampToValueAtTime.mock.calls[0]?.[0]).toBeCloseTo(
      0.7 * 0.55,
      6,
    );

    engine.stop();
  });

  it('ignores repeated start calls while running and repeated stops', () => {
    const { fake, factory } = createFakeContext();
    const createContext = vi.fn(factory);
    const engine = new MetronomeEngine({ createContext });

    engine.start();
    engine.start();
    engine.start();

    expect(createContext).toHaveBeenCalledTimes(1);
    expect(fake.resume).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(1);

    engine.stop();
    engine.stop();
    expect(engine.isRunning).toBe(false);
    expect(vi.getTimerCount()).toBe(0);

    vi.advanceTimersByTime(1000);
    fake.currentTime = 1;
    vi.advanceTimersByTime(1000);
    expect(fake.oscillators).toHaveLength(1);

    engine.stop();
  });

  it('cancels scheduled nodes and starts again cleanly after stop', () => {
    const { fake, factory } = createFakeContext();
    const beats: number[] = [];
    const engine = new MetronomeEngine({
      createContext: factory,
      initialBpm: 120,
      onBeat: (beat) => beats.push(beat),
    });

    engine.start();
    const firstOscillator = fake.oscillators[0];
    engine.stop();

    expect(firstOscillator.disconnect).toHaveBeenCalled();
    expect(fake.gains[0].disconnect).toHaveBeenCalled();
    expect(firstOscillator.onended).toBeNull();
    expect(vi.getTimerCount()).toBe(0);

    const countBefore = fake.oscillators.length;
    engine.start();
    expect(fake.resume).toHaveBeenCalledTimes(2);
    expect(fake.oscillators.length).toBe(countBefore + 1);
    expect(vi.getTimerCount()).toBe(1);

    for (let elapsed = LOOKAHEAD_MS; elapsed <= 100; elapsed += LOOKAHEAD_MS) {
      fake.currentTime = elapsed / 1000;
      vi.advanceTimersByTime(LOOKAHEAD_MS);
    }
    expect(beats).toEqual([0]);

    engine.stop();
  });

  it('cleans up a scheduled oscillator when it finishes playing', () => {
    const { fake, factory } = createFakeContext();
    const engine = new MetronomeEngine({ createContext: factory });
    engine.start();

    const [oscillator] = fake.oscillators;
    oscillator.onended?.();
    expect(oscillator.disconnect).toHaveBeenCalled();
    expect(fake.gains[0].disconnect).toHaveBeenCalled();

    // Stopping afterwards must not disconnect the finished nodes a second time.
    const disconnectCalls = oscillator.disconnect.mock.calls.length;
    engine.stop();
    expect(oscillator.disconnect).toHaveBeenCalledTimes(disconnectCalls);
  });

  it('applies tempo changes to the next scheduled beat', () => {
    const { fake, factory } = createFakeContext();
    const engine = new MetronomeEngine({
      createContext: factory,
      initialBpm: 120,
    });
    engine.start();
    engine.setBpm(240);

    for (let elapsed = LOOKAHEAD_MS; elapsed <= 900; elapsed += LOOKAHEAD_MS) {
      fake.currentTime = elapsed / 1000;
      vi.advanceTimersByTime(LOOKAHEAD_MS);
    }

    const times = startTimes(fake);
    expect(times.length).toBeGreaterThanOrEqual(4);
    expect(times[0]).toBeCloseTo(0.05, 9);
    expect(times[1]).toBeCloseTo(0.3, 9);
    expect(times[2]).toBeCloseTo(0.55, 9);
    expect(times[3]).toBeCloseTo(0.8, 9);
    engine.stop();
  });

  it('resets the beat count when the time signature changes while running', () => {
    const { fake, factory } = createFakeContext();
    const beats: number[] = [];
    const engine = new MetronomeEngine({
      createContext: factory,
      initialBpm: 240,
      initialTimeSignature: '4/4',
      onBeat: (beat) => beats.push(beat),
    });
    engine.start();

    for (let elapsed = LOOKAHEAD_MS; elapsed <= 400; elapsed += LOOKAHEAD_MS) {
      fake.currentTime = elapsed / 1000;
      vi.advanceTimersByTime(LOOKAHEAD_MS);
    }
    expect(beats.slice(0, 2)).toEqual([0, 1]);

    engine.setTimeSignature('3/4');
    beats.length = 0;

    for (let elapsed = 425; elapsed <= 1400; elapsed += LOOKAHEAD_MS) {
      fake.currentTime = elapsed / 1000;
      vi.advanceTimersByTime(LOOKAHEAD_MS);
    }
    expect(beats.slice(0, 4)).toEqual([0, 1, 2, 0]);
    engine.stop();
  });

  it('supports disabling the accent and changing volume', () => {
    const { fake, factory } = createFakeContext();
    const engine = new MetronomeEngine({
      createContext: factory,
      initialBpm: 240,
      initialAccentEnabled: false,
      initialVolume: 0.5,
    });
    engine.setAccentEnabled(false);
    engine.setVolume(0.5);
    engine.start();

    for (let elapsed = LOOKAHEAD_MS; elapsed <= 300; elapsed += LOOKAHEAD_MS) {
      fake.currentTime = elapsed / 1000;
      vi.advanceTimersByTime(LOOKAHEAD_MS);
    }

    const frequencies = fake.oscillators.map(
      (oscillator) => oscillator.frequency.setValueAtTime.mock.calls[0]?.[0],
    );
    expect(frequencies.every((value) => value === BEAT_FREQUENCY)).toBe(true);
    expect(
      fake.gains[0].gain.linearRampToValueAtTime.mock.calls[0]?.[0],
    ).toBeCloseTo(0.5 * 0.55, 6);
    engine.stop();

    const lastGainPeak = () =>
      fake.gains[fake.gains.length - 1].gain.linearRampToValueAtTime.mock
        .calls[0]?.[0] as number;

    engine.setVolume(2);
    engine.start();
    expect(lastGainPeak()).toBeCloseTo(0.55, 6);
    engine.stop();

    engine.setVolume(-1);
    engine.start();
    expect(lastGainPeak()).toBeCloseTo(0.0001, 6);
    engine.stop();

    engine.setVolume(Number.NaN);
    engine.start();
    expect(lastGainPeak()).toBeCloseTo(0.0001, 6);
    engine.stop();
  });

  it('enables the accent again for newly scheduled clicks', () => {
    const { fake, factory } = createFakeContext();
    const engine = new MetronomeEngine({
      createContext: factory,
      initialBpm: 240,
      initialAccentEnabled: false,
    });
    engine.start();
    expect(fake.oscillators[0].frequency.setValueAtTime).toHaveBeenCalledWith(
      BEAT_FREQUENCY,
      START_DELAY_SECONDS,
    );

    engine.setAccentEnabled(true);
    engine.stop();
    const countBeforeRestart = fake.oscillators.length;
    engine.start();

    expect(
      fake.oscillators[countBeforeRestart].frequency.setValueAtTime,
    ).toHaveBeenCalledWith(ACCENT_FREQUENCY, START_DELAY_SECONDS);
    engine.stop();
  });

  it('reports an error when the audio context cannot be created', () => {
    const onError = vi.fn();
    const failure = new Error('no audio');
    const factory = vi.fn(() => {
      throw failure;
    });
    const engine = new MetronomeEngine({
      createContext: factory,
      onError,
    });

    expect(engine.start()).toBe(false);
    expect(engine.isRunning).toBe(false);
    expect(onError).toHaveBeenCalledWith(failure);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('stops and reports an error when resume is rejected', async () => {
    const { fake, factory } = createFakeContext();
    const failure = new Error('resume failed');
    fake.resume.mockRejectedValueOnce(failure);
    const onError = vi.fn();
    const engine = new MetronomeEngine({
      createContext: factory,
      onError,
    });

    expect(engine.start()).toBe(true);
    await Promise.resolve();
    await Promise.resolve();

    expect(onError).toHaveBeenCalledWith(failure);
    expect(engine.isRunning).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('disposes the audio context and ignores start after disposal', async () => {
    const { fake, factory } = createFakeContext();
    const engine = new MetronomeEngine({ createContext: factory });
    engine.start();
    engine.dispose();
    engine.dispose();

    expect(engine.isRunning).toBe(false);
    expect(fake.close).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
    expect(engine.start()).toBe(false);
    expect(engine.isRunning).toBe(false);
  });

  it('reports an error if closing the audio context fails during disposal', async () => {
    const { fake, factory } = createFakeContext();
    const failure = new Error('close failed');
    fake.close.mockRejectedValueOnce(failure);
    const onError = vi.fn();
    const engine = new MetronomeEngine({ createContext: factory, onError });
    engine.start();
    engine.dispose();
    await Promise.resolve();
    await Promise.resolve();

    expect(onError).toHaveBeenCalledWith(failure);
  });
});

describe('createBrowserAudioContext', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('throws when Web Audio API is unavailable', () => {
    expect(() => createBrowserAudioContext()).toThrow(/Web Audio/);
  });

  it('creates a context using AudioContext', () => {
    const instance = { kind: 'audio-context' };
    const Constructor = vi.fn(function () {
      return instance;
    });
    vi.stubGlobal('AudioContext', Constructor);

    expect(createBrowserAudioContext()).toBe(instance);
    expect(Constructor).toHaveBeenCalledTimes(1);
  });

  it('falls back to webkitAudioContext', () => {
    const instance = { kind: 'webkit-audio-context' };
    const Constructor = vi.fn(function () {
      return instance;
    });
    vi.stubGlobal('webkitAudioContext', Constructor);

    expect(createBrowserAudioContext()).toBe(instance);
    expect(Constructor).toHaveBeenCalledTimes(1);
  });
});
