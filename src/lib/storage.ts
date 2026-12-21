import { LESSONS, type LessonId } from '../content';

export const PROGRESS_STORAGE_KEY = 'guitar-circle:progress:v1';
export const PROGRESS_SCHEMA_VERSION = 1;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface ProgressState {
  readonly completedLessonIds: readonly LessonId[];
}

export interface ProgressStore {
  load(): ProgressState;
  save(state: ProgressState): void;
  setLessonCompleted(lessonId: LessonId, completed: boolean): ProgressState;
}

const LESSON_ID_SET: ReadonlySet<string> = new Set(
  LESSONS.map((lesson) => lesson.id),
);

function isLessonId(value: unknown): value is LessonId {
  return typeof value === 'string' && LESSON_ID_SET.has(value);
}

function normalizeLessonIds(values: readonly unknown[]): LessonId[] {
  const selected = new Set<LessonId>();
  for (const value of values) {
    if (isLessonId(value)) {
      selected.add(value);
    }
  }

  return LESSONS.filter((lesson) => selected.has(lesson.id)).map(
    (lesson) => lesson.id,
  );
}

function parseStored(raw: string | null): ProgressState | null {
  if (raw === null) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return null;
    }

    const record = parsed as Record<string, unknown>;
    if (
      record.version !== PROGRESS_SCHEMA_VERSION ||
      !Array.isArray(record.completedLessonIds)
    ) {
      return null;
    }

    return {
      completedLessonIds: normalizeLessonIds(record.completedLessonIds),
    };
  } catch {
    return null;
  }
}

function serialize(state: ProgressState): string {
  return JSON.stringify({
    version: PROGRESS_SCHEMA_VERSION,
    completedLessonIds: state.completedLessonIds,
  });
}

function detectStorage(): StorageLike | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const storage = window.localStorage;
    const probeKey = `${PROGRESS_STORAGE_KEY}:probe`;
    storage.setItem(probeKey, '1');
    storage.removeItem(probeKey);
    return storage;
  } catch {
    return null;
  }
}

export function createProgressStore(
  storageOverride?: StorageLike | null,
): ProgressStore {
  const storage =
    storageOverride === undefined ? detectStorage() : storageOverride;
  let memory: ProgressState = { completedLessonIds: [] };

  if (storage) {
    try {
      const restored = parseStored(storage.getItem(PROGRESS_STORAGE_KEY));
      if (restored) {
        memory = restored;
      }
    } catch {
      // Storage is unavailable; keep the in-memory fallback.
    }
  }

  const save = (state: ProgressState): void => {
    memory = {
      completedLessonIds: normalizeLessonIds(state.completedLessonIds),
    };

    if (!storage) {
      return;
    }

    try {
      storage.setItem(PROGRESS_STORAGE_KEY, serialize(memory));
    } catch {
      // Persisting failed; the in-memory copy remains the source of truth.
    }
  };

  return {
    load() {
      return memory;
    },
    save,
    setLessonCompleted(lessonId, completed) {
      const selected = new Set(memory.completedLessonIds);
      if (completed) {
        selected.add(lessonId);
      } else {
        selected.delete(lessonId);
      }

      const next: ProgressState = {
        completedLessonIds: normalizeLessonIds([...selected]),
      };
      save(next);
      return next;
    },
  };
}
