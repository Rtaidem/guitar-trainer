import { useEffect, useRef, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import {
  BPM_MAX,
  BPM_MIN,
  DEFAULT_BPM,
  TAP_HISTORY_LIMIT,
  TAP_TIMEOUT_MS,
  TIME_SIGNATURES,
  buildBeatPattern,
  clampBpm,
  computeTapTempo,
  getTimeSignature,
  type TimeSignature,
} from './metronomeLogic';
import {
  MetronomeEngine,
  createBrowserAudioContext,
} from './metronomeEngine';

export interface MetronomeScreenProps {
  readonly createAudioContext?: () => AudioContext;
  readonly hideHeading?: boolean;
}

const SIGNATURE_OPTIONS = TIME_SIGNATURES.map(({ value, label }) => ({
  value,
  label,
}));

export function MetronomeScreen({
  createAudioContext = createBrowserAudioContext,
  hideHeading = false,
}: MetronomeScreenProps) {
  const [bpm, setBpm] = useState(DEFAULT_BPM);
  const [timeSignature, setTimeSignature] = useState<TimeSignature>('4/4');
  const [accentEnabled, setAccentEnabled] = useState(true);
  const [volume, setVolume] = useState(70);
  const [running, setRunning] = useState(false);
  const [activeBeat, setActiveBeat] = useState<number | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);
  const engineRef = useRef<MetronomeEngine | null>(null);
  const tapTimesRef = useRef<number[]>([]);

  useEffect(() => {
    const engine = new MetronomeEngine({
      createContext: createAudioContext,
      onBeat: (beat) => setActiveBeat(beat),
      onError: () => {
        setAudioError(
          'Не удалось запустить метроном: Web Audio API недоступен или заблокирован в этом браузере.',
        );
        setRunning(false);
        setActiveBeat(null);
      },
    });
    engineRef.current = engine;
    return () => {
      engine.dispose();
      if (engineRef.current === engine) {
        engineRef.current = null;
      }
    };
  }, [createAudioContext]);

  useEffect(() => {
    engineRef.current?.setBpm(bpm);
  }, [bpm]);

  useEffect(() => {
    engineRef.current?.setTimeSignature(timeSignature);
  }, [timeSignature]);

  useEffect(() => {
    engineRef.current?.setAccentEnabled(accentEnabled);
  }, [accentEnabled]);

  useEffect(() => {
    engineRef.current?.setVolume(volume / 100);
  }, [volume]);

  const applyManualBpm = (value: number): void => {
    tapTimesRef.current = [];
    setBpm(clampBpm(value));
  };

  const handleTap = (): void => {
    const now = performance.now();
    const last = tapTimesRef.current[tapTimesRef.current.length - 1];
    if (last !== undefined && now - last > TAP_TIMEOUT_MS) {
      tapTimesRef.current = [];
    }
    tapTimesRef.current.push(now);
    if (tapTimesRef.current.length > TAP_HISTORY_LIMIT) {
      tapTimesRef.current.shift();
    }
    const nextBpm = computeTapTempo(tapTimesRef.current);
    if (nextBpm !== null) {
      setBpm(nextBpm);
    }
  };

  const handleToggle = (): void => {
    const engine = engineRef.current;
    if (!engine) {
      return;
    }
    if (running) {
      engine.stop();
      setRunning(false);
      setActiveBeat(null);
      return;
    }
    setAudioError(null);
    const started = engine.start();
    setRunning(started);
    setActiveBeat(null);
  };

  const handleSignatureChange = (value: TimeSignature): void => {
    setTimeSignature(value);
    setActiveBeat(null);
  };

  const pattern = buildBeatPattern(timeSignature, accentEnabled);
  const signature = getTimeSignature(timeSignature);
  const beatReadout =
    running && activeBeat !== null
      ? `Доля ${activeBeat + 1} из ${pattern.length}`
      : `Размер ${timeSignature}: ${pattern.length} долей`;

  return (
    <div className="screen metronome-screen">
      <div className="screen-header">
        <p className="eyebrow">Точный ритм</p>
        {hideHeading ? null : <h1>Метроном</h1>}
        <p className="lead">
          Метроном на Web Audio API: темп 40–240 BPM, четыре размера, акцент на
          первую долю и регулятор громкости. Планировщик с опережением держит
          ровный пульс без дрейфа.
        </p>
      </div>

      <Card className="metronome-card">
        <div className="metronome-top">
          <div className="metronome-bpm-block">
            <p className="eyebrow">Темп</p>
            <output
              htmlFor="metronome-bpm"
              className="metronome-bpm__value"
            >{`${bpm} BPM`}</output>
            <div className="metronome-bpm__controls">
              <Button
                variant="secondary"
                aria-label="Уменьшить темп на 1 BPM"
                disabled={bpm <= BPM_MIN}
                onClick={() => applyManualBpm(bpm - 1)}
              >
                −
              </Button>
              <input
                id="metronome-bpm"
                className="metronome-range"
                type="range"
                min={BPM_MIN}
                max={BPM_MAX}
                step={1}
                value={bpm}
                aria-label="Темп, BPM"
                onChange={(event) =>
                  applyManualBpm(Number(event.target.value))
                }
              />
              <Button
                variant="secondary"
                aria-label="Увеличить темп на 1 BPM"
                disabled={bpm >= BPM_MAX}
                onClick={() => applyManualBpm(bpm + 1)}
              >
                +
              </Button>
            </div>
            <p className="hint">Диапазон от 40 до 240 BPM.</p>
          </div>

          <div className="metronome-transport">
            <Button
              variant="primary"
              className="metronome-toggle"
              aria-pressed={running}
              onClick={handleToggle}
            >
              {running ? 'Стоп' : 'Старт'}
            </Button>
            <Button
              variant="secondary"
              className="metronome-tap"
              aria-describedby="metronome-tap-hint"
              onClick={handleTap}
            >
              Tap tempo
            </Button>
            <p id="metronome-tap-hint" className="hint">
              Нажимайте Tap tempo в ритм несколько раз — темп подстроится.
            </p>
          </div>
        </div>

        <div className="metronome-beats-block">
          <ol className="metronome-beats" aria-label="Доли такта">
            {pattern.map((marker) => {
              const active = running && activeBeat === marker.index;
              const className = [
                'metronome-beat',
                marker.accent ? 'metronome-beat--accent' : '',
                active ? 'metronome-beat--active' : '',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <li
                  key={marker.index}
                  className={className}
                  data-beat-index={marker.index}
                  data-accent={marker.accent ? 'true' : 'false'}
                  data-active={active ? 'true' : 'false'}
                  aria-current={active ? 'true' : undefined}
                  aria-label={`Доля ${marker.number}${marker.accent ? ', акцент' : ''}`}
                >
                  <span className="metronome-beat__number">{marker.number}</span>
                </li>
              );
            })}
          </ol>
          <p className="metronome-beat-readout">{beatReadout}</p>
          <p
            className="metronome-status"
            role="status"
            aria-label="Состояние метронома"
          >
            {running ? 'Метроном играет' : 'Метроном остановлен'}
          </p>
        </div>

        {audioError ? (
          <p className="metronome-error" role="alert">
            {audioError}
          </p>
        ) : null}

        <div className="metronome-settings">
          <div className="metronome-setting">
            <h2 className="metronome-setting__title">Размер</h2>
            <SegmentedControl
              label="Размер"
              value={timeSignature}
              options={SIGNATURE_OPTIONS}
              onChange={handleSignatureChange}
            />
            <p className="hint">{signature.hint}</p>
          </div>

          <div className="metronome-setting">
            <h2 className="metronome-setting__title">Акцент</h2>
            <Button
              variant={accentEnabled ? 'secondary' : 'ghost'}
              className="metronome-accent-toggle"
              aria-label="Акцент на первую долю"
              aria-pressed={accentEnabled}
              onClick={() => setAccentEnabled((current) => !current)}
            >
              <span>Акцент на первую долю</span>
              <span className="metronome-toggle-state">
                {accentEnabled ? 'Вкл' : 'Выкл'}
              </span>
            </Button>
            <p className="hint">
              Первая доля звучит выше и громче остальных.
            </p>
          </div>

          <div className="metronome-setting">
            <div className="metronome-volume__header">
              <label htmlFor="metronome-volume" className="metronome-setting__title">
                Громкость
              </label>
              <output
                htmlFor="metronome-volume"
                className="metronome-volume__value"
              >{`${volume}%`}</output>
            </div>
            <input
              id="metronome-volume"
              className="metronome-range"
              type="range"
              min={0}
              max={100}
              step={1}
              value={volume}
              aria-label="Громкость"
              onChange={(event) => setVolume(Number(event.target.value))}
            />
            <p className="hint">
              Звук синтезируется осциллятором без сэмплов и внешних файлов.
            </p>
          </div>
        </div>

        <p className="hint metronome-note">
          Для размера 6/8 звучат шесть кликов восьмыми, акцент — на первую долю;
          BPM задаёт частоту восьмой. При остановке и уходе с экрана таймеры и
          звуковые узлы освобождаются.
        </p>
      </Card>
    </div>
  );
}
