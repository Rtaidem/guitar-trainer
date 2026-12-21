import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MetronomeScreen } from './MetronomeScreen';

class FakeAudioParam {
  value = 0;
  setValueAtTime = vi.fn();
  linearRampToValueAtTime = vi.fn();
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

class FakeAudioContext {
  currentTime = 0;
  state: AudioContextState = 'suspended';
  destination = {};
  oscillators: FakeOscillator[] = [];
  gains: FakeGainNode[] = [];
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

function createAudioFactory() {
  const fake = new FakeAudioContext();
  return {
    fake,
    createAudioContext: () => fake as unknown as AudioContext,
  };
}

function advanceAudio(fake: FakeAudioContext, milliseconds: number): void {
  act(() => {
    for (let elapsed = 25; elapsed <= milliseconds; elapsed += 25) {
      fake.currentTime += 0.025;
      vi.advanceTimersByTime(25);
    }
  });
}

function getBeatItems(): HTMLElement[] {
  const list = screen.getByRole('list', { name: 'Доли такта' });
  return within(list).getAllByRole('listitem');
}

function getActiveBeatItems(): HTMLElement[] {
  return getBeatItems().filter((item) => item.dataset.active === 'true');
}

describe('MetronomeScreen', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('renders the metronome controls with accessible defaults', () => {
    const { createAudioContext } = createAudioFactory();
    render(<MetronomeScreen createAudioContext={createAudioContext} />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Метроном' }),
    ).toBeInTheDocument();

    const tempoSlider = screen.getByRole('slider', { name: 'Темп, BPM' });
    expect(tempoSlider).toHaveValue('120');
    expect(screen.getByText('120 BPM')).toBeInTheDocument();

    const signatureGroup = screen.getByRole('group', { name: 'Размер' });
    expect(
      within(signatureGroup).getByRole('button', { name: '4/4' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      within(signatureGroup).getByRole('button', { name: '6/8' }),
    ).toHaveAttribute('aria-pressed', 'false');

    expect(
      screen.getByRole('button', { name: 'Акцент на первую долю' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('button', { name: 'Акцент на первую долю' }),
    ).toHaveTextContent('Вкл');

    const volumeSlider = screen.getByRole('slider', { name: 'Громкость' });
    expect(volumeSlider).toHaveValue('70');
    expect(screen.getByText('70%')).toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Старт' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tap tempo' })).toBeInTheDocument();

    const beats = getBeatItems();
    expect(beats).toHaveLength(4);
    expect(beats[0]).toHaveAttribute('data-accent', 'true');
    expect(beats[0]).toHaveAccessibleName('Доля 1, акцент');
    expect(beats.slice(1).every((beat) => beat.dataset.accent === 'false')).toBe(
      true,
    );
    expect(beats[1]).toHaveAccessibleName('Доля 2');
  });

  it('changes time signatures and rebuilds the beat markers', () => {
    const { createAudioContext } = createAudioFactory();
    render(<MetronomeScreen createAudioContext={createAudioContext} />);

    const signatureGroup = screen.getByRole('group', { name: 'Размер' });

    fireEvent.click(within(signatureGroup).getByRole('button', { name: '6/8' }));
    expect(getBeatItems()).toHaveLength(6);
    expect(getBeatItems()[0]).toHaveAttribute('data-accent', 'true');
    expect(
      screen.getByText(/шесть восьмых/i, { selector: '.hint' }),
    ).toHaveTextContent(/BPM — частота восьмой/);
    expect(
      within(signatureGroup).getByRole('button', { name: '6/8' }),
    ).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(within(signatureGroup).getByRole('button', { name: '3/4' }));
    expect(getBeatItems()).toHaveLength(3);

    fireEvent.click(within(signatureGroup).getByRole('button', { name: '2/4' }));
    expect(getBeatItems()).toHaveLength(2);

    fireEvent.click(within(signatureGroup).getByRole('button', { name: '4/4' }));
    expect(getBeatItems()).toHaveLength(4);
  });

  it('toggles the accent on the first beat', () => {
    const { createAudioContext } = createAudioFactory();
    render(<MetronomeScreen createAudioContext={createAudioContext} />);

    const accentButton = screen.getByRole('button', {
      name: 'Акцент на первую долю',
    });
    fireEvent.click(accentButton);

    expect(accentButton).toHaveAttribute('aria-pressed', 'false');
    expect(accentButton).toHaveTextContent('Выкл');
    expect(getBeatItems().every((beat) => beat.dataset.accent === 'false')).toBe(
      true,
    );

    fireEvent.click(accentButton);
    expect(accentButton).toHaveAttribute('aria-pressed', 'true');
    expect(getBeatItems()[0]).toHaveAttribute('data-accent', 'true');
  });

  it('clamps tempo with the slider and step buttons', () => {
    const { createAudioContext } = createAudioFactory();
    render(<MetronomeScreen createAudioContext={createAudioContext} />);

    const slider = screen.getByRole('slider', { name: 'Темп, BPM' });
    const decrease = screen.getByRole('button', {
      name: 'Уменьшить темп на 1 BPM',
    });
    const increase = screen.getByRole('button', {
      name: 'Увеличить темп на 1 BPM',
    });

    fireEvent.click(increase);
    expect(slider).toHaveValue('121');
    expect(screen.getByText('121 BPM')).toBeInTheDocument();

    fireEvent.click(decrease);
    expect(slider).toHaveValue('120');

    fireEvent.change(slider, { target: { value: '999' } });
    expect(slider).toHaveValue('240');
    expect(screen.getByText('240 BPM')).toBeInTheDocument();
    expect(increase).toBeDisabled();

    fireEvent.change(slider, { target: { value: '1' } });
    expect(slider).toHaveValue('40');
    expect(screen.getByText('40 BPM')).toBeInTheDocument();
    expect(decrease).toBeDisabled();
  });

  it('updates the tempo from tap tempo and resets after a pause', () => {
    vi.useRealTimers();
    const { createAudioContext } = createAudioFactory();
    render(<MetronomeScreen createAudioContext={createAudioContext} />);

    let now = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    const tapButton = screen.getByRole('button', { name: 'Tap tempo' });
    const slider = screen.getByRole('slider', { name: 'Темп, BPM' });

    fireEvent.click(tapButton);
    expect(slider).toHaveValue('120');

    now = 400;
    fireEvent.click(tapButton);
    expect(slider).toHaveValue('150');

    now = 800;
    fireEvent.click(tapButton);
    expect(slider).toHaveValue('150');
    expect(screen.getByText('150 BPM')).toBeInTheDocument();

    now = 5000;
    fireEvent.click(tapButton);
    expect(slider).toHaveValue('150');

    now = 5500;
    fireEvent.click(tapButton);
    expect(slider).toHaveValue('120');
  });

  it('updates volume from the slider', () => {
    const { createAudioContext, fake } = createAudioFactory();
    render(<MetronomeScreen createAudioContext={createAudioContext} />);

    const volumeSlider = screen.getByRole('slider', { name: 'Громкость' });
    fireEvent.change(volumeSlider, { target: { value: '30' } });
    expect(volumeSlider).toHaveValue('30');
    expect(screen.getByText('30%')).toBeInTheDocument();

    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: 'Старт' }));
    expect(
      fake.gains[0].gain.linearRampToValueAtTime.mock.calls[0]?.[0],
    ).toBeCloseTo(0.3 * 0.9, 6);
    fireEvent.click(screen.getByRole('button', { name: 'Стоп' }));
  });

