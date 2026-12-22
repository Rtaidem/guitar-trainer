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

  // Reject onset windows where the note has only just entered the right edge
  // of the buffer and the center is still pre-note silence or noise.
  const quarter = Math.floor(length / 4);
  const centralEnd = length - quarter;
  let centralEnergy = 0;
  for (let index = quarter; index < centralEnd; index += 1) {
    const value = samples[index] - mean;
    centralEnergy += value * value;
  }
  const centralRms = Math.sqrt(
    centralEnergy / Math.max(1, centralEnd - quarter),
  );
  if (centralRms < rms * ONSET_CENTRAL_RMS_RATIO) {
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
  let yinReliable = true;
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
      yinReliable = false;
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
    frequency < minHz ||
    frequency > maxHz
  ) {
    return null;
  }

  const resolved = resolveFundamental(
    frequency,
    centered,
    sampleRate,
    minHz,
    maxHz,
  );
  frequency = resolved.frequency;
  if (
    !Number.isFinite(frequency) ||
    frequency < minHz ||
    frequency > maxHz
  ) {
    return null;
  }
  if (
    !yinReliable &&
    (resolved.harmonicRun < 2 || resolved.coverage < 0.2)
  ) {
    return null;
  }

  const yinClarity = Math.max(0, Math.min(1, 1 - cmndf[tauEstimate]));
  const clarity = yinReliable
    ? yinClarity
    : Math.max(
        yinClarity,
        Math.min(
          0.95,
          0.5 + 0.05 * resolved.harmonicRun + 0.3 * resolved.coverage,
        ),
      );

  return {
    frequency,
    clarity,
  };
}

const ONSET_CENTRAL_RMS_RATIO = 0.4;
const MATCH_WEIGHT_FLOOR = 0.03;
const HARMONICS_FOR_SCORING = 8;
const PEAK_DIVISORS = 8;
const MAX_SPECTRUM_PEAKS = 16;
const SPECTRUM_PEAK_FLOOR = 0.03;
const HARMONIC_MATCH_TOLERANCE = 0.008;
const YIN_TOLERANCE = 0.002;
const MAX_YIN_FACTOR = 12;
const YIN_FACTORS = [
  1,
  1 / 2,
  1 / 3,
  1 / 4,
  2,
  3,
  4,
  5,
  6,
  7,
  8,
  9,
  10,
  11,
  12,
] as const;

interface SpectrumPeak {
  readonly frequency: number;
  readonly magnitude: number;
}

function fft(re: Float64Array, im: Float64Array): void {
  const size = re.length;
  for (let index = 1, reversed = 0; index < size; index += 1) {
    let bit = size >> 1;
    for (; reversed & bit; bit >>= 1) {
      reversed ^= bit;
    }
    reversed ^= bit;
    if (index < reversed) {
      const swapRe = re[index];
      re[index] = re[reversed];
      re[reversed] = swapRe;
      const swapIm = im[index];
      im[index] = im[reversed];
      im[reversed] = swapIm;
    }
  }
  for (let length = 2; length <= size; length <<= 1) {
    const angle = (-2 * Math.PI) / length;
    const stepRe = Math.cos(angle);
    const stepIm = Math.sin(angle);
    const half = length / 2;
    for (let start = 0; start < size; start += length) {
      let currentRe = 1;
      let currentIm = 0;
      for (let offset = 0; offset < half; offset += 1) {
        const leftIndex = start + offset;
        const rightIndex = leftIndex + half;
        const leftRe = re[leftIndex];
        const leftIm = im[leftIndex];
        const termRe =
          re[rightIndex] * currentRe - im[rightIndex] * currentIm;
        const termIm =
          re[rightIndex] * currentIm + im[rightIndex] * currentRe;
        re[leftIndex] = leftRe + termRe;
        im[leftIndex] = leftIm + termIm;
        re[rightIndex] = leftRe - termRe;
        im[rightIndex] = leftIm - termIm;
        const nextRe = currentRe * stepRe - currentIm * stepIm;
        currentIm = currentRe * stepIm + currentIm * stepRe;
        currentRe = nextRe;
      }
    }
  }
}

