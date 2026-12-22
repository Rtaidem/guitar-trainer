import { describe, expect, it } from 'vitest';
import { centsBetween } from '../../domain/music';
import { detectPitch } from './pitchDetection';

function sine(
  frequency: number,
  sampleRate: number,
  length: number,
  amplitude = 0.5,
): Float32Array {
  const samples = new Float32Array(length);
  for (let index = 0; index < length; index += 1) {
    samples[index] =
      amplitude * Math.sin((2 * Math.PI * frequency * index) / sampleRate);
  }
  return samples;
}

function harmonic(
  frequency: number,
  sampleRate: number,
  length: number,
): Float32Array {
  const samples = new Float32Array(length);
  for (let index = 0; index < length; index += 1) {
    const phase = (2 * Math.PI * frequency * index) / sampleRate;
    samples[index] =
      0.35 * Math.sin(phase) +
      0.2 * Math.sin(2 * phase + 0.3) +
      0.1 * Math.sin(3 * phase + 0.7);
  }
  return samples;
}

function assertFrequency(
  samples: Float32Array,
  sampleRate: number,
  expected: number,
  toleranceCents = 8,
): void {
  const result = detectPitch(samples, sampleRate, { minHz: 25, maxHz: 1500 });
  expect(result).not.toBeNull();
  expect(
    Math.abs(centsBetween(result?.frequency ?? 0, expected)),
    `expected ${expected} Hz, got ${result?.frequency}`,
  ).toBeLessThanOrEqual(toleranceCents);
}

