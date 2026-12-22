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
  const silenceThreshold = options.silenceThreshold ?? 0.005;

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

  const minTau = Math.max(2, Math.floor(sampleRate / maxHz));
  const maxTau = Math.min(length - 2, Math.ceil(sampleRate / minHz));
  const windowSize = length - maxTau;
  if (maxTau <= minTau || windowSize < 2) {
    return null;
  }

  const normalized = new Float32Array(length - maxTau);
  for (let index = 0; index < normalized.length; index += 1) {
    normalized[index] = samples[index] - mean;
  }

  const difference = new Float32Array(maxTau + 1);
  for (let tau = 1; tau <= maxTau; tau += 1) {
    let sum = 0;
    for (let index = 0; index < normalized.length; index += 1) {
      const delta = normalized[index] - samples[index + tau] + mean;
      sum += delta * delta;
    }
    difference[tau] = sum / normalized.length;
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

  const frequency = sampleRate / betterTau;
  if (
    !Number.isFinite(frequency) ||
    frequency < minHz * 0.5 ||
    frequency > maxHz * 2
  ) {
    return null;
  }

  return {
    frequency,
    clarity: Math.max(0, Math.min(1, 1 - cmndf[tauEstimate])),
  };
}
