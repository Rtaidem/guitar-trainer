import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { getDefaultTuning, getTunings } from '../../content';
import {
  A4_DEFAULT,
  A4_MAX,
  A4_MIN,
  clampA4,
  findNearestString,
  getChromaticReading,
  getStringLabel,
  getStringReading,
  type TuningPreset,
} from '../../domain/music';
import {
  TunerEngine,
  createBrowserAudioContext,
  requestBrowserMicrophone,
  type AudioLevel,
  type PitchSample,
  type TunerErrorCode,
} from './tunerEngine';
import {
  readTunerSettings,
  saveTunerSettings,
  type TunerSettings,
} from './tunerSettings';
import { createPitchTracker } from './pitchTracker';

type TunerMode = 'chromatic' | 'guitar' | 'bass';
type BassStringCount = 4 | 5;

const MODE_OPTIONS: readonly { value: TunerMode; label: string }[] = [
  { value: 'chromatic', label: 'Хроматический' },
  { value: 'guitar', label: 'Гитара' },
  { value: 'bass', label: 'Бас-гитара' },
];

const BASS_STRING_OPTIONS: readonly { value: string; label: string }[] = [
  { value: '4', label: '4 струны' },
  { value: '5', label: '5 струн' },
];

const ERROR_MESSAGES: Readonly<Record<TunerErrorCode, string>> = {
  denied:
    'Доступ к микрофону запрещён. Разрешите доступ в настройках браузера или приложения и попробуйте снова.',
  'no-device':
    'Микрофон не найден. Подключите микрофон или проверьте настройки устройства.',
  unsupported:
    'Микрофон недоступен в этом окружении. Откройте приложение по HTTPS или в поддерживаемом браузере.',
  busy: 'Микрофон занят другим приложением. Закройте его и попробуйте снова.',
  audio:
    'Не удалось запустить обработку звука: Web Audio API недоступен или заблокирован.',
  unavailable:
    'Не удалось включить микрофон. Проверьте разрешение и попробуйте снова.',
};

const IN_TUNE_CENTS = 8;
const REARM_CENTS = 15;
const REQUIRED_IN_TUNE_TICKS = 5;
const WEAK_RMS_THRESHOLD = 0.001;
const OVERLOAD_PEAK_THRESHOLD = 0.98;
const AUTO_STRING_SWITCH_CENTS = 120;
const MAX_MISSING_PITCH_FRAMES = 10;

interface TunerPitchSample extends PitchSample {
  readonly autoStringNumber: number | null;
}

export interface TunerScreenProps {
  readonly createAudioContext?: () => AudioContext;
  readonly requestMicrophone?: () => Promise<MediaStream>;
  readonly hideHeading?: boolean;
}

interface TunerReading {
  readonly mode: TunerMode;
  readonly noteName: string;
  readonly frequency: number;
  readonly cents: number;
  readonly stringNumber: number | null;
}

function pluralizeCents(value: number): string {
  const mod10 = value % 10;
  const mod100 = value % 100;
  if (mod10 === 1 && mod100 !== 11) {
    return 'цент';
  }
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return 'цента';
  }
  return 'центов';
}

function formatCents(cents: number): string {
  const rounded = Math.round(cents);
  if (rounded === 0) {
    return '0 центов';
  }
  const absolute = Math.abs(rounded);
  return `${rounded > 0 ? '+' : '−'}${absolute} ${pluralizeCents(absolute)}`;
}

function findTuning(
  mode: TunerMode,
  bassStringCount: BassStringCount,
  tuningId: string,
): TuningPreset | null {
  if (mode === 'chromatic') {
    return null;
  }
  const tunings = getTunings(mode, bassStringCount);
  return (
    tunings.find((tuning) => tuning.id === tuningId) ??
    getDefaultTuning(mode, bassStringCount)
  );
}

