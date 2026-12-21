import {
  clampBpm,
  getBeatCount,
  getSecondsPerBeat,
  type TimeSignature,
} from './metronomeLogic';

export const LOOKAHEAD_MS = 25;
export const SCHEDULE_AHEAD_SECONDS = 0.1;
export const START_DELAY_SECONDS = 0.05;
export const CLICK_DURATION_SECONDS = 0.06;
export const ACCENT_FREQUENCY = 1600;
export const BEAT_FREQUENCY = 1000;

const DEFAULT_VOLUME = 0.7;
const ACCENT_GAIN = 0.9;
const BEAT_GAIN = 0.55;
const SILENCE_FLOOR = 0.0001;
const ATTACK_SECONDS = 0.002;

interface ScheduledClick {
  readonly oscillator: OscillatorNode;
  readonly gain: GainNode;
}

interface VisualBeat {
  readonly beatIndex: number;
  readonly time: number;
}

export interface MetronomeEngineOptions {
  readonly createContext: () => AudioContext;
  readonly onBeat?: (beatIndex: number) => void;
  readonly onError?: (error: unknown) => void;
  readonly initialBpm?: number;
  readonly initialTimeSignature?: TimeSignature;
  readonly initialAccentEnabled?: boolean;
  readonly initialVolume?: number;
}

type AudioContextConstructor = new () => AudioContext;

function clampVolume(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(1, Math.max(0, value));
}

export function createBrowserAudioContext(): AudioContext {
  if (typeof window === 'undefined') {
    throw new Error('Web Audio API is unavailable');
  }
  const scopedWindow = window as typeof window & {
    webkitAudioContext?: AudioContextConstructor;
  };
  const Constructor = window.AudioContext ?? scopedWindow.webkitAudioContext;
  if (!Constructor) {
    throw new Error('Web Audio API is unavailable');
  }
  return new Constructor();
}

export class MetronomeEngine {
  private readonly options: MetronomeEngineOptions;
  private context: AudioContext | null = null;
  private timerId: ReturnType<typeof setInterval> | null = null;
  private running = false;
  private disposed = false;
  private bpm: number;
  private timeSignature: TimeSignature;
  private accentEnabled: boolean;
  private volume: number;
  private nextBeatIndex = 0;
  private nextNoteTime = 0;
  private lastScheduledNoteTime: number | null = null;
  private visualQueue: VisualBeat[] = [];
  private readonly activeClicks = new Set<ScheduledClick>();

  constructor(options: MetronomeEngineOptions) {
    this.options = options;
    this.bpm = clampBpm(options.initialBpm ?? 120);
    this.timeSignature = options.initialTimeSignature ?? '4/4';
    this.accentEnabled = options.initialAccentEnabled ?? true;
    this.volume = clampVolume(options.initialVolume ?? DEFAULT_VOLUME);
  }

  get isRunning(): boolean {
    return this.running;
  }

  start(): boolean {
    if (this.disposed) {
      return false;
    }
    if (this.running) {
      return true;
    }
    if (!this.context) {
      try {
        this.context = this.options.createContext();
      } catch (error) {
        this.options.onError?.(error);
        return false;
      }
    }

    const context = this.context;
    try {
      const resumeResult = context.resume();
      void Promise.resolve(resumeResult).catch((error: unknown) => {
        if (this.disposed) {
          return;
        }
        this.options.onError?.(error);
        this.stop();
      });
    } catch (error) {
      this.options.onError?.(error);
      return false;
    }

    this.running = true;
    this.nextBeatIndex = 0;
    this.lastScheduledNoteTime = null;
    this.visualQueue = [];
    this.nextNoteTime = context.currentTime + START_DELAY_SECONDS;
    this.tick();
    this.timerId = setInterval(() => this.tick(), LOOKAHEAD_MS);
    return true;
  }

  stop(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.running = false;
    this.visualQueue = [];
    this.lastScheduledNoteTime = null;
    this.cancelScheduledClicks();
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    this.stop();
    const context = this.context;
    this.context = null;
    if (context) {
      try {
        void Promise.resolve(context.close()).catch((error: unknown) => {
          this.options.onError?.(error);
        });
      } catch (error) {
        this.options.onError?.(error);
      }
    }
  }

  setBpm(value: number): void {
    this.bpm = clampBpm(value);
    if (
      this.running &&
      this.context &&
      this.lastScheduledNoteTime !== null
    ) {
      this.nextNoteTime = Math.max(
        this.lastScheduledNoteTime + getSecondsPerBeat(this.bpm),
        this.context.currentTime,
      );
    }
  }

  setTimeSignature(value: TimeSignature): void {
    if (this.timeSignature === value) {
      return;
    }
    this.timeSignature = value;
    this.nextBeatIndex = 0;
    this.visualQueue = [];
  }

  setAccentEnabled(enabled: boolean): void {
    this.accentEnabled = enabled;
  }

  setVolume(value: number): void {
    this.volume = clampVolume(value);
  }

  private tick(): void {
    const context = this.context;
    if (!context || !this.running) {
      return;
    }

    const now = context.currentTime;
    const secondsPerBeat = getSecondsPerBeat(this.bpm);
    while (this.nextNoteTime < now + SCHEDULE_AHEAD_SECONDS) {
      const beatCount = getBeatCount(this.timeSignature);
      const accent = this.accentEnabled && this.nextBeatIndex === 0;
      this.scheduleClick(this.nextNoteTime, accent);
      this.visualQueue.push({
        beatIndex: this.nextBeatIndex,
        time: this.nextNoteTime,
      });
      this.lastScheduledNoteTime = this.nextNoteTime;
      this.nextBeatIndex = (this.nextBeatIndex + 1) % beatCount;
      this.nextNoteTime += secondsPerBeat;
    }

    while (this.visualQueue.length > 0) {
      const nextVisual = this.visualQueue[0];
      if (!nextVisual || nextVisual.time > now) {
        break;
      }
      this.visualQueue.shift();
      this.options.onBeat?.(nextVisual.beatIndex);
    }
  }

  private scheduleClick(time: number, accent: boolean): void {
    const context = this.context;
    if (!context) {
      return;
    }

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const frequency = accent ? ACCENT_FREQUENCY : BEAT_FREQUENCY;
    const peak = Math.max(
      SILENCE_FLOOR,
      this.volume * (accent ? ACCENT_GAIN : BEAT_GAIN),
    );

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, time);
    gain.gain.setValueAtTime(SILENCE_FLOOR, time);
    gain.gain.linearRampToValueAtTime(peak, time + ATTACK_SECONDS);
    gain.gain.exponentialRampToValueAtTime(
      SILENCE_FLOOR,
      time + CLICK_DURATION_SECONDS,
    );
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(time);
    oscillator.stop(time + CLICK_DURATION_SECONDS + 0.01);

    const scheduled: ScheduledClick = { oscillator, gain };
    this.activeClicks.add(scheduled);
    oscillator.onended = () => {
      this.activeClicks.delete(scheduled);
      this.disconnectClick(scheduled);
    };
  }

  private disconnectClick(click: ScheduledClick): void {
    try {
      click.oscillator.disconnect();
    } catch {
      /* Node was already disconnected. */
    }
    try {
      click.gain.disconnect();
    } catch {
      /* Node was already disconnected. */
    }
  }

  private cancelScheduledClicks(): void {
    for (const click of this.activeClicks) {
      click.oscillator.onended = null;
      try {
        click.oscillator.stop();
      } catch {
        /* Oscillator already stopped. */
      }
      this.disconnectClick(click);
    }
    this.activeClicks.clear();
  }
}
