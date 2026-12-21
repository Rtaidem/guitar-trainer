import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  PROGRESS_SCHEMA_VERSION,
  PROGRESS_STORAGE_KEY,
  createProgressStore,
  type StorageLike,
} from './storage';

function createFakeStorage(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}

function createThrowingStorage(): StorageLike {
  return {
    getItem: () => {
      throw new Error('storage is blocked');
    },
    setItem: () => {
      throw new Error('storage is blocked');
    },
    removeItem: () => {
      throw new Error('storage is blocked');
    },
  };
}

describe('progress storage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('uses a versioned storage key', () => {
    expect(PROGRESS_STORAGE_KEY).toBe('guitar-circle:progress:v1');
    expect(PROGRESS_SCHEMA_VERSION).toBe(1);
  });

  it('persists completed lessons under the versioned key and restores them', () => {
    const storage = createFakeStorage();
    const store = createProgressStore(storage);

    store.save({
      completedLessonIds: [
        'practice-session',
        'why-circle',
        'why-circle',
      ],
    });

    const raw = storage.data.get(PROGRESS_STORAGE_KEY);
    expect(raw).toBeDefined();
    expect(JSON.parse(raw ?? '')).toEqual({
      version: PROGRESS_SCHEMA_VERSION,
      completedLessonIds: ['why-circle', 'practice-session'],
    });

    const restored = createProgressStore(storage);
    expect(restored.load()).toEqual({
      completedLessonIds: ['why-circle', 'practice-session'],
    });
  });

  it('adds and removes completed lessons while keeping canonical order', () => {
    const storage = createFakeStorage();
    const store = createProgressStore(storage);

    store.setLessonCompleted('ii-v-i', true);
    store.setLessonCompleted('why-circle', true);
    store.setLessonCompleted('circle-order', true);
    store.setLessonCompleted('ii-v-i', false);

    expect(store.load()).toEqual({
      completedLessonIds: ['why-circle', 'circle-order'],
    });
    expect(createProgressStore(storage).load()).toEqual({
      completedLessonIds: ['why-circle', 'circle-order'],
    });
  });

  it('falls back to memory when no storage is available', () => {
    const store = createProgressStore(null);

    expect(store.load()).toEqual({ completedLessonIds: [] });
    store.setLessonCompleted('find-iv-v-vi', true);

    expect(store.load()).toEqual({
      completedLessonIds: ['find-iv-v-vi'],
    });
  });

  it('keeps progress in memory when storage methods throw', () => {
    const store = createProgressStore(createThrowingStorage());

    expect(store.load()).toEqual({ completedLessonIds: [] });
    expect(() => store.setLessonCompleted('neighbor-keys', true)).not.toThrow();
    expect(store.load()).toEqual({
      completedLessonIds: ['neighbor-keys'],
    });
  });

  it('ignores corrupt, outdated and malformed payloads', () => {
    const storage = createFakeStorage();

    storage.setItem(PROGRESS_STORAGE_KEY, '{not-json');
    expect(createProgressStore(storage).load()).toEqual({
      completedLessonIds: [],
    });

    storage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({ version: 99, completedLessonIds: ['why-circle'] }),
    );
    expect(createProgressStore(storage).load()).toEqual({
      completedLessonIds: [],
    });

    storage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({ version: 1, completedLessonIds: 'why-circle' }),
    );
    expect(createProgressStore(storage).load()).toEqual({
      completedLessonIds: [],
    });

    storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(null));
    expect(createProgressStore(storage).load()).toEqual({
      completedLessonIds: [],
    });
  });

  it('filters unknown lesson ids and non-string entries', () => {
    const storage = createFakeStorage();
    storage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({
        version: PROGRESS_SCHEMA_VERSION,
        completedLessonIds: ['why-circle', 'unknown', 42, null, 'ii-v-i'],
      }),
    );

    expect(createProgressStore(storage).load()).toEqual({
      completedLessonIds: ['why-circle', 'ii-v-i'],
    });
  });

  it('uses window.localStorage by default and restores across store instances', () => {
    const first = createProgressStore();
    first.setLessonCompleted('build-progressions', true);

    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toContain(
      'build-progressions',
    );

    const second = createProgressStore();
    expect(second.load()).toEqual({
      completedLessonIds: ['build-progressions'],
    });
  });

  it('falls back to memory when the default localStorage is blocked', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    const store = createProgressStore();
    store.setLessonCompleted('circle-to-modes', true);

    expect(store.load()).toEqual({
      completedLessonIds: ['circle-to-modes'],
    });
  });
});
