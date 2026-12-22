import {
  act,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

const nativeBackMocks = vi.hoisted(() => ({
  handler: undefined as (() => boolean) | undefined,
}));

vi.mock('./native/useNativeBackButton', () => ({
  useNativeBackButton: (handler: () => boolean) => {
    nativeBackMocks.handler = handler;
  },
}));

function getNav() {
  return screen.getByRole('navigation', { name: 'Разделы приложения' });
}

function getNavButton(name: string) {
  return within(getNav()).getByRole('button', { name });
}

function getMain() {
  return screen.getByRole('main');
}

function getTonicGroup() {
  return within(getMain()).getByRole('group', { name: 'Тоника' });
}

function getScaleGroup() {
  return within(getMain()).getByRole('group', { name: 'Звукоряд' });
}

function getDiagram() {
  return within(getMain()).getByRole('group', { name: /^Гриф: / });
}

function getNotes() {
  const list = within(getMain()).getByRole('list', { name: 'Ноты звукоряда' });
  return within(list)
    .getAllByRole('listitem')
    .map((item) => item.querySelector('strong')?.textContent ?? '');
}

function getCell(
  container: HTMLElement,
  stringNumber: number,
  fret: number,
): HTMLElement {
  const cell = container.querySelector<HTMLElement>(
    `button[data-fretboard-cell][data-string="${stringNumber}"][data-fret="${fret}"]`,
  );
  if (!cell) {
    throw new Error(`Missing cell for string ${stringNumber}, fret ${fret}`);
  }
  return cell;
}

describe('App shell and navigation', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('renders accessible landmarks and six icon-only sections with the tuner active by default', () => {
    render(<App />);

    expect(screen.getByRole('banner')).toHaveTextContent('Круг гитариста');
    expect(screen.getByRole('banner')).not.toHaveTextContent(
      'Офлайн-тренажёр для гитаристов',
    );
    const nav = getNav();
    const navButtons = within(nav).getAllByRole('button');
    expect(navButtons).toHaveLength(6);
    expect(navButtons.map((button) => button.getAttribute('aria-label'))).toEqual([
      'Тюнер',
      'Круг',
      'Лады',
      'Гриф',
      'Метроном',
      'Как играть',
    ]);
    for (const button of navButtons) {
      expect(button.textContent).toBe('');
    }

    expect(getNavButton('Тюнер')).toHaveAttribute('aria-current', 'page');
    expect(getNavButton('Круг')).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Тюнер' }),
    ).toBeInTheDocument();
  });

  it('switches between sections and marks the active item', () => {
    render(<App />);

    fireEvent.click(getNavButton('Как играть'));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Как играть' }),
    ).toBeInTheDocument();
    expect(getNavButton('Как играть')).toHaveAttribute('aria-current', 'page');
    expect(getNavButton('Круг')).not.toHaveAttribute('aria-current');

    fireEvent.click(getNavButton('Лады'));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Лады' }),
    ).toBeInTheDocument();
    expect(getNavButton('Лады')).toHaveAttribute('aria-current', 'page');

    fireEvent.click(getNavButton('Гриф'));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Гриф' }),
    ).toBeInTheDocument();
    expect(getNavButton('Гриф')).toHaveAttribute('aria-current', 'page');

    fireEvent.click(getNavButton('Метроном'));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Метроном' }),
    ).toBeInTheDocument();
    expect(getNavButton('Метроном')).toHaveAttribute('aria-current', 'page');

    fireEvent.click(getNavButton('Тюнер'));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Тюнер' }),
    ).toBeInTheDocument();
    expect(getNavButton('Тюнер')).toHaveAttribute('aria-current', 'page');
    expect(
      screen.getByRole('group', { name: 'Режим тюнера' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Включить микрофон' }),
    ).toBeInTheDocument();

    fireEvent.click(getNavButton('Круг'));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Круг' }),
    ).toBeInTheDocument();
    expect(getNavButton('Круг')).toHaveAttribute('aria-current', 'page');
  });

  it('scrolls to the top when switching sections and using native back', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    render(<App />);
    scrollTo.mockClear();

    fireEvent.click(getNavButton('Лады'));
    expect(scrollTo).toHaveBeenCalledWith(0, 0);

    scrollTo.mockClear();
    fireEvent.click(getNavButton('Гриф'));
    expect(scrollTo).toHaveBeenCalledWith(0, 0);

    scrollTo.mockClear();
    act(() => {
      nativeBackMocks.handler?.();
    });
    expect(scrollTo).toHaveBeenCalledWith(0, 0);

    scrollTo.mockClear();
    fireEvent.click(getNavButton('Круг'));
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('renders the metronome screen with working transport controls', () => {
    render(<App />);

    fireEvent.click(getNavButton('Метроном'));
    const main = getMain();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Метроном' }),
    ).toBeInTheDocument();
    expect(within(main).getByRole('button', { name: 'Старт' })).toBeInTheDocument();
    expect(
      within(main).getByRole('slider', { name: 'Темп, BPM' }),
    ).toHaveValue('120');
    expect(
      within(main).getByRole('button', { name: 'Tap tempo' }),
    ).toBeInTheDocument();
    expect(main).not.toHaveTextContent(/раздел в разработке/i);
  });

  it('passes the selected tonic and spelling from the circle to modes and fretboard', () => {
    render(<App />);
    fireEvent.click(getNavButton('Круг'));

    fireEvent.click(
      screen.getByRole('button', {
        name: /^G мажор, параллельный минор Em/,
      }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Открыть лады' }));

    expect(
      screen.getByRole('heading', { level: 1, name: 'Лады' }),
    ).toBeInTheDocument();
    expect(getNavButton('Лады')).toHaveAttribute('aria-current', 'page');
    expect(
      within(getTonicGroup()).getByRole('button', { name: 'G' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(getNotes()).toEqual(['G', 'A', 'B', 'C', 'D', 'E', 'F#']);
    expect(within(getMain()).getByText('Тоника G')).toBeInTheDocument();

    fireEvent.click(getNavButton('Круг'));
    expect(
      screen.getByRole('region', { name: 'Тональность G' }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: /^F# мажор, параллельный минор D#m/,
      }),
    );
    const keySpelling = screen.getByRole('group', {
      name: 'Написание тональности',
    });
    fireEvent.click(within(keySpelling).getByRole('button', { name: 'Gb' }));
    fireEvent.click(screen.getByRole('button', { name: 'Открыть гриф' }));

    expect(
      screen.getByRole('heading', { level: 1, name: 'Гриф' }),
    ).toBeInTheDocument();
    expect(getNavButton('Гриф')).toHaveAttribute('aria-current', 'page');
    expect(
      screen.getByRole('heading', { level: 2, name: 'Gb · Ионийский' }),
    ).toBeInTheDocument();
    expect(
      within(getTonicGroup()).getByRole('button', { name: 'Gb' }),
    ).toHaveAttribute('aria-pressed', 'true');
    const spelling = screen.getByRole('group', { name: 'Написание тоники' });
    expect(
      within(spelling).getByRole('button', { name: 'Gb' }),
    ).toHaveAttribute('aria-pressed', 'true');
    const diagram = getDiagram();
    expect(diagram).toHaveAccessibleName('Гриф: Gb, Ионийский');
    expect(getCell(diagram, 2, 0)).toHaveTextContent('Cb');
  });

  it('selects A minor on the circle and opens A Aeolian in modes and fretboard', () => {
    render(<App />);
    fireEvent.click(getNavButton('Круг'));

    fireEvent.click(
      screen.getByRole('button', {
        name: /^A минор \(Am\), параллельный мажор C/,
      }),
    );

    expect(
      screen.getByRole('region', { name: 'Тональность Am' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'A минор (Am), параллельный мажор C, ступень i (Am)',
      }),
    ).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Открыть лады' }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Лады' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Эолийский (Aeolian)',
      }),
    ).toBeInTheDocument();
    expect(within(getMain()).getByText('Тоника A')).toBeInTheDocument();
    expect(
      within(getScaleGroup()).getByRole('button', { name: 'Эолийский' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      within(getTonicGroup()).getByRole('button', { name: 'A' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(getNotes()).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G']);

    fireEvent.click(getNavButton('Круг'));
    expect(
      screen.getByRole('region', { name: 'Тональность Am' }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Открыть гриф' }));
    expect(
      screen.getByRole('heading', { level: 2, name: 'A · Эолийский' }),
    ).toBeInTheDocument();
    expect(getDiagram()).toHaveAccessibleName('Гриф: A, Эолийский');
  });

  it('reflects Aeolian and other mode selections on the circle inner and outer rings', () => {
    render(<App />);

    fireEvent.click(getNavButton('Лады'));
    fireEvent.click(
      within(getScaleGroup()).getByRole('button', { name: 'Эолийский' }),
    );
    fireEvent.click(
      within(getTonicGroup()).getByRole('button', { name: 'A' }),
    );

    fireEvent.click(getNavButton('Круг'));
    expect(
      screen.getByRole('region', { name: 'Тональность Am' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'A минор (Am), параллельный мажор C, ступень i (Am)',
      }),
    ).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(getNavButton('Лады'));
    fireEvent.click(
      within(getScaleGroup()).getByRole('button', { name: 'Дорийский' }),
    );
    fireEvent.click(getNavButton('Круг'));
    expect(
      screen.getByRole('region', { name: 'Тональность A' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /^A мажор, параллельный минор F#m/ }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('handles the native back button: returns to the previous section, then exits from the tuner', () => {
    render(<App />);

    const pressBack = (): boolean => {
      let handled = false;
      act(() => {
        handled = nativeBackMocks.handler?.() ?? false;
      });
      return handled;
    };

    expect(nativeBackMocks.handler).toBeTypeOf('function');
    expect(pressBack()).toBe(false);

    fireEvent.click(getNavButton('Как играть'));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Как играть' }),
    ).toBeInTheDocument();
    expect(pressBack()).toBe(true);
    expect(getNavButton('Тюнер')).toHaveAttribute('aria-current', 'page');

    fireEvent.click(getNavButton('Лады'));
    fireEvent.click(getNavButton('Гриф'));
    expect(pressBack()).toBe(true);
    expect(getNavButton('Лады')).toHaveAttribute('aria-current', 'page');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Лады' }),
    ).toBeInTheDocument();

    expect(pressBack()).toBe(true);
    expect(getNavButton('Тюнер')).toHaveAttribute('aria-current', 'page');
    expect(pressBack()).toBe(false);
  });

  it('opens the fretboard from a mode card with its tonic and scale', () => {
    render(<App />);

    fireEvent.click(getNavButton('Лады'));
    fireEvent.click(
      within(getScaleGroup()).getByRole('button', { name: 'Дорийский' }),
    );
    fireEvent.click(
      within(getTonicGroup()).getByRole('button', { name: 'D' }),
    );
    expect(getNotes()).toEqual(['D', 'E', 'F', 'G', 'A', 'B', 'C']);

    fireEvent.click(screen.getByRole('button', { name: 'Открыть на грифе' }));

    expect(
      screen.getByRole('heading', { level: 1, name: 'Гриф' }),
    ).toBeInTheDocument();
    expect(getNavButton('Гриф')).toHaveAttribute('aria-current', 'page');
    expect(
      screen.getByRole('heading', { level: 2, name: 'D · Дорийский' }),
    ).toBeInTheDocument();
    expect(
      within(getScaleGroup()).getByRole('button', { name: 'Дорийский' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      within(getTonicGroup()).getByRole('button', { name: 'D' }),
    ).toHaveAttribute('aria-pressed', 'true');

    const diagram = getDiagram();
    expect(diagram).toHaveAccessibleName('Гриф: D, Дорийский');
    fireEvent.click(getCell(diagram, 6, 10));
    expect(screen.getByRole('status')).toHaveTextContent('D — 1 ступень');
    expect(screen.getByRole('status')).toHaveTextContent('тоника');
  });

  it('shares scale state between modes and fretboard and shows mode-only spellings safely on the circle', () => {
    render(<App />);

    fireEvent.click(getNavButton('Лады'));
    fireEvent.click(
      within(getScaleGroup()).getByRole('button', { name: 'Фригийский' }),
    );
    fireEvent.click(
      within(getTonicGroup()).getByRole('button', { name: 'A#' }),
    );
    expect(getNotes()).toEqual(['A#', 'B', 'C#', 'D#', 'E#', 'F#', 'G#']);

    fireEvent.click(getNavButton('Гриф'));
    expect(
      screen.getByRole('heading', { level: 2, name: 'A# · Фригийский' }),
    ).toBeInTheDocument();
    expect(getDiagram()).toHaveAccessibleName('Гриф: A#, Фригийский');

    fireEvent.click(getNavButton('Круг'));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Круг' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: 'Тональность Bb' }),
    ).toBeInTheDocument();
    const progressions = screen.getByRole('region', {
      name: 'Типовые прогрессии',
    });
    expect(
      within(progressions).getByRole('article', { name: 'I–V–vi–IV' }),
    ).toHaveTextContent('Bb–F–Gm–Eb');
    expect(progressions).not.toHaveTextContent(/A#|E#|##/);
  });

  it('opens a mode selected in the circle modes list in the modes section', () => {
    render(<App />);
    fireEvent.click(getNavButton('Круг'));

    const modes = screen.getByRole('list', { name: 'Лады тональности' });
    fireEvent.click(
      within(modes).getByRole('button', {
        name: 'D Дорийский (Dorian), ступень 2',
      }),
    );

    expect(
      screen.getByRole('heading', { level: 1, name: 'Лады' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Дорийский (Dorian)' }),
    ).toBeInTheDocument();
    expect(
      within(getTonicGroup()).getByRole('button', { name: 'D' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(getNotes()).toEqual(['D', 'E', 'F', 'G', 'A', 'B', 'C']);
  });

  it('toggles between dark and light themes, persists the choice and restores it on reload', () => {
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    meta.content = '#0d0f12';
    document.head.append(meta);

    try {
      const { unmount } = render(<App />);
      expect(document.documentElement.dataset.theme).toBe('dark');
      expect(meta.content).toBe('#0d0f12');
      const toLight = screen.getByRole('button', {
        name: 'Включить светлую тему',
      });
      expect(toLight).toHaveTextContent('Светлая');

      fireEvent.click(toLight);
      expect(document.documentElement.dataset.theme).toBe('light');
      expect(meta.content).toBe('#f6f5f2');
      expect(window.localStorage.getItem('guitar-circle:theme:v1')).toBe(
        'light',
      );
      expect(
        screen.getByRole('button', { name: 'Включить тёмную тему' }),
      ).toHaveTextContent('Тёмная');

      unmount();
      render(<App />);
      expect(document.documentElement.dataset.theme).toBe('light');
      expect(meta.content).toBe('#f6f5f2');
      expect(
        screen.getByRole('button', { name: 'Включить тёмную тему' }),
      ).toBeInTheDocument();

      fireEvent.click(
        screen.getByRole('button', { name: 'Включить тёмную тему' }),
      );
      expect(document.documentElement.dataset.theme).toBe('dark');
      expect(meta.content).toBe('#0d0f12');
      expect(window.localStorage.getItem('guitar-circle:theme:v1')).toBe('dark');
    } finally {
      meta.remove();
    }
  });

  it('switches themes in memory when localStorage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    render(<App />);
    expect(document.documentElement.dataset.theme).toBe('dark');
    fireEvent.click(
      screen.getByRole('button', { name: 'Включить светлую тему' }),
    );
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(
      screen.getByRole('button', { name: 'Включить тёмную тему' }),
    ).toHaveAttribute('aria-label', 'Включить тёмную тему');
  });

  it('shows the install button only when the browser offers installation', () => {
    render(<App />);

    expect(
      screen.queryByRole('button', { name: 'Установить приложение' }),
    ).not.toBeInTheDocument();

    const event = new Event('beforeinstallprompt', { cancelable: true });
    Object.assign(event, {
      prompt: vi.fn(async () => {}),
      userChoice: Promise.resolve({ outcome: 'accepted', platform: 'web' }),
    });
    fireEvent(window, event);

    expect(
      screen.getByRole('button', { name: 'Установить приложение' }),
    ).toBeInTheDocument();
  });

  it('opens guide chapters as articles and moves between them without trainer progress', () => {
    const { unmount } = render(<App />);

    fireEvent.click(getNavButton('Как играть'));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Как играть' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Теория и применение')).toBeInTheDocument();
    const chapterList = screen.getByRole('list', { name: 'Главы' });
    expect(within(chapterList).getAllByRole('listitem')).toHaveLength(8);
    expect(screen.queryByText(/Пройдено/)).not.toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();

    fireEvent.click(
      within(chapterList).getByRole('button', {
        name: /Что такое кварто-квинтовый круг/,
      }),
    );
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Что такое кварто-квинтовый круг',
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('article')).toHaveTextContent('Am');
    expect(
      screen.queryByRole('button', { name: 'Показать ответ' }),
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Следующая глава: Почему порядок именно такой',
      }),
    );
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Почему порядок именно такой',
      }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'К списку глав' }));
    expect(screen.getByRole('list', { name: 'Главы' })).toBeInTheDocument();
    expect(
      window.localStorage.getItem('guitar-circle:progress:v1'),
    ).toBeNull();
    unmount();
  });
});