  it('shows a fallback message when Web Audio API is unavailable', () => {
    const onError = new Error('no audio');
    const createAudioContext = vi.fn(() => {
      throw onError;
    });
    render(<MetronomeScreen createAudioContext={createAudioContext} />);

    fireEvent.click(screen.getByRole('button', { name: 'Старт' }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      /не удалось запустить метроном/i,
    );
    expect(screen.getByRole('button', { name: 'Старт' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Стоп' })).not.toBeInTheDocument();
  });

  it('starts, shows active beats and stops cleanly', () => {
    vi.useFakeTimers();
    const { createAudioContext, fake } = createAudioFactory();
    render(<MetronomeScreen createAudioContext={createAudioContext} />);

    fireEvent.click(screen.getByRole('button', { name: 'Старт' }));

    expect(screen.getByRole('button', { name: 'Стоп' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(
      screen.getByRole('status', { name: 'Состояние метронома' }),
    ).toHaveTextContent('Метроном играет');
    expect(fake.resume).toHaveBeenCalledTimes(1);
    expect(fake.oscillators).toHaveLength(1);

    advanceAudio(fake, 50);
    expect(getActiveBeatItems()).toHaveLength(1);
    expect(getActiveBeatItems()[0]).toHaveAttribute('data-beat-index', '0');

    advanceAudio(fake, 500);
    expect(getActiveBeatItems()).toHaveLength(1);
    expect(getActiveBeatItems()[0]).toHaveAttribute('data-beat-index', '1');
    expect(screen.getByText('Доля 2 из 4')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Стоп' }));
    expect(screen.getByRole('button', { name: 'Старт' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(
      screen.getByRole('status', { name: 'Состояние метронома' }),
    ).toHaveTextContent('Метроном остановлен');
    expect(getActiveBeatItems()).toHaveLength(0);
    expect(vi.getTimerCount()).toBe(0);

    const clickCount = fake.oscillators.length;
    advanceAudio(fake, 1000);
    expect(fake.oscillators).toHaveLength(clickCount);

    fireEvent.click(screen.getByRole('button', { name: 'Старт' }));
    expect(fake.resume).toHaveBeenCalledTimes(2);
    expect(vi.getTimerCount()).toBe(1);
    fireEvent.click(screen.getByRole('button', { name: 'Стоп' }));
    expect(vi.getTimerCount()).toBe(0);
  });

  it('stops the timer and closes the audio context on unmount', () => {
    vi.useFakeTimers();
    const { createAudioContext, fake } = createAudioFactory();
    const { unmount } = render(
      <MetronomeScreen createAudioContext={createAudioContext} />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Старт' }));
    expect(vi.getTimerCount()).toBe(1);

    unmount();
    expect(vi.getTimerCount()).toBe(0);
    expect(fake.close).toHaveBeenCalledTimes(1);
    expect(fake.oscillators[0].disconnect).toHaveBeenCalled();
  });

  it('handles audio resume failures in the UI', async () => {
    vi.useFakeTimers();
    const { createAudioContext, fake } = createAudioFactory();
    fake.resume.mockRejectedValueOnce(new Error('resume failed'));
    render(<MetronomeScreen createAudioContext={createAudioContext} />);

    fireEvent.click(screen.getByRole('button', { name: 'Старт' }));
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(screen.getByRole('alert')).toHaveTextContent(
      /не удалось запустить метроном/i,
    );
    expect(screen.getByRole('button', { name: 'Старт' })).toBeInTheDocument();
    expect(vi.getTimerCount()).toBe(0);
  });
});
