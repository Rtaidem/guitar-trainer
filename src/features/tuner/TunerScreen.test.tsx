import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TUNER_SETTINGS_KEY } from './tunerSettings';
import { TUNER_ANALYSIS_INTERVAL_MS } from './tunerEngine';
import { TunerScreen } from './TunerScreen';

class FakeAudioParam {
  value = 0;
  setValueAtTime = vi.fn();
  exponentialRampToValueAtTime = vi.fn();
}

class FakeOscillator {
  type: OscillatorType = 'sine';
  frequency = new FakeAudioParam();
  connect = vi.fn();
  disconnect = vi.fn();
  start = vi.fn();
  stop = vi.fn();
  onended: (() => void) | null = null;
}

class FakeGainNode {
  gain = new FakeAudioParam();
  connect = vi.fn();
  disconnect = vi.fn();
}

class FakeAnalyser {
  fftSize = 2048;
  smoothingTimeConstant = 0;
  frequency = 110;
  amplitude = 0.5;
  components: readonly { frequency: number; amplitude: number }[] | null = null;
  connect = vi.fn();
  disconnect = vi.fn();
  getFloatTimeDomainData = vi.fn((buffer: Float32Array) => {
    const sampleRate = this.owner.sampleRate;
    for (let index = 0; index < buffer.length; index += 1) {
      if (this.components) {
        let value = 0;
        for (const component of this.components) {
          value +=
            component.amplitude *
            Math.sin(
              (2 * Math.PI * component.frequency * index) / sampleRate,
            );
        }
        buffer[index] = value;
      } else {
        buffer[index] =
          this.amplitude *
          Math.sin((2 * Math.PI * this.frequency * index) / sampleRate);
      }
    }
  });
  private readonly owner: FakeAudioContext;
  constructor(owner: FakeAudioContext) {
    this.owner = owner;
  }
}

class FakeSourceNode {
  connect = vi.fn();
  disconnect = vi.fn();
}

class FakeAudioContext {
  sampleRate = 48000;
  currentTime = 0;
  state: AudioContextState = 'running';
  destination = {};
  analyser: FakeAnalyser;
  oscillators: FakeOscillator[] = [];
  gains: FakeGainNode[] = [];
  sources: FakeSourceNode[] = [];

  constructor() {
    this.analyser = new FakeAnalyser(this);
  }

  createMediaStreamSource = vi.fn(() => {
    const source = new FakeSourceNode();
    this.sources.push(source);
    return source;
  });
  createAnalyser = vi.fn(() => this.analyser);
  createOscillator = vi.fn(() => {
    const oscillator = new FakeOscillator();
    this.oscillators.push(oscillator);
    return oscillator;
  });
  createGain = vi.fn(() => {
    const gain = new FakeGainNode();
    this.gains.push(gain);
    return gain;
  });
  resume = vi.fn(async () => {
    this.state = 'running';
  });
  close = vi.fn(async () => {
    this.state = 'closed';
  });
}

function setup(options: { frequency?: number } = {}) {
  const fake = new FakeAudioContext();
  if (options.frequency !== undefined) {
    fake.analyser.frequency = options.frequency;
  }
  const stop = vi.fn();
  const track = { stop } as unknown as MediaStreamTrack;
  const stream = {
    getTracks: () => [track],
  } as unknown as MediaStream;
  const requestMicrophone = vi.fn(async () => stream);
  const view = render(
    <TunerScreen
      createAudioContext={() => fake as unknown as AudioContext}
      requestMicrophone={requestMicrophone}
    />,
  );
  return { ...view, fake, stop, requestMicrophone };
}

function getModeGroup(): HTMLElement {
  return screen.getByRole('group', { name: 'Режим тюнера' });
}

function clickMode(name: string): void {
  fireEvent.click(within(getModeGroup()).getByRole('button', { name }));
}

function getStringGroup(): HTMLElement {
  return screen.getByRole('group', { name: 'Струна' });
}

function getTuningSelect(): HTMLSelectElement {
  return screen.getByRole('combobox', { name: 'Строй' }) as HTMLSelectElement;
}

function getStatus(): HTMLElement {
  return screen.getByRole('status');
}

async function startMicrophone(): Promise<void> {
  await act(async () => {
    fireEvent.click(
      screen.getByRole('button', { name: 'Включить микрофон' }),
    );
  });
}

function advanceFrames(count = 1): void {
  for (let index = 0; index < count; index += 1) {
    act(() => {
      vi.advanceTimersByTime(TUNER_ANALYSIS_INTERVAL_MS);
    });
  }
}

