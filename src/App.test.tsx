import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

function getNav() {
  return screen.getByRole('navigation', { name: 'Разделы приложения' });
}

function getNavButton(name: string) {
  return within(getNav()).getByRole('button', { name });
}

describe('App shell and navigation', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('renders accessible landmarks and five sections with the circle active by default', () => {
    render(<App />);

    expect(screen.getByRole('banner')).toHaveTextContent('Круг гитариста');
    const nav = getNav();
    for (const label of ['Круг', 'Как играть', 'Лады', 'Гриф', 'Метроном']) {
      expect(within(nav).getByRole('button', { name: label })).toBeInTheDocument();
    }
    expect(within(nav).getAllByRole('button')).toHaveLength(5);

    expect(getNavButton('Круг')).toHaveAttribute('aria-current', 'page');
    expect(getNavButton('Как играть')).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Круг' }),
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

    fireEvent.click(getNavButton('Круг'));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Круг' }),
    ).toBeInTheDocument();
    expect(getNavButton('Круг')).toHaveAttribute('aria-current', 'page');
  });

  it('shows honest placeholders for sections planned for later stages', () => {
    render(<App />);

    fireEvent.click(getNavButton('Лады'));
    let main = screen.getByRole('main');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Лады' }),
    ).toBeInTheDocument();
    expect(main).toHaveTextContent(/раздел в разработке/i);
    expect(main).toHaveTextContent(/этапе 4/i);
    expect(main).toHaveTextContent('Выбранная тональность: C');
    expect(within(main).queryByRole('button')).not.toBeInTheDocument();

    fireEvent.click(getNavButton('Гриф'));
    main = screen.getByRole('main');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Гриф' }),
    ).toBeInTheDocument();
    expect(main).toHaveTextContent(/раздел в разработке/i);
    expect(main).toHaveTextContent(/этапе 4/i);
    expect(main).toHaveTextContent('Выбранная тональность: C');

    fireEvent.click(getNavButton('Метроном'));
    main = screen.getByRole('main');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Метроном' }),
    ).toBeInTheDocument();
    expect(main).toHaveTextContent(/раздел в разработке/i);
    expect(main).toHaveTextContent(/этапе 5/i);
    expect(within(main).queryByRole('button')).not.toBeInTheDocument();
  });

  it('passes the selected tonic and spelling to modes and fretboard', () => {
    render(<App />);

    fireEvent.click(
      screen.getByRole('button', {
        name: 'G мажор, относительный минор Em',
      }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Открыть лады' }));

    expect(
      screen.getByRole('heading', { level: 1, name: 'Лады' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveTextContent(
      'Выбранная тональность: G',
    );
    expect(getNavButton('Лады')).toHaveAttribute('aria-current', 'page');

    fireEvent.click(getNavButton('Круг'));
    expect(
      screen.getByRole('region', { name: 'Тональность G' }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: 'F# мажор, относительный минор D#m',
      }),
    );
    const spelling = screen.getByRole('group', {
      name: 'Написание тональности',
    });
    fireEvent.click(within(spelling).getByRole('button', { name: 'Gb' }));
    fireEvent.click(screen.getByRole('button', { name: 'Открыть гриф' }));

    expect(
      screen.getByRole('heading', { level: 1, name: 'Гриф' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveTextContent(
      'Выбранная тональность: Gb',
    );
  });

  it('saves lesson progress and restores it after a reload', () => {
    const { unmount } = render(<App />);

    fireEvent.click(getNavButton('Как играть'));
    fireEvent.click(
      screen.getByRole('button', {
        name: /Зачем нужен кварто-квинтовый круг/,
      }),
    );

    const firstExercise = screen.getByRole('article', { name: 'Задание 1' });
    fireEvent.click(
      within(firstExercise).getByRole('button', { name: 'Показать ответ' }),
    );
    expect(
      within(firstExercise).getByText('Am (ля минор)'),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Отметить урок пройденным' }),
    );
    expect(
      screen.getByRole('button', { name: 'Урок пройден' }),
    ).toHaveAttribute('aria-pressed', 'true');

    unmount();

    render(<App />);
    fireEvent.click(getNavButton('Как играть'));
    expect(screen.getByText('Пройдено 1 из 8')).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: /Зачем нужен кварто-квинтовый круг/,
      }),
    ).toHaveTextContent('Пройдено');
  });

  it('keeps lesson progress in memory when localStorage is blocked', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    render(<App />);
    fireEvent.click(getNavButton('Как играть'));
    fireEvent.click(
      screen.getByRole('button', {
        name: /Зачем нужен кварто-квинтовый круг/,
      }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'Отметить урок пройденным' }),
    );
    expect(
      screen.getByRole('button', { name: 'Урок пройден' }),
    ).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'К списку уроков' }));
    expect(screen.getByText('Пройдено 1 из 8')).toBeInTheDocument();
  });
});