describe('detectPitch', () => {
  const sampleRate = 8000;

  it('detects concert A and common guitar/bass string frequencies', () => {
    for (const frequency of [
      27.5, // A0, five-string bass drop A
      30.87, // B0, five-string bass standard
      41.2, // E1, bass standard
      55, // A1
      82.41, // E2, guitar low E
      110, // A2
      146.83, // D3
      196, // G3
      246.94, // B3
      329.63, // E4, guitar high E
      440, // A4
      659.25, // E5
    ]) {
      assertFrequency(
        sine(frequency, sampleRate, 4096),
        sampleRate,
        frequency,
      );
    }
  });

  it('resolves detuned notes within a few cents', () => {
    assertFrequency(sine(452, sampleRate, 4096), sampleRate, 452);
    assertFrequency(sine(432, sampleRate, 4096), sampleRate, 432);
    assertFrequency(
      sine(110 * 2 ** (20 / 1200), sampleRate, 4096),
      sampleRate,
      110 * 2 ** (20 / 1200),
    );
  });

  it('handles harmonic-rich tones without octave errors', () => {
    const result = detectPitch(harmonic(110, sampleRate, 4096), sampleRate, {
      minHz: 25,
      maxHz: 1500,
    });
    expect(result).not.toBeNull();
    expect(
      Math.abs(centsBetween(result?.frequency ?? 0, 110)),
    ).toBeLessThanOrEqual(5);
    expect(result?.clarity).toBeGreaterThan(0.7);
  });

  it('rejects silence, quiet noise and very short buffers', () => {
    expect(detectPitch(new Float32Array(4096), sampleRate)).toBeNull();
    expect(
      detectPitch(sine(440, sampleRate, 4096, 0.0001), sampleRate),
    ).toBeNull();

    const noise = new Float32Array(4096);
    let seed = 123456789;
    for (let index = 0; index < noise.length; index += 1) {
      seed = (1664525 * seed + 1013904223) >>> 0;
      noise[index] = (seed / 0xffffffff - 0.5) * 0.8;
    }
    expect(detectPitch(noise, sampleRate, { minHz: 25, maxHz: 1500 })).toBeNull();

    expect(detectPitch(sine(440, sampleRate, 32), sampleRate)).toBeNull();
    expect(detectPitch(sine(440, sampleRate, 4096), 0)).toBeNull();
  });

  it('rejects an invalid frequency range', () => {
    const samples = sine(220, sampleRate, 4096);
    expect(
      detectPitch(samples, sampleRate, { minHz: 500, maxHz: 100 }),
    ).toBeNull();
  });

  it('detects quiet acoustic-level signals down to the new sensitivity floor', () => {
    for (const frequency of [82.41, 110, 329.63]) {
      assertFrequency(
        sine(frequency, sampleRate, 4096, 0.001),
        sampleRate,
        frequency,
        8,
      );
    }
    expect(
      detectPitch(sine(110, sampleRate, 4096, 0.0001), sampleRate, {
        silenceThreshold: 0.0005,
      }),
    ).toBeNull();
  });

  it('keeps the true fundamental when it is much weaker than overtones', () => {
    const length = 4096;
    const samples = new Float32Array(length);
    const frequency = 110;
    for (let index = 0; index < length; index += 1) {
      const phase = (2 * Math.PI * frequency * index) / sampleRate;
      samples[index] =
        0.06 * Math.sin(phase) +
        0.45 * Math.sin(2 * phase + 0.2) +
        0.25 * Math.sin(3 * phase + 0.5) +
        0.12 * Math.sin(4 * phase + 0.9);
    }
    assertFrequency(samples, sampleRate, frequency, 8);
  });

  it('recognises high E and other guitar strings despite acoustic body resonance at 110 Hz', () => {
    const length = 4096;
    for (const frequency of [329.63, 311.13, 293.66, 246.94]) {
      const samples = new Float32Array(length);
      for (let index = 0; index < length; index += 1) {
        const time = index / sampleRate;
        const phase = 2 * Math.PI * frequency * time;
        const body = 2 * Math.PI * 110 * time;
        const envelope = Math.exp(-2.5 * time);
        samples[index] =
          0.35 * Math.sin(body) +
          envelope *
            (0.28 * Math.sin(phase) +
              0.2 * Math.sin(2 * phase + 0.3) +
              0.12 * Math.sin(3 * phase + 0.6) +
              0.06 * Math.sin(4 * phase + 0.9));
      }
      assertFrequency(samples, sampleRate, frequency, 10);
    }
  });

  it('stays on high strings at the engine 24 kHz analysis rate with body resonance', () => {
    const sampleRate = 24000;
    const length = 8192;
    for (const frequency of [329.63, 293.66, 246.94, 196, 73.42]) {
      const samples = new Float32Array(length);
      for (let index = 0; index < length; index += 1) {
        const time = index / sampleRate;
        const phase = 2 * Math.PI * frequency * time;
        const body = 2 * Math.PI * 110 * time;
        const envelope = Math.exp(-2.5 * time);
        samples[index] =
          0.35 * Math.sin(body) +
          envelope *
            (0.28 * Math.sin(phase) +
              0.2 * Math.sin(2 * phase + 0.3) +
              0.12 * Math.sin(3 * phase + 0.6) +
              0.06 * Math.sin(4 * phase + 0.9));
      }
      assertFrequency(samples, sampleRate, frequency, 10);
    }
  });

  it('still resolves a genuine A2 even with weak fundamental and strong harmonics', () => {
    const length = 4096;
    const samples = new Float32Array(length);
    const frequency = 110;
    for (let index = 0; index < length; index += 1) {
      const phase = (2 * Math.PI * frequency * index) / sampleRate;
      samples[index] =
        0.06 * Math.sin(phase) +
        0.45 * Math.sin(2 * phase + 0.2) +
        0.25 * Math.sin(3 * phase + 0.5) +
        0.12 * Math.sin(4 * phase + 0.9);
    }
    assertFrequency(samples, sampleRate, frequency, 8);
  });

  it('does not jump an octave when the second harmonic dominates', () => {
    const length = 4096;
    const samples = new Float32Array(length);
    const frequency = 110;
    for (let index = 0; index < length; index += 1) {
      const phase = (2 * Math.PI * frequency * index) / sampleRate;
      samples[index] =
        0.02 * Math.sin(phase) +
        0.5 * Math.sin(2 * phase + 0.2) +
        0.03 * Math.sin(3 * phase + 0.5) +
        0.05 * Math.sin(4 * phase + 0.9);
    }
    assertFrequency(samples, sampleRate, frequency, 8);
  });

  it('handles decaying acoustic plucks with harmonics and envelope', () => {
    for (const frequency of [82.41, 110, 146.83, 196, 246.94, 329.63]) {
      const length = 4096;
      const samples = new Float32Array(length);
      for (let index = 0; index < length; index += 1) {
        const time = index / sampleRate;
        const envelope = Math.exp(-3 * time);
        const phase = 2 * Math.PI * frequency * time;
        samples[index] =
          envelope *
          (0.35 * Math.sin(phase) +
            0.28 * Math.sin(2 * phase + 0.4) +
            0.18 * Math.sin(3 * phase + 0.8) +
            0.1 * Math.sin(4 * phase + 1.1));
      }
      assertFrequency(samples, sampleRate, frequency, 8);
    }
  });

  it('survives loud clipped waveforms without octave jumps', () => {
    const length = 4096;
    const samples = new Float32Array(length);
    const frequency = 110;
    for (let index = 0; index < length; index += 1) {
      const value =
        1.8 * Math.sin((2 * Math.PI * frequency * index) / sampleRate);
      samples[index] = Math.max(-1, Math.min(1, value));
    }
    assertFrequency(samples, sampleRate, frequency, 8);
  });

  it('reports high clarity for a clean tone and lower clarity for noisy signal', () => {
    const clean = detectPitch(sine(220, sampleRate, 4096), sampleRate);
    expect(clean?.clarity).toBeGreaterThan(0.9);

    const noisy = sine(220, sampleRate, 4096);
    let seed = 42;
    for (let index = 0; index < noisy.length; index += 1) {
      seed = (1664525 * seed + 1013904223) >>> 0;
      noisy[index] += (seed / 0xffffffff - 0.5) * 0.3;
    }
    const result = detectPitch(noisy, sampleRate, { minHz: 25, maxHz: 1500 });
    if (result !== null) {
      expect(result.clarity).toBeLessThan(clean?.clarity ?? 1);
      expect(
        Math.abs(centsBetween(result.frequency, 220)),
      ).toBeLessThanOrEqual(10);
    }
  });
});