export function TunerScreen({
  createAudioContext = createBrowserAudioContext,
  requestMicrophone = requestBrowserMicrophone,
  hideHeading = false,
}: TunerScreenProps) {
  const [settings, setSettings] = useState<TunerSettings>(() =>
    readTunerSettings(),
  );
  const [mode, setMode] = useState<TunerMode>('guitar');
  const [bassStringCount, setBassStringCount] =
    useState<BassStringCount>(4);
  const [tuningId, setTuningId] = useState(
    () => getDefaultTuning('guitar').id,
  );
  const [selectedStringNumber, setSelectedStringNumber] = useState<
    number | null
  >(null);
  const [listening, setListening] = useState(false);
  const [starting, setStarting] = useState(false);
  const [pitch, setPitch] = useState<TunerPitchSample | null>(null);
  const [level, setLevel] = useState<AudioLevel | null>(null);
  const [error, setError] = useState<string | null>(null);
  const engineRef = useRef<TunerEngine | null>(null);
  const inTuneTrackerRef = useRef({ key: '', ticks: 0, chimed: false });
  const pitchTrackerRef = useRef(createPitchTracker());
  const autoStringLockRef = useRef<number | null>(null);
  const latestLevelRef = useRef<AudioLevel | null>(null);
  const missingPitchFramesRef = useRef(0);

  const selectedTuning = findTuning(mode, bassStringCount, tuningId);
  const tuningOptions =
    mode === 'chromatic' ? [] : getTunings(mode, bassStringCount);
  const tunerContextRef = useRef({
    mode,
    selectedTuning,
    selectedStringNumber,
    a4: settings.a4,
  });

  useEffect(() => {
    tunerContextRef.current = {
      mode,
      selectedTuning,
      selectedStringNumber,
      a4: settings.a4,
    };
  }, [mode, selectedTuning, selectedStringNumber, settings.a4]);

  useEffect(() => {
    const engine = new TunerEngine({
      createAudioContext,
      requestMicrophone,
      onPitch: (sample) => {
        if (sample) {
          missingPitchFramesRef.current = 0;
        } else {
          missingPitchFramesRef.current += 1;
          const currentLevel = latestLevelRef.current;
          if (
            currentLevel !== null &&
            currentLevel.rms >= WEAK_RMS_THRESHOLD &&
            missingPitchFramesRef.current <= MAX_MISSING_PITCH_FRAMES
          ) {
            return;
          }
        }
        const update = pitchTrackerRef.current.push(sample);
        if (update.cleared) {
          autoStringLockRef.current = null;
        }
        if (!update.pitch) {
          setPitch(null);
          return;
        }
        const stable = update.pitch;
        const context = tunerContextRef.current;
        let autoStringNumber: number | null = null;
        if (
          context.mode !== 'chromatic' &&
          context.selectedTuning &&
          context.selectedStringNumber === null
        ) {
          const nearest = findNearestString(
            stable.frequency,
            context.selectedTuning.strings,
            context.a4,
          );
          if (nearest) {
            const locked = autoStringLockRef.current;
            if (locked === null) {
              autoStringLockRef.current = nearest.string.number;
            } else if (locked !== nearest.string.number) {
              const lockedString = context.selectedTuning.strings.find(
                (string) => string.number === locked,
              );
              if (!lockedString) {
                autoStringLockRef.current = nearest.string.number;
              } else {
                const lockedCents = getStringReading(
                  stable.frequency,
                  lockedString,
                  context.a4,
                ).cents;
                if (Math.abs(lockedCents) > AUTO_STRING_SWITCH_CENTS) {
                  autoStringLockRef.current = nearest.string.number;
                }
              }
            }
            autoStringNumber = autoStringLockRef.current;
          }
        } else {
          autoStringLockRef.current = null;
        }

        setPitch({
          frequency: stable.frequency,
          clarity: stable.clarity,
          autoStringNumber,
        });
      },
      onLevel: (nextLevel) => {
        latestLevelRef.current = nextLevel;
        setLevel(nextLevel);
      },
      onError: (code) => {
        setError(ERROR_MESSAGES[code]);
        setStarting(false);
        setListening(false);
        setPitch(null);
        setLevel(null);
        pitchTrackerRef.current.reset();
        autoStringLockRef.current = null;
        latestLevelRef.current = null;
        missingPitchFramesRef.current = 0;
      },
    });
    engineRef.current = engine;
    return () => {
      engine.dispose();
      if (engineRef.current === engine) {
        engineRef.current = null;
      }
    };
  }, [createAudioContext, requestMicrophone]);

  const reading = useMemo<TunerReading | null>(() => {
    if (!pitch) {
      return null;
    }
    if (mode === 'chromatic') {
      const chromatic = getChromaticReading(pitch.frequency, settings.a4);
      return {
        mode,
        noteName: chromatic.noteName,
        frequency: chromatic.frequency,
        cents: chromatic.cents,
        stringNumber: null,
      };
    }
    if (!selectedTuning) {
      return null;
    }
    if (selectedStringNumber !== null) {
      const target = selectedTuning.strings.find(
        (string) => string.number === selectedStringNumber,
      );
      if (!target) {
        return null;
      }
      const exact = getStringReading(pitch.frequency, target, settings.a4);
      return {
        mode,
        noteName: exact.stringLabel,
        frequency: pitch.frequency,
        cents: exact.cents,
        stringNumber: target.number,
      };
    }

    const nearest = findNearestString(
      pitch.frequency,
      selectedTuning.strings,
      settings.a4,
    );
    if (!nearest) {
      return null;
    }
    let chosen = nearest;
    if (pitch.autoStringNumber !== null) {
      const lockedString = selectedTuning.strings.find(
        (string) => string.number === pitch.autoStringNumber,
      );
      if (lockedString) {
        chosen = getStringReading(
          pitch.frequency,
          lockedString,
          settings.a4,
        );
      }
    }
    return {
      mode,
      noteName: chosen.stringLabel,
      frequency: pitch.frequency,
      cents: chosen.cents,
      stringNumber: chosen.string.number,
    };
  }, [pitch, mode, settings.a4, selectedTuning, selectedStringNumber]);

  const readingKey = reading
    ? `${reading.mode}:${selectedTuning?.id ?? ''}:${selectedStringNumber ?? 'auto'}:${reading.noteName}`
    : '';

  useEffect(() => {
    if (!listening || !reading) {
      inTuneTrackerRef.current = { key: '', ticks: 0, chimed: false };
      return;
    }
    let tracker = inTuneTrackerRef.current;
    if (tracker.key !== readingKey) {
      tracker = { key: readingKey, ticks: 0, chimed: false };
      inTuneTrackerRef.current = tracker;
    }
    if (Math.abs(reading.cents) <= IN_TUNE_CENTS) {
      if (!tracker.chimed) {
        tracker.ticks += 1;
        if (tracker.ticks >= REQUIRED_IN_TUNE_TICKS) {
          tracker.chimed = true;
          if (settings.successSound) {
            engineRef.current?.playSuccessChime();
          }
        }
      }
    } else if (Math.abs(reading.cents) > REARM_CENTS) {
      tracker.ticks = 0;
      tracker.chimed = false;
    }
  }, [listening, reading, readingKey, settings.successSound]);

  const resetPitchTracking = (): void => {
    setPitch(null);
    pitchTrackerRef.current.reset();
    autoStringLockRef.current = null;
    missingPitchFramesRef.current = 0;
  };

  const handleModeChange = (nextMode: TunerMode): void => {
    setMode(nextMode);
    setSelectedStringNumber(null);
    resetPitchTracking();
    if (nextMode !== 'chromatic') {
      setTuningId(getDefaultTuning(nextMode, bassStringCount).id);
    }
  };

  const handleBassStringCountChange = (value: string): void => {
    const count: BassStringCount = value === '5' ? 5 : 4;
    setBassStringCount(count);
    setSelectedStringNumber(null);
    resetPitchTracking();
    setTuningId(getDefaultTuning('bass', count).id);
  };

  const handleTuningChange = (nextTuningId: string): void => {
    setTuningId(nextTuningId);
    setSelectedStringNumber(null);
    resetPitchTracking();
  };

  const handleToggleMicrophone = (): void => {
    const engine = engineRef.current;
    if (!engine || starting) {
      return;
    }
    if (listening) {
      engine.stop();
      setListening(false);
      setLevel(null);
      setError(null);
      latestLevelRef.current = null;
      resetPitchTracking();
      return;
    }
    setError(null);
    setStarting(true);
    setLevel(null);
    latestLevelRef.current = null;
    resetPitchTracking();
    void engine.start().then((started) => {
      setStarting(false);
      setListening(started);
    });
  };

  const applyA4 = (value: number): void => {
    const next: TunerSettings = {
      ...settings,
      a4: clampA4(value),
    };
    setSettings(next);
    saveTunerSettings(next);
  };

  const toggleSuccessSound = (): void => {
    const next: TunerSettings = {
      ...settings,
      successSound: !settings.successSound,
    };
    setSettings(next);
    saveTunerSettings(next);
  };

  const isInTune =
    reading !== null && Math.abs(reading.cents) <= IN_TUNE_CENTS;
  const statusWord = !listening
    ? 'Микрофон выключен'
    : reading === null
      ? 'Слушаю… Сыграйте ноту'
      : isInTune
        ? 'Строй'
        : reading.cents < 0
          ? 'Ниже'
          : 'Выше';
  const statusTone = !listening || reading === null
    ? 'idle'
    : isInTune
      ? 'in-tune'
      : reading.cents < 0
        ? 'flat'
        : 'sharp';
  const meterPosition = reading
    ? 50 + Math.max(-50, Math.min(50, reading.cents))
    : 50;
  const detectedStringNumber =
    mode !== 'chromatic' &&
    selectedStringNumber === null &&
    reading?.mode !== 'chromatic'
      ? (reading?.stringNumber ?? null)
      : null;
  const readingLabel = reading
    ? reading.mode === 'chromatic'
      ? 'Хроматический режим'
      : `Струна ${reading.stringNumber} · ${reading.noteName}`
    : mode === 'chromatic'
      ? 'Хроматический режим'
      : 'Струна не определена';
  const levelPercent =
    listening && level
      ? Math.max(
          0,
          Math.min(
            100,
            Math.round(
              ((20 * Math.log10(Math.max(level.rms, 1e-6)) + 60) / 54) * 100,
            ),
          ),
        )
      : 0;
  const weakSignal =
    listening && level !== null && level.rms < WEAK_RMS_THRESHOLD;
  const overloadedSignal =
    listening &&
    level !== null &&
    level.peak >= OVERLOAD_PEAK_THRESHOLD;

  return (
    <div className="screen tuner-screen">
      <div className="screen-header">
        <p className="eyebrow">Настройка по микрофону</p>
        {hideHeading ? null : <h1>Тюнер</h1>}
        <p className="lead">
          Хроматический тюнер, гитара и бас-гитара (4 или 5 струн) с
          популярными строями. Играйте по одной струне — тюнер покажет ноту,
          отклонение в центах и подскажет, когда строй достигнут.
        </p>
      </div>

      <Card className="tuner-controls">
        <div className="tuner-control">
          <h2 className="tuner-control__title">Режим</h2>
          <SegmentedControl
            label="Режим тюнера"
            value={mode}
            options={MODE_OPTIONS}
            onChange={handleModeChange}
          />
        </div>

        {mode === 'bass' ? (
          <div className="tuner-control">
            <h2 className="tuner-control__title">Бас-гитара</h2>
            <SegmentedControl
              label="Количество струн"
              value={String(bassStringCount)}
              options={BASS_STRING_OPTIONS}
              onChange={handleBassStringCountChange}
            />
          </div>
        ) : null}

        {mode !== 'chromatic' && selectedTuning ? (
          <>
            <div className="tuner-control">
              <label className="tuner-control__title" htmlFor="tuner-tuning">
                Строй
              </label>
              <select
                id="tuner-tuning"
                className="tuner-select"
                value={selectedTuning.id}
                onChange={(event) => handleTuningChange(event.target.value)}
              >
                {tuningOptions.map((tuning) => (
                  <option key={tuning.id} value={tuning.id}>
                    {tuning.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="tuner-control">
              <h2 className="tuner-control__title">Струна</h2>
              <div
                className="tuner-strings"
                role="group"
                aria-label="Струна"
              >
                <button
                  type="button"
                  className={
                    selectedStringNumber === null
                      ? 'tuner-string tuner-string--active'
                      : 'tuner-string'
                  }
                  aria-pressed={selectedStringNumber === null}
                  onClick={() => setSelectedStringNumber(null)}
                >
                  Авто
                </button>
                {selectedTuning.strings.map((string) => {
                  const label = getStringLabel(string);
                  const selected = selectedStringNumber === string.number;
                  const detected = detectedStringNumber === string.number;
                  return (
                    <button
                      key={string.number}
                      type="button"
                      className={[
                        'tuner-string',
                        selected ? 'tuner-string--active' : '',
                        detected ? 'tuner-string--detected' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      aria-label={`Струна ${string.number}: ${label}`}
                      aria-pressed={selected}
                      data-detected={detected ? 'true' : undefined}
                      onClick={() => setSelectedStringNumber(string.number)}
                    >
                      <span className="tuner-string__note">{label}</span>
                      <span className="tuner-string__number">
                        {`${string.number}-я`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        ) : null}
      </Card>

      <Card className="tuner-display">
        <div className="tuner-display__status-row">
          <p
            className={`tuner-status tuner-status--${statusTone}`}
            role="status"
          >
            {statusWord}
          </p>
          <p className="tuner-reading-label">{readingLabel}</p>
        </div>

        <div className="tuner-readout">
          <p
            className={
              isInTune
                ? 'tuner-note tuner-note--in-tune'
                : reading
                  ? 'tuner-note'
                  : 'tuner-note tuner-note--empty'
            }
            aria-label="Определённая нота"
          >
            {reading ? (
              reading.noteName
            ) : (
              <>
                <span className="sr-only">—</span>
                <svg
                  className="tuner-empty-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M9 4v7a3 3 0 0 0 6 0V4" />
                  <path d="M9 9h6" />
                  <path d="M12 14v5" />
                  <circle cx="12" cy="20" r="1.2" fill="currentColor" stroke="none" />
                </svg>
              </>
            )}
          </p>
          <div className="tuner-values">
            <p className="tuner-frequency">
              {reading ? `${reading.frequency.toFixed(1)} Гц` : '—'}
            </p>
            <p
              className="tuner-cents"
              aria-label="Отклонение в центах"
            >
              {reading ? formatCents(reading.cents) : '—'}
            </p>
          </div>
        </div>

        <div className="tuner-meter" aria-hidden="true">
          <div className="tuner-meter__track">
            <span className="tuner-meter__zone" />
            <span
              className={`tuner-meter__needle tuner-meter__needle--${statusTone}`}
              style={{ left: `${meterPosition}%` }}
            />
          </div>
          <div className="tuner-meter__scale">
            <span>−50</span>
            <span>0</span>
            <span>+50</span>
          </div>
        </div>

        <div className="tuner-level">
          <div className="tuner-level__header">
            <span>Уровень сигнала</span>
            <span>{listening && level ? `${levelPercent}%` : '—'}</span>
          </div>
          <div
            className={
              overloadedSignal
                ? 'tuner-level__bar tuner-level__bar--overloaded'
                : weakSignal
                  ? 'tuner-level__bar tuner-level__bar--weak'
                  : 'tuner-level__bar'
            }
            role="progressbar"
            aria-label="Уровень сигнала микрофона"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={levelPercent}
          >
            <span
              className="tuner-level__fill"
              style={{ width: `${levelPercent}%` }}
            />
          </div>
          {overloadedSignal ? (
            <p className="tuner-signal-hint tuner-signal-hint--overload">
              Сигнал перегружен — отодвиньте микрофон или играйте тише
            </p>
          ) : weakSignal ? (
            <p className="tuner-signal-hint">
              Сигнал слабый — поднесите микрофон ближе
            </p>
          ) : null}
        </div>

        {error ? (
          <p className="tuner-error" role="alert">
            {error}
          </p>
        ) : null}

        <Button
          variant="primary"
          className="tuner-mic-button"
          disabled={starting}
          onClick={handleToggleMicrophone}
        >
          {starting
            ? 'Запуск…'
            : listening
              ? 'Остановить микрофон'
              : 'Включить микрофон'}
        </Button>
        <p className="hint">
          Микрофон используется только для определения высоты ноты. Звук
          обрабатывается на этом устройстве и не записывается.
        </p>
      </Card>

      <Card className="tuner-settings">
        <div className="tuner-setting">
          <h2 className="tuner-setting__title">Калибровка A4</h2>
          <div className="tuner-a4-controls">
            <Button
              aria-label="Уменьшить A4 на 1 Гц"
              disabled={settings.a4 <= A4_MIN}
              onClick={() => applyA4(settings.a4 - 1)}
            >
              −
            </Button>
            <span className="tuner-a4-value">{`${settings.a4} Гц`}</span>
            <Button
              aria-label="Увеличить A4 на 1 Гц"
              disabled={settings.a4 >= A4_MAX}
              onClick={() => applyA4(settings.a4 + 1)}
            >
              +
            </Button>
          </div>
          <input
            id="tuner-a4"
            className="tuner-range"
            type="range"
            min={A4_MIN}
            max={A4_MAX}
            step={1}
            value={settings.a4}
            aria-label="Калибровка A4, Гц"
            onChange={(event) => applyA4(Number(event.target.value))}
          />
          <div className="tuner-setting__footer">
            <p className="hint">
              Эталон A4 = 440 Гц; диапазон калибровки 430–450 Гц.
            </p>
            <Button
              variant="ghost"
              disabled={settings.a4 === A4_DEFAULT}
              onClick={() => applyA4(A4_DEFAULT)}
            >
              Сбросить на 440 Гц
            </Button>
          </div>
        </div>

        <div className="tuner-setting">
          <h2 className="tuner-setting__title">Звук при настройке</h2>
          <button
            type="button"
            className="tuner-toggle"
            aria-pressed={settings.successSound}
            onClick={toggleSuccessSound}
          >
            <span>Звук при настройке</span>
            <span className="tuner-toggle__state">
              {settings.successSound ? 'Вкл' : 'Выкл'}
            </span>
          </button>
          <p className="hint">
            Короткий мягкий сигнал, когда струна стабильно попадает в строй.
            Сигнал звучит один раз и не является эталонным тоном.
          </p>
        </div>
      </Card>
    </div>
  );
}