describe('TunerScreen', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('renders guitar mode with standard tuning, strings and settings', () => {
    setup();

    expect(
      screen.getByRole('heading', { level: 1, name: 'Тюнер' }),
    ).toBeInTheDocument();
    const modes = within(getModeGroup()).getAllByRole('button');
    expect(modes.map((button) => button.textContent)).toEqual([
      'Хроматический',
      'Гитара',
      'Бас-гитара',
    ]);
    expect(
      within(getModeGroup()).getByRole('button', { name: 'Гитара' }),
    ).toHaveAttribute('aria-pressed', 'true');

    const tuning = getTuningSelect();
    expect(tuning).toHaveValue('guitar-standard');
    expect(Array.from(tuning.options)).toHaveLength(10);
    expect(tuning.options[0]?.textContent).toBe(
      'Стандартный E (E A D G B E)',
    );

    const strings = within(getStringGroup()).getAllByRole('button');
    expect(strings.map((button) => button.getAttribute('aria-label') ?? button.textContent)).toEqual([
      'Авто',
      'Струна 6: E2',
      'Струна 5: A2',
      'Струна 4: D3',
      'Струна 3: G3',
      'Струна 2: B3',
      'Струна 1: E4',
    ]);
    expect(
      within(getStringGroup()).getByRole('button', { name: 'Авто' }),
    ).toHaveAttribute('aria-pressed', 'true');

    expect(
      screen.getByRole('slider', { name: 'Калибровка A4, Гц' }),
    ).toHaveValue('440');
    expect(screen.getByText('440 Гц')).toBeInTheDocument();
    const soundToggle = screen.getByRole('button', {
      name: /Звук при настройке/,
    });
    expect(soundToggle).toHaveAttribute('aria-pressed', 'true');
    expect(soundToggle).toHaveTextContent('Вкл');
    expect(
      screen.getByRole('button', { name: 'Включить микрофон' }),
    ).toBeInTheDocument();
    expect(getStatus()).toHaveTextContent('Микрофон выключен');
    expect(screen.getByText(/не записывается/i)).toBeInTheDocument();
  });

  it('switches between chromatic, guitar and bass modes', () => {
    setup();

    clickMode('Хроматический');
    expect(
      within(getModeGroup()).getByRole('button', { name: 'Хроматический' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.queryByRole('combobox', { name: 'Строй' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('group', { name: 'Струна' }),
    ).not.toBeInTheDocument();

    clickMode('Гитара');
    expect(getTuningSelect()).toHaveValue('guitar-standard');
    expect(getStringGroup()).toBeInTheDocument();
  });

  it('changes guitar tunings and resets the manual string selection', () => {
    setup();

    fireEvent.change(getTuningSelect(), {
      target: { value: 'guitar-drop-d' },
    });
    expect(
      getStringGroup().querySelector('[aria-label="Струна 6: D2"]'),
    ).not.toBeNull();
    fireEvent.click(
      within(getStringGroup()).getByRole('button', {
        name: 'Струна 5: A2',
      }),
    );
    expect(
      within(getStringGroup()).getByRole('button', {
        name: 'Струна 5: A2',
      }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      within(getStringGroup()).getByRole('button', { name: 'Авто' }),
    ).toHaveAttribute('aria-pressed', 'false');

    fireEvent.change(getTuningSelect(), {
      target: { value: 'guitar-open-g' },
    });
    expect(
      within(getStringGroup()).getByRole('button', { name: 'Авто' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      getStringGroup().querySelector('[aria-label="Струна 6: D2"]'),
    ).not.toBeNull();
  });

  it('switches bass between four and five strings with matching tunings', () => {
    setup();
    clickMode('Бас-гитара');

    const counts = screen.getByRole('group', { name: 'Количество струн' });
    expect(within(counts).getByRole('button', { name: '4 струны' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    let tuning = getTuningSelect();
    expect(tuning).toHaveValue('bass4-standard');
    expect(Array.from(tuning.options).map((option) => option.value)).toEqual([
      'bass4-standard',
      'bass4-drop-d',
      'bass4-eb-standard',
      'bass4-d-standard',
    ]);
    expect(
      within(getStringGroup()).getAllByRole('button').map((button) => button.getAttribute('aria-label') ?? button.textContent),
    ).toEqual([
      'Авто',
      'Струна 4: E1',
      'Струна 3: A1',
      'Струна 2: D2',
      'Струна 1: G2',
    ]);

    fireEvent.click(within(counts).getByRole('button', { name: '5 струн' }));
    tuning = getTuningSelect();
    expect(tuning).toHaveValue('bass5-standard');
    expect(Array.from(tuning.options).map((option) => option.value)).toEqual([
      'bass5-standard',
      'bass5-drop-a',
      'bass5-eb-standard',
    ]);
    expect(
      within(getStringGroup()).getAllByRole('button').map((button) => button.getAttribute('aria-label') ?? button.textContent),
    ).toEqual([
      'Авто',
      'Струна 5: B0',
      'Струна 4: E1',
      'Струна 3: A1',
      'Струна 2: D2',
      'Струна 1: G2',
    ]);

    fireEvent.change(tuning, { target: { value: 'bass5-drop-a' } });
    expect(
      getStringGroup().querySelector('[aria-label="Струна 5: A0"]'),
    ).not.toBeNull();
  });

  it('shows chromatic readings, cents and status while listening', async () => {
    const { fake, stop } = setup({ frequency: 440 });
    clickMode('Хроматический');
    await startMicrophone();

    expect(
      screen.getByRole('button', { name: 'Остановить микрофон' }),
    ).toBeInTheDocument();
    expect(getStatus()).toHaveTextContent('Слушаю… Сыграйте ноту');
    advanceFrames(2);

    expect(screen.getByLabelText('Определённая нота')).toHaveTextContent('A4');
    expect(screen.getByText('440.0 Гц')).toBeInTheDocument();
    expect(screen.getByLabelText('Отклонение в центах')).toHaveTextContent(
      '0 центов',
    );
    expect(getStatus()).toHaveTextContent('Строй');

    fake.analyser.frequency = 452;
    advanceFrames();
    expect(getStatus()).toHaveTextContent('Выше');
    expect(screen.getByLabelText('Отклонение в центах')).toHaveTextContent(
      '+47 центов',
    );

    fake.analyser.frequency = 430;
    advanceFrames();
    expect(getStatus()).toHaveTextContent('Ниже');
    expect(screen.getByLabelText('Отклонение в центах')).toHaveTextContent(
      /−\d+ (центов|цента|цент)/,
    );

    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: 'Остановить микрофон' }),
      );
    });
    expect(stop).toHaveBeenCalledTimes(1);
    expect(fake.close).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole('button', { name: 'Включить микрофон' }),
    ).toBeInTheDocument();
    expect(getStatus()).toHaveTextContent('Микрофон выключен');
    expect(screen.getByLabelText('Определённая нота')).toHaveTextContent('—');
  });

  it('shows the nearest string in auto mode and respects manual string selection', async () => {
    const { fake } = setup({ frequency: 110 });
    await startMicrophone();
    advanceFrames(2);
    expect(screen.getByLabelText('Определённая нота')).toHaveTextContent('A2');
    expect(screen.getByText('Струна 5 · A2')).toBeInTheDocument();
    expect(getStatus()).toHaveTextContent('Строй');

    fireEvent.click(
      within(getStringGroup()).getByRole('button', {
        name: 'Струна 4: D3',
      }),
    );
    expect(
      within(getStringGroup()).getByRole('button', {
        name: 'Струна 4: D3',
      }),
    ).toHaveAttribute('aria-pressed', 'true');

    fake.analyser.frequency = 146.0;
    advanceFrames(3);
    expect(screen.getByText('Струна 4 · D3')).toBeInTheDocument();

    fake.analyser.frequency = 135;
    advanceFrames(3);
    expect(getStatus()).toHaveTextContent('Ниже');
    expect(screen.getByLabelText('Отклонение в центах')).toHaveTextContent(
      /−\d+ (центов|цента|цент)/,
    );
  });

  it('plays the success sound once per stable in-tune string and rearms after leaving tune', async () => {
    const { fake } = setup({ frequency: 110 });
    fireEvent.click(
      within(getStringGroup()).getByRole('button', {
        name: 'Струна 5: A2',
      }),
    );
    await startMicrophone();
    advanceFrames(5);
    expect(fake.oscillators).toHaveLength(0);
    advanceFrames(1);
    expect(fake.oscillators).toHaveLength(2);
    advanceFrames(10);
    expect(fake.oscillators).toHaveLength(2);

    fake.analyser.frequency = 95;
    advanceFrames(3);
    expect(getStatus()).toHaveTextContent('Ниже');
    fake.analyser.frequency = 110;
    advanceFrames(7);
    expect(fake.oscillators).toHaveLength(4);
  });

  it('does not play the success sound when the setting is disabled', async () => {
    const { fake } = setup({ frequency: 110 });
    const toggle = screen.getByRole('button', { name: /Звук при настройке/ });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(toggle).toHaveTextContent('Выкл');

    fireEvent.click(
      within(getStringGroup()).getByRole('button', {
        name: 'Струна 5: A2',
      }),
    );
    await startMicrophone();
    advanceFrames(8);
    expect(getStatus()).toHaveTextContent('Строй');
    expect(fake.oscillators).toHaveLength(0);
  });

  it('updates and persists A4 calibration and success sound preference', () => {
    const first = setup();

    fireEvent.change(screen.getByRole('slider', { name: 'Калибровка A4, Гц' }), {
      target: { value: '442' },
    });
    expect(screen.getByText('442 Гц')).toBeInTheDocument();
    expect(window.localStorage.getItem(TUNER_SETTINGS_KEY)).toContain(
      '"a4":442',
    );
    expect(
      screen.getByRole('button', { name: 'Увеличить A4 на 1 Гц' }),
    ).not.toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Увеличить A4 на 1 Гц' }));
    expect(screen.getByText('443 Гц')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Сбросить на 440 Гц' }));
    expect(screen.getByText('440 Гц')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Сбросить на 440 Гц' }),
    ).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: /Звук при настройке/ }));
    expect(window.localStorage.getItem(TUNER_SETTINGS_KEY)).toContain(
      '"successSound":false',
    );
    first.unmount();

    setup();
    expect(screen.getByRole('slider', { name: 'Калибровка A4, Гц' })).toHaveValue(
      '440',
    );
    expect(
      screen.getByRole('button', { name: /Звук при настройке/ }),
    ).toHaveAttribute('aria-pressed', 'false');
  });

  it('shows a clear error when microphone access is denied', async () => {
    const { requestMicrophone, fake } = setup();
    requestMicrophone.mockRejectedValueOnce(
      Object.assign(new Error('denied'), { name: 'NotAllowedError' }),
    );

    await startMicrophone();

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Доступ к микрофону запрещён',
    );
    expect(
      screen.getByRole('button', { name: 'Включить микрофон' }),
    ).toBeInTheDocument();
    expect(fake.createAnalyser).not.toHaveBeenCalled();
  });

  it('smooths tiny frame-to-frame pitch jitter while keeping real changes responsive', async () => {
    const { fake } = setup({ frequency: 440 });
    clickMode('Хроматический');
    await startMicrophone();
    advanceFrames(2);
    expect(screen.getByText('440.0 Гц')).toBeInTheDocument();

    fake.analyser.frequency = 444;
    advanceFrames();
    expect(screen.getByText(/^442\.\d Гц$/)).toBeInTheDocument();
    advanceFrames();
    expect(screen.getByText(/^444\.\d Гц$/)).toBeInTheDocument();

    fake.analyser.frequency = 430;
    advanceFrames();
    expect(screen.getByText(/^430\.\d Гц$/)).toBeInTheDocument();
  });

  it('treats small detune within ±8 cents as in tune and re-arms after a larger deviation', async () => {
    const { fake } = setup({
      frequency: 110 * 2 ** (6 / 1200),
    });
    fireEvent.click(
      within(getStringGroup()).getByRole('button', {
        name: 'Струна 5: A2',
      }),
    );
    await startMicrophone();
    advanceFrames(6);
    expect(getStatus()).toHaveTextContent('Строй');
    expect(fake.oscillators).toHaveLength(2);

    fake.analyser.frequency = 110 * 2 ** (10 / 1200);
    advanceFrames(7);
    expect(getStatus()).toHaveTextContent('Выше');
    expect(fake.oscillators).toHaveLength(2);
  });

  it('shows microphone input level and hints for weak or overloaded signals', async () => {
    const { fake } = setup({ frequency: 440 });
    clickMode('Хроматический');
    const meter = screen.getByRole('progressbar', {
      name: 'Уровень сигнала микрофона',
    });
    expect(meter).toHaveAttribute('aria-valuenow', '0');

    await startMicrophone();
    advanceFrames();
    expect(Number(meter.getAttribute('aria-valuenow'))).toBeGreaterThan(20);
    expect(
      screen.queryByText(/Сигнал слабый/),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(/Сигнал перегружен/),
    ).not.toBeInTheDocument();

    fake.analyser.amplitude = 0.0004;
    fake.analyser.frequency = 440;
    advanceFrames(2);
    expect(
      screen.getByText('Сигнал слабый — поднесите микрофон ближе'),
    ).toBeInTheDocument();

    fake.analyser.amplitude = 1.2;
    fake.analyser.frequency = 440;
    advanceFrames(2);
    expect(
      screen.getByText('Сигнал перегружен — отодвиньте микрофон или играйте тише'),
    ).toBeInTheDocument();
  });

  it('auto mode stays on high E when acoustic body resonance at 110 Hz is present', async () => {
    const { fake } = setup();
    fake.analyser.components = [
      { frequency: 110, amplitude: 0.35 },
      { frequency: 329.63, amplitude: 0.28 },
      { frequency: 659.25, amplitude: 0.2 },
      { frequency: 988.88, amplitude: 0.12 },
      { frequency: 1318.5, amplitude: 0.06 },
    ];
    await startMicrophone();
    advanceFrames(4);
    expect(screen.getByText('Струна 1 · E4')).toBeInTheDocument();
    expect(screen.getByLabelText('Определённая нота')).toHaveTextContent('E4');
    expect(getStatus()).toHaveTextContent('Строй');
  });

  it('does not show a wild reading on the first unstable onset frame', async () => {
    const { fake } = setup({ frequency: 82.41 });
    fireEvent.click(
      within(getStringGroup()).getByRole('button', {
        name: 'Струна 6: E2',
      }),
    );
    await startMicrophone();
    fake.analyser.components = null;
    fake.analyser.frequency = 412;
    advanceFrames(1);
    expect(screen.getByLabelText('Определённая нота')).toHaveTextContent('—');
    expect(screen.getByLabelText('Отклонение в центах')).toHaveTextContent('—');

    fake.analyser.frequency = 82.41;
    advanceFrames(2);
    expect(screen.getByLabelText('Определённая нота')).toHaveTextContent('E2');
    expect(screen.getByText('82.4 Гц')).toBeInTheDocument();
  });

  it('holds the last stable string through a brief octave glitch and never shows huge cents', async () => {
    const { fake } = setup({ frequency: 329.63 });
    fireEvent.click(screen.getByRole('button', { name: /Звук при настройке/ }));
    await startMicrophone();
    advanceFrames(2);
    expect(screen.getByText('Струна 1 · E4')).toBeInTheDocument();
    expect(getStatus()).toHaveTextContent('Строй');

    fake.analyser.frequency = 82.41;
    advanceFrames(3);
    expect(screen.getByText('Струна 1 · E4')).toBeInTheDocument();
    expect(getStatus()).toHaveTextContent('Строй');
    expect(screen.getByLabelText('Отклонение в центах')).toHaveTextContent(
      '0 центов',
    );

    fake.analyser.frequency = 329.63;
    advanceFrames(1);
    expect(screen.getByText('Струна 1 · E4')).toBeInTheDocument();
    expect(getStatus()).toHaveTextContent('Строй');

    fake.analyser.frequency = 82.41;
    advanceFrames(5);
    expect(screen.getByText('Струна 1 · E4')).toBeInTheDocument();
    expect(getStatus()).toHaveTextContent('Строй');
    advanceFrames(1);
    expect(screen.getByText('Струна 6 · E2')).toBeInTheDocument();
    expect(getStatus()).toHaveTextContent('Строй');
    expect(screen.getByLabelText('Отклонение в центах')).toHaveTextContent(
      '0 центов',
    );
  });

  it('holds the stable reading through a brief detector dropout while audio is still loud', async () => {
    const { fake } = setup({ frequency: 329.63 });
    fireEvent.click(screen.getByRole('button', { name: /Звук при настройке/ }));
    await startMicrophone();
    advanceFrames(2);
    expect(screen.getByText('Струна 1 · E4')).toBeInTheDocument();
    expect(getStatus()).toHaveTextContent('Строй');

    let seed = 42;
    fake.analyser.getFloatTimeDomainData.mockImplementation(
      (buffer: Float32Array) => {
        for (let index = 0; index < buffer.length; index += 1) {
          seed = (1664525 * seed + 1013904223) >>> 0;
          buffer[index] = (seed / 0xffffffff - 0.5) * 0.8;
        }
      },
    );
    advanceFrames(5);
    expect(screen.getByText('Струна 1 · E4')).toBeInTheDocument();
    expect(getStatus()).toHaveTextContent('Строй');

    advanceFrames(7);
    expect(screen.getByLabelText('Определённая нота')).toHaveTextContent('—');
    expect(getStatus()).toHaveTextContent('Слушаю… Сыграйте ноту');
  });

  it('stops the microphone when unmounted', async () => {
    const { fake, stop, unmount } = setup({ frequency: 110 });
    await startMicrophone();
    advanceFrames(2);
    expect(getStatus()).toHaveTextContent('Строй');
    unmount();
    expect(stop).toHaveBeenCalledTimes(1);
    expect(fake.close).toHaveBeenCalledTimes(1);
  });
});
