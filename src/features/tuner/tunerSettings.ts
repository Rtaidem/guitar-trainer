import { A4_DEFAULT, clampA4 } from '../../domain/music';

export interface TunerSettings {
  readonly a4: number;
  readonly successSound: boolean;
}

export const TUNER_SETTINGS_KEY = 'guitar-circle:tuner:v1';

export const DEFAULT_TUNER_SETTINGS: TunerSettings = {
  a4: A4_DEFAULT,
  successSound: true,
};

function getStorage(): Storage | undefined {
  try {
    return typeof window === 'undefined' ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
}

export function readTunerSettings(
  storage: Storage | undefined = getStorage(),
): TunerSettings {
  try {
    const raw = storage?.getItem(TUNER_SETTINGS_KEY);
    if (!raw) {
      return DEFAULT_TUNER_SETTINGS;
    }
    const parsed: unknown = JSON.parse(raw);
    if (parsed === null || typeof parsed !== 'object') {
      return DEFAULT_TUNER_SETTINGS;
    }
    const candidate = parsed as { a4?: unknown; successSound?: unknown };
    return {
      a4:
        typeof candidate.a4 === 'number'
          ? clampA4(candidate.a4)
          : DEFAULT_TUNER_SETTINGS.a4,
      successSound:
        typeof candidate.successSound === 'boolean'
          ? candidate.successSound
          : DEFAULT_TUNER_SETTINGS.successSound,
    };
  } catch {
    return DEFAULT_TUNER_SETTINGS;
  }
}

export function saveTunerSettings(
  settings: TunerSettings,
  storage: Storage | undefined = getStorage(),
): void {
  try {
    storage?.setItem(
      TUNER_SETTINGS_KEY,
      JSON.stringify({
        a4: clampA4(settings.a4),
        successSound: settings.successSound,
      }),
    );
  } catch {
    /* Preferences stay in memory if storage is blocked. */
  }
}
