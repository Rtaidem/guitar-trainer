export interface PitchResult {
  readonly frequency: number;
  readonly clarity: number;
}

export interface DetectPitchOptions {
  readonly minHz?: number;
  readonly maxHz?: number;
  readonly threshold?: number;
  readonly maxClarityDelta?: number;
  readonly silenceThreshold?: number;
}

/**
 * Yin-style pitch detector built on the cumulative mean normalized difference
 * function with parabolic interpolation. Pure and dependency-free so it can be
 * unit-tested with synthetic signals.
 */
export function detectPitch(
  samples: Float32Array,
  sampleRate: number,
  options: DetectPitchOptions = {},
): PitchResult | null {
  const minHz = options.minHz ?? 25;
  const maxHz = options.maxHz ?? 1500;
  const threshold = options.threshold ?? 0.15;
  const maxClarityDelta = options.maxClarityDelta ?? 0.35;
  const silenceThreshold = options.silenceThreshold ?? 0.0005;

  if (!Number.isFinite(sampleRate) || sampleRate <= 0) {
    return null;
  }
  const length = samples.length;
  if (length < 64) {
    return null;
  }

  let mean = 0;
  for (let index = 0; index < length; index += 1) {
    mean += samples[index];
  }
  mean /= length;

  let energy = 0;
  for (let index = 0; index < length; index += 1) {
    const value = samples[index] - mean;
    energy += value * value;
  }
  const rms = Math.sqrt(energy / length);
  if (rms < silenceThreshold) {
    return null;
  }

  // Normalize to unit RMS so the fixed YIN thresholds behave the same for
  // quiet acoustic signals and loud clipped ones.
  const scale = 1 / rms;
  const centered = new Float32Array(length);
  for (let index = 0; index < length; index += 1) {
    centered[index] = (samples[index] - mean) * scale;
  }

  const minTau = Math.max(2, Math.floor(sampleRate / maxHz));
  const maxTau = Math.min(length - 2, Math.ceil(sampleRate / minHz));
  const windowSize = length - maxTau;
  if (maxTau <= minTau || windowSize < 2) {
    return null;
  }

  const difference = new Float32Array(maxTau + 1);
  for (let tau = 1; tau <= maxTau; tau += 1) {
    let sum = 0;
    for (let index = 0; index < windowSize; index += 1) {
      const delta = centered[index] - centered[index + tau];
      sum += delta * delta;
    }
    difference[tau] = sum / windowSize;
  }

  const cmndf = new Float32Array(maxTau + 1);
  cmndf[0] = 1;
  let runningSum = 0;
  for (let tau = 1; tau <= maxTau; tau += 1) {
    runningSum += difference[tau];
    cmndf[tau] =
      runningSum > 0 ? (difference[tau] * tau) / runningSum : 1;
  }

  let tauEstimate = -1;
  for (let tau = minTau; tau < maxTau; tau += 1) {
    if (cmndf[tau] < threshold) {
      let refined = tau;
      while (
        refined + 1 <= maxTau &&
        cmndf[refined + 1] < cmndf[refined]
      ) {
        refined += 1;
      }
      tauEstimate = refined;
      break;
    }
  }

  if (tauEstimate === -1) {
    let bestTau = minTau;
    for (let tau = minTau + 1; tau <= maxTau; tau += 1) {
      if (cmndf[tau] < cmndf[bestTau]) {
        bestTau = tau;
      }
    }
    if (cmndf[bestTau] > maxClarityDelta) {
      return null;
    }
    tauEstimate = bestTau;
  }

  let betterTau = tauEstimate;
  if (tauEstimate > minTau && tauEstimate < maxTau) {
    const previous = cmndf[tauEstimate - 1];
    const current = cmndf[tauEstimate];
    const next = cmndf[tauEstimate + 1];
    const denominator = 2 * (2 * current - next - previous);
    if (Math.abs(denominator) > 1e-12) {
      const shift = (next - previous) / denominator;
      if (shift > -1 && shift < 1) {
        betterTau = tauEstimate + shift;
      }
    }
  }

  let frequency = sampleRate / betterTau;
  if (
    !Number.isFinite(frequency) ||
    frequency < minHz * 0.5 ||
    frequency > maxHz * 2
  ) {
    return null;
  }

  frequency = resolveSubharmonic(frequency, centered, sampleRate, minHz);

  return {
    frequency,
    clarity: Math.max(0, Math.min(1, 1 - cmndf[tauEstimate])),
  };
}

const SUBHARMONIC_RATIO_THRESHOLD = 0.03;

function goertzelMagnitude(
  samples: Float32Array,
  sampleRate: number,
  frequency: number,
): number {
  const length = samples.length;
  const omega = (2 * Math.PI * frequency) / sampleRate;
  const coefficient = 2 * Math.cos(omega);
  let previous = 0;
  let previousPrevious = 0;
  for (let index = 0; index < length; index += 1) {
    const window =
      0.5 * (1 - Math.cos((2 * Math.PI * index) / Math.max(1, length - 1)));
    const current =
      samples[index] * window + coefficient * previous - previousPrevious;
    previousPrevious = previous;
    previous = current;
  }
  const power =
    previous * previous +
    previousPrevious * previousPrevious -
    coefficient * previous * previousPrevious;
  return Math.sqrt(Math.max(0, power));
}

/**
 * YIN prefers the first period and can lock onto the second harmonic when it
 * is much louder than the fundamental (common on acoustic guitar high strings).
 * If the signal also contains real energy at half the detected frequency, move
 * one octave down. Hann-windowed Goertzel magnitudes keep leakage negligible.
 */
function resolveSubharmonic(
  frequency: number,
  centered: Float32Array,
  sampleRate: number,
  minHz: number,
): number {
  let current = frequency;
  for (let iteration = 0; iteration < 2; iteration += 1) {
    const half = current / 2;
    if (half < minHz * 0.95) {
      break;
    }
    const currentMagnitude = goertzelMagnitude(
      centered,
      sampleRate,
      current,
    );
    const halfMagnitude = goertzelMagnitude(centered, sampleRate, half);
    if (
      currentMagnitude > 0 &&
      halfMagnitude >= currentMagnitude * SUBHARMONIC_RATIO_THRESHOLD
    ) {
      current = half;
    } else {
      break;
    }
  }
  return current;
}