function interpolatePeakFrequency(
  magnitudes: Float64Array,
  bin: number,
  binHz: number,
): { readonly frequency: number; readonly magnitude: number } {
  const left = Math.log(Math.max(magnitudes[bin - 1], 1e-12));
  const center = Math.log(Math.max(magnitudes[bin], 1e-12));
  const right = Math.log(Math.max(magnitudes[bin + 1], 1e-12));
  const denominator = left - 2 * center + right;
  let shift = denominator !== 0 ? (0.5 * (left - right)) / denominator : 0;
  if (!Number.isFinite(shift) || Math.abs(shift) > 0.5) {
    shift = 0;
  }
  const logMagnitude = center - 0.25 * (left - right) * shift;
  return {
    frequency: (bin + shift) * binHz,
    magnitude: Math.exp(logMagnitude),
  };
}

function matchPeak(
  peaks: readonly SpectrumPeak[],
  target: number,
  harmonic = 1,
): SpectrumPeak | null {
  const tolerance =
    HARMONIC_MATCH_TOLERANCE +
    0.0004 * (harmonic - 1) * (harmonic - 1);
  let best: SpectrumPeak | null = null;
  let bestDifference = Number.POSITIVE_INFINITY;
  for (const peak of peaks) {
    const difference = Math.abs(peak.frequency - target) / target;
    if (difference <= tolerance && difference < bestDifference) {
      best = peak;
      bestDifference = difference;
    }
  }
  return best;
}

function compatibleYinFrequency(
  target: number,
  yinFrequency: number,
): number | null {
  for (let factor = 1; factor <= MAX_YIN_FACTOR; factor += 1) {
    const candidate = yinFrequency * factor;
    if (Math.abs(target / candidate - 1) <= YIN_TOLERANCE) {
      return candidate;
    }
  }
  for (let factor = 2; factor <= MAX_YIN_FACTOR; factor += 1) {
    const candidate = yinFrequency / factor;
    if (Math.abs(target / candidate - 1) <= YIN_TOLERANCE) {
      return candidate;
    }
  }
  return null;
}

function refineFromHarmonics(
  target: number,
  peaks: readonly SpectrumPeak[],
): number {
  const found: {
    readonly estimate: number;
    readonly weight: number;
    readonly harmonic: number;
  }[] = [];
  let maxMagnitude = 0;
  for (let harmonic = 1; harmonic <= HARMONICS_FOR_SCORING; harmonic += 1) {
    const peak = matchPeak(peaks, target * harmonic, harmonic);
    if (!peak) {
      continue;
    }
    if (peak.magnitude > maxMagnitude) {
      maxMagnitude = peak.magnitude;
    }
    found.push({
      estimate: peak.frequency / harmonic,
      weight: peak.magnitude,
      harmonic,
    });
  }
  if (found.length === 0 || maxMagnitude <= 0) {
    return target;
  }
  let weighted = 0;
  let totalWeight = 0;
  for (const item of found) {
    if (item.weight < maxMagnitude * MATCH_WEIGHT_FLOOR) {
      continue;
    }
    const weight = item.weight * item.harmonic;
    weighted += weight * item.estimate;
    totalWeight += weight;
  }
  return totalWeight > 0 ? weighted / totalWeight : target;
}

/**
 * YIN can lock onto a subharmonic period (for example 110 Hz instead of the
 * 329.63 Hz high E, which is its third harmonic) when the guitar body
 * resonates near 110 Hz or the fundamental is weak. Build candidate
 * fundamentals from the strongest Hann-windowed FFT peaks and score each one
 * by the weighted harmonic series actually present in the spectrum (with
 * fundamental strength as a tie-breaker), then refine the winner's frequency
 * from its harmonic peaks. This keeps low-string accuracy from YIN while
 * rejecting isolated resonances and octave/subharmonic ghosts.
 */
interface FundamentalResolution {
  readonly frequency: number;
  readonly harmonicRun: number;
  readonly coverage: number;
}

