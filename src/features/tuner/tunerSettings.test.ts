import { describe, expect, it } from 'vitest';
import {
  DEFAULT_TUNER_SETTINGS,
  TUNER_SETTINGS_KEY,
  readTunerSettings,
  saveTunerSettings,
} from './tunerSettings';

function createMemoryStorage(
  initial: Readonly<Record<string, string>> = {},
): Storage {
  const data = new Map(Object.entries(initial));
  return {
    get length() {
      return data.size;
    },
    clear: () => {
      data.clear();
    },
    getItem: (key) => data.get(key) ?? null,
    key: (index) => Array.from(data.keys())[index] ?? null,
    removeItem: (key) => {
      data.delete(key);
    },
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

describe('tuner settings', () => {
  it('uses sensible defaults', () => {
    expect(DEFAULT_TUNER_SETTINGS).toEqual({ a4: 440, successSound: true });
    expect(readTunerSettings(createMemoryStorage())).toEqual(
      DEFAULT_TUNER_SETTINGS,
    );
  });

  it('persists and reads calibration and success sound preference', () => {
    const storage = createMemoryStorage();
    saveTunerSettings({ a4: 442, successSound: false }, storage);
    expect(storage.getItem(TUNER_SETTINGS_KEY)).toContain('"a4":442');
    expect(readTunerSettings(storage)).toEqual({ a4: 442, successSound: false });
  });

  it('sanitizes corrupted or partial stored values', () => {
    expect(
      readTunerSettings(
        createMemoryStorage({ [TUNER_SETTINGS_KEY]: 'not json' }),
      ),
    ).toEqual(DEFAULT_TUNER_SETTINGS);
    expect(
      readTunerSettings(
        createMemoryStorage({
          [TUNER_SETTINGS_KEY]: JSON.stringify({ a4: 999, successSound: 'yes' }),
        }),
      ),
    ).toEqual({ a4: 450, successSound: true });
    expect(
      readTunerSettings(
        createMemoryStorage({
          [TUNER_SETTINGS_KEY]: JSON.stringify({ a4: 438 }),
        }),
      ),
    ).toEqual({ a4: 438, successSound: true });
  });

  it('survives blocked storage', () => {
    const blocked = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    } as unknown as Storage;

    expect(readTunerSettings(blocked)).toEqual(DEFAULT_TUNER_SETTINGS);
    expect(() =>
      saveTunerSettings({ a4: 435, successSound: false }, blocked),
    ).not.toThrow();
  });
});
