import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GUIDE_CHAPTERS } from '../../content';
import { GuideScreen } from './GuideScreen';

function openChapter(titlePattern: RegExp) {
  fireEvent.click(screen.getByRole('button', { name: titlePattern }));
}

describe('GuideScreen', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('lists eight chapters with order, titles and summaries', () => {
    render(<GuideScreen />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Как играть' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Теория и применение')).toBeInTheDocument();

    const list = screen.getByRole('list', { name: 'Главы' });
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(GUIDE_CHAPTERS.length);
    expect(items).toHaveLength(8);

    GUIDE_CHAPTERS.forEach((chapter, index) => {
      const item = items[index];
      expect(item).toHaveTextContent(`Глава ${chapter.order}`);
      expect(item).toHaveTextContent(chapter.title);
      expect(item).toHaveTextContent(chapter.summary);
    });
  });

  it('has no trainer mechanics on the list or chapter pages', () => {
    render(<GuideScreen />);

    expect(screen.queryByText(/Пройдено/)).not.toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Показать ответ' })).not.toBeInTheDocument();

    openChapter(/Что такое кварто-квинтовый круг/);
    expect(screen.queryByText(/Пройдено/)).not.toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /ответ/i })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Отметить урок/ }),
    ).not.toBeInTheDocument();
  });

  it('opens a chapter as an article and returns to the chapter list', () => {
    render(<GuideScreen />);

    openChapter(/Что такое кварто-квинтовый круг/);

    expect(screen.getByText('Глава 1 из 8')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Что такое кварто-квинтовый круг',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Как играть' }),
    ).toBeInTheDocument();

    const article = screen.getByRole('article', {
      name: 'Что такое кварто-квинтовый круг',
    });
    expect(article).toHaveTextContent('Кварто-квинтовый');
    expect(article).toHaveTextContent('C major');
    expect(within(article).getAllByRole('listitem').length).toBeGreaterThan(0);
    expect(
      within(article).getByRole('complementary', { name: 'Главная идея' }),
    ).toBeInTheDocument();
    expect(within(article).getByText('Пример: C major')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'К списку глав' }));
    expect(screen.getByRole('list', { name: 'Главы' })).toBeInTheDocument();
  });

  it('navigates between chapters with previous and next controls', () => {
    render(<GuideScreen />);

    openChapter(/Что такое кварто-квинтовый круг/);
    expect(
      screen.queryByRole('button', { name: /Предыдущая глава/ }),
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Следующая глава: Почему порядок именно такой',
      }),
    );
    expect(screen.getByText('Глава 2 из 8')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Почему порядок именно такой',
      }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Предыдущая глава: Что такое кварто-квинтовый круг',
      }),
    );
    expect(screen.getByText('Глава 1 из 8')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'К списку глав' }));
    openChapter(/Как играть по кругу: пошаговый маршрут/);
    expect(screen.getByText('Глава 8 из 8')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Следующая глава/ }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'Предыдущая глава: Как применять лады',
      }),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole('article')).getAllByRole('listitem').length,
    ).toBe(6);
  });

  it('renders the mode table from core data and prose with callouts and examples', () => {
    render(<GuideScreen />);
    openChapter(/Что такое лады/);

    const tableRegion = screen.getByRole('region', {
      name: 'Девять звукорядов приложения: формулы и характерные ступени',
    });
    const table = within(tableRegion).getByRole('table');
    const rows = within(table).getAllByRole('row');
    expect(rows).toHaveLength(10);
    expect(rows[1]).toHaveTextContent('Ионийский (Ionian)');
    expect(rows[1]).toHaveTextContent('1 2 3 4 5 6 7');
    expect(rows[1]).toHaveTextContent('0–2–4–5–7–9–11');
    expect(rows[5]).toHaveTextContent('Миксолидийский (Mixolydian)');

    const article = screen.getByRole('article');
    expect(within(article).getByText('Как услышать характер лада')).toBeInTheDocument();
    expect(
      within(article).getByRole('complementary', {
        name: 'Не путайте лад и гамму на грифе',
      }),
    ).toBeInTheDocument();
  });

  it('scrolls to the top when opening a chapter, changing chapters and returning to the list', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    render(<GuideScreen />);
    scrollTo.mockClear();

    openChapter(/Что такое кварто-квинтовый круг/);
    expect(scrollTo).toHaveBeenCalledWith(0, 0);

    scrollTo.mockClear();
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Следующая глава: Почему порядок именно такой',
      }),
    );
    expect(scrollTo).toHaveBeenCalledWith(0, 0);

    scrollTo.mockClear();
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Предыдущая глава: Что такое кварто-квинтовый круг',
      }),
    );
    expect(scrollTo).toHaveBeenCalledWith(0, 0);

    scrollTo.mockClear();
    fireEvent.click(screen.getByRole('button', { name: 'К списку глав' }));
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('opens every chapter without errors and shows its blocks', () => {
    render(<GuideScreen />);

    for (const chapter of GUIDE_CHAPTERS) {
      openChapter(new RegExp(chapter.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
      expect(
        screen.getByText(`Глава ${chapter.order} из ${GUIDE_CHAPTERS.length}`),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('article', { name: chapter.title }),
      ).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'К списку глав' }));
    }
  });
});