function resolveFundamental(
  frequency: number,
  centered: Float32Array,
  sampleRate: number,
  minHz: number,
  maxHz: number,
): FundamentalResolution {
  const length = centered.length;
  let fftSize = 1;
  while (fftSize < length) {
    fftSize <<= 1;
  }
  const re = new Float64Array(fftSize);
  const im = new Float64Array(fftSize);
  for (let index = 0; index < length; index += 1) {
    const window =
      0.5 *
      (1 - Math.cos((2 * Math.PI * index) / Math.max(1, length - 1)));
    re[index] = centered[index] * window;
  }
  fft(re, im);
  const magnitudes = new Float64Array(fftSize / 2 + 1);
  for (let bin = 0; bin <= fftSize / 2; bin += 1) {
    magnitudes[bin] = Math.hypot(re[bin], im[bin]);
  }
  const binHz = sampleRate / fftSize;

  let globalMax = 0;
  for (let bin = 1; bin < magnitudes.length - 1; bin += 1) {
    if (magnitudes[bin] > globalMax) {
      globalMax = magnitudes[bin];
    }
  }
  if (globalMax <= 0) {
    return { frequency, harmonicRun: 0, coverage: 0 };
  }

  const floor = globalMax * SPECTRUM_PEAK_FLOOR;
  const peaks: SpectrumPeak[] = [];
  for (let bin = 1; bin < magnitudes.length - 1; bin += 1) {
    const magnitude = magnitudes[bin];
    if (
      magnitude < floor ||
      magnitude <= magnitudes[bin - 1] ||
      magnitude < magnitudes[bin + 1]
    ) {
      continue;
    }
    const peak = interpolatePeakFrequency(magnitudes, bin, binHz);
    if (peak.frequency >= minHz) {
      peaks.push(peak);
    }
  }
  peaks.sort((left, right) => right.magnitude - left.magnitude);
  const topPeaks = peaks.slice(0, MAX_SPECTRUM_PEAKS);

  const candidates: number[] = [];
  const addCandidate = (value: number): void => {
    if (
      Number.isFinite(value) &&
      value >= minHz &&
      value <= maxHz
    ) {
      candidates.push(value);
    }
  };
  addCandidate(frequency);
  for (const factor of YIN_FACTORS) {
    addCandidate(frequency * factor);
  }
  for (const peak of topPeaks) {
    for (let divisor = 1; divisor <= PEAK_DIVISORS; divisor += 1) {
      addCandidate(peak.frequency / divisor);
    }
  }

  let totalPeakMagnitude = 0;
  for (const peak of peaks) {
    totalPeakMagnitude += peak.magnitude / globalMax;
  }

  let bestRun = -1;
  let bestWeight = -1;
  let bestMatchedMagnitude = -1;
  let bestFundamentalRatio = -1;
  let bestFrequency = frequency;
  for (const candidate of candidates) {
    let weightSum = 0;
    let matchedMagnitude = 0;
    let matchedCount = 0;
    let fundamentalRatio = 0;
    let run = 0;
    let longestRun = 0;
    for (let harmonic = 1; harmonic <= HARMONICS_FOR_SCORING; harmonic += 1) {
      const target = candidate * harmonic;
      const peak =
        target >= sampleRate / 2
          ? null
          : matchPeak(peaks, target, harmonic);
      if (!peak) {
        run = 0;
        continue;
      }
      matchedCount += 1;
      run += 1;
      if (run > longestRun) {
        longestRun = run;
      }
      weightSum += 1 / (harmonic * harmonic);
      matchedMagnitude += peak.magnitude / globalMax;
      if (harmonic === 1) {
        fundamentalRatio = peak.magnitude / globalMax;
      }
    }
    if (matchedCount === 0) {
      continue;
    }
    const better =
      longestRun > bestRun ||
      (longestRun === bestRun && weightSum > bestWeight + 1e-9) ||
      (longestRun === bestRun &&
        Math.abs(weightSum - bestWeight) <= 1e-9 &&
        matchedMagnitude > bestMatchedMagnitude + 1e-9) ||
      (longestRun === bestRun &&
        Math.abs(weightSum - bestWeight) <= 1e-9 &&
        Math.abs(matchedMagnitude - bestMatchedMagnitude) <= 1e-9 &&
        fundamentalRatio > bestFundamentalRatio + 1e-9) ||
      (longestRun === bestRun &&
        Math.abs(weightSum - bestWeight) <= 1e-9 &&
        Math.abs(matchedMagnitude - bestMatchedMagnitude) <= 1e-9 &&
        Math.abs(fundamentalRatio - bestFundamentalRatio) <= 1e-9 &&
        candidate < bestFrequency);
    if (better) {
      bestRun = longestRun;
      bestWeight = weightSum;
      bestMatchedMagnitude = matchedMagnitude;
      bestFundamentalRatio = fundamentalRatio;
      bestFrequency = candidate;
    }
  }

  if (bestRun < 0) {
    return { frequency: bestFrequency, harmonicRun: 0, coverage: 0 };
  }
  const yinEstimate = compatibleYinFrequency(bestFrequency, frequency);
  const resolvedFrequency =
    yinEstimate !== null
      ? yinEstimate
      : refineFromHarmonics(bestFrequency, peaks);
  return {
    frequency: resolvedFrequency,
    harmonicRun: bestRun,
    coverage:
      totalPeakMagnitude > 0
        ? Math.min(1, bestMatchedMagnitude / totalPeakMagnitude)
        : 0,
  };
}
