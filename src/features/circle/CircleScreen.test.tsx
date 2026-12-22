import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  formatNote,
  parseNote,
  type KeyQuality,
  type SpelledNote,
} from '../../domain/music';
import { CircleScreen } from './CircleScreen';

function renderCircle(initial = 'C', initialQuality: KeyQuality = 'major') {
  const onOpenSection = vi.fn();
  const onSelectKey = vi.fn();

  function Harness() {
    const [key, setKey] = useState<{ tonic: SpelledNote; quality: KeyQuality }>(
      () => ({ tonic: parseNote(initial), quality: initialQuality }),
    );
    return (
      <CircleScreen
        selectedTonic={key.tonic}
        selectedQuality={key.quality}
        onSelectKey={(nextTonic, nextQuality) => {
          onSelectKey(nextTonic, nextQuality);
          setKey({ tonic: nextTonic, quality: nextQuality });
        }}
        onOpenSection={onOpenSection}
      />
    );
  }

  const view = render(<Harness />);
  return { onOpenSection, onSelectKey, unmount: view.unmount };
}

function sliceStartingWith(prefix: string): HTMLElement {
  const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return screen.getByRole('button', {
    name: new RegExp(`^${escaped}(?:, |$)`),
  });
}

function majorSlice(major: string, minor: string): HTMLElement {
  return sliceStartingWith(`${major} мажор, параллельный минор ${minor}`);
}

function minorSlice(prefix: string): HTMLElement {
  return sliceStartingWith(prefix);
}

function circleGroup(): HTMLElement {
  return screen.getByRole('group', { name: 'Квинтовый круг' });
}

function badgeTexts(): string[] {
  return Array.from(
    circleGroup().querySelectorAll('.circle-badge'),
    (badge) => badge.textContent?.trim() ?? '',
  );
}

const MAJOR_SLICES: ReadonlyArray<readonly [string, string]> = [
  ['C', 'Am'],
  ['G', 'Em'],
  ['D', 'Bm'],
  ['A', 'F#m'],
  ['E', 'C#m'],
  ['B', 'G#m'],
  ['F#', 'D#m'],
  ['Db', 'Bbm'],
  ['Ab', 'Fm'],
  ['Eb', 'Cm'],
  ['Bb', 'Gm'],
  ['F', 'Dm'],
];

const MINOR_SLICES: ReadonlyArray<readonly [string, string, string]> = [
  ['A', 'Am', 'C'],
  ['E', 'Em', 'G'],
  ['B', 'Bm', 'D'],
  ['F#', 'F#m', 'A'],
  ['C#', 'C#m', 'E'],
  ['G#', 'G#m', 'B'],
  ['D#', 'D#m', 'F#'],
  ['Bb', 'Bbm', 'Db'],
  ['F', 'Fm', 'Ab'],
  ['C', 'Cm', 'Eb'],
  ['G', 'Gm', 'Bb'],
  ['D', 'Dm', 'F'],
];

describe('CircleScreen', () => {
  it('renders 24 selectable major and parallel-minor keys with C-major degree badges', () => {
    renderCircle();

    expect(
      screen.getByRole('heading', { level: 1, name: 'Круг' }),
    ).toBeInTheDocument();

    const circle = circleGroup();
    expect(within(circle).getAllByRole('button')).toHaveLength(24);

    for (const [major, minor] of MAJOR_SLICES) {
      expect(majorSlice(major, minor)).toBeInTheDocument();
    }
    for (const [base, minor, major] of MINOR_SLICES) {
      expect(
        minorSlice(`${base} минор (${minor}), параллельный мажор ${major}`),
      ).toBeInTheDocument();
    }

    const selectedMajor = majorSlice('C', 'Am');
    expect(selectedMajor).toHaveAttribute('aria-pressed', 'true');
    expect(selectedMajor).toHaveAccessibleName(
      'C мажор, параллельный минор Am, ступень I (C)',
    );
    expect(minorSlice('A минор (Am), параллельный мажор C')).toHaveAttribute(
      'aria-pressed',
      'false',
    );

    expect(majorSlice('G', 'Em')).toHaveAccessibleName(
      'G мажор, параллельный минор Em, ступень V (G)',
    );
    expect(
      minorSlice('E минор (Em), параллельный мажор G'),
    ).toHaveAccessibleName(
      'E минор (Em), параллельный мажор G, ступень iii (Em)',
    );
    expect(
      minorSlice('D минор (Dm), параллельный мажор F'),
    ).toHaveAccessibleName(
      'D минор (Dm), параллельный мажор F, ступень ii (Dm)',
    );
    expect(majorSlice('B', 'G#m')).toHaveAccessibleName(
      'B мажор, параллельный минор G#m',
    );
    expect(
      minorSlice('A минор (Am), параллельный мажор C'),
    ).toHaveAccessibleName(
      'A минор (Am), параллельный мажор C, ступень vi (Am)',
    );

    expect(new Set(badgeTexts())).toEqual(
      new Set(['I', 'ii', 'iii', 'IV', 'V', 'vi']),
    );
    expect(circle.querySelectorAll('.circle-badge')).toHaveLength(6);
    expect(circle.querySelector('.circle-center__key')?.textContent).toBe('C');
    expect(circle.querySelector('.circle-center__quality')?.textContent).toBe(
      'мажор',
    );

    const details = screen.getByRole('region', { name: 'Тональность C' });
    expect(within(details).getByText('без знаков')).toBeInTheDocument();
    expect(within(details).getByText('Параллельный минор')).toBeInTheDocument();
    expect(
      within(details).getByText('Am', { selector: 'dd' }),
    ).toBeInTheDocument();

    const degrees = within(details).getByRole('list', {
      name: 'Главные ступени тональности',
    });
    expect(within(degrees).getByText('C')).toBeInTheDocument();
    expect(within(degrees).getByText('F')).toBeInTheDocument();
    expect(within(degrees).getByText('G')).toBeInTheDocument();
    expect(within(degrees).getByText('Am')).toBeInTheDocument();
    expect(within(degrees).getByText('параллельный минор')).toBeInTheDocument();

    const diatonic = within(details).getByRole('list', {
      name: 'Диатонические аккорды',
    });
    for (const chord of ['C', 'Dm', 'Em', 'F', 'G', 'Am', 'Bdim']) {
      expect(within(diatonic).getByText(chord)).toBeInTheDocument();
    }

    const progressions = within(details).getByRole('region', {
      name: 'Типовые прогрессии',
    });
    expect(within(progressions).getAllByRole('article')).toHaveLength(4);
    const first = within(progressions).getByRole('article', {
      name: 'I–V–vi–IV',
    });
    expect(within(first).getByText('C–G–Am–F')).toBeInTheDocument();

    expect(document.body).not.toHaveTextContent(/относительн(?:ый|ые|ого|ым|ому|ая|ую|ой)/i);
  });

  it('selects A minor from the inner ring and shows its degrees, chords and progressions', () => {
    const { onSelectKey } = renderCircle();

    fireEvent.click(minorSlice('A минор (Am), параллельный мажор C'));

    expect(onSelectKey).toHaveBeenLastCalledWith(parseNote('A'), 'minor');
    const amSlice = minorSlice('A минор (Am), параллельный мажор C');
    expect(amSlice).toHaveAttribute('aria-pressed', 'true');
    expect(amSlice).toHaveAccessibleName(
      'A минор (Am), параллельный мажор C, ступень i (Am)',
    );
    expect(majorSlice('C', 'Am')).toHaveAttribute('aria-pressed', 'false');
    expect(majorSlice('C', 'Am')).toHaveAccessibleName(
      'C мажор, параллельный минор Am, ступень III (C)',
    );

    expect(
      minorSlice('D минор (Dm), параллельный мажор F'),
    ).toHaveAccessibleName(
      'D минор (Dm), параллельный мажор F, ступень iv (Dm)',
    );
    expect(
      minorSlice('E минор (Em), параллельный мажор G'),
    ).toHaveAccessibleName(
      'E минор (Em), параллельный мажор G, ступень v (Em)',
    );
    expect(majorSlice('F', 'Dm')).toHaveAccessibleName(
      'F мажор, параллельный минор Dm, ступень VI (F)',
    );
    expect(majorSlice('G', 'Em')).toHaveAccessibleName(
      'G мажор, параллельный минор Em, ступень VII (G)',
    );
    expect(majorSlice('B', 'G#m')).toHaveAccessibleName(
      'B мажор, параллельный минор G#m',
    );

    const circle = circleGroup();
    expect(new Set(badgeTexts())).toEqual(
      new Set(['i', 'III', 'iv', 'v', 'VI', 'VII']),
    );
    expect(circle.querySelectorAll('.circle-badge')).toHaveLength(6);
    expect(circle.querySelector('.circle-center__key')?.textContent).toBe('Am');
    expect(circle.querySelector('.circle-center__quality')?.textContent).toBe(
      'минор',
    );

    const details = screen.getByRole('region', { name: 'Тональность Am' });
    expect(within(details).getByText('без знаков')).toBeInTheDocument();
    expect(within(details).getByText('Параллельный мажор')).toBeInTheDocument();
    expect(
      within(details).getByText('C', { selector: 'dd' }),
    ).toBeInTheDocument();

    const degrees = within(details).getByRole('list', {
      name: 'Главные ступени тональности',
    });
    expect(within(degrees).getByText('i')).toBeInTheDocument();
    expect(within(degrees).getByText('iv')).toBeInTheDocument();
    expect(within(degrees).getByText('v')).toBeInTheDocument();
    expect(within(degrees).getByText('VI')).toBeInTheDocument();
    expect(within(degrees).getByText('пониженная шестая (b6)')).toBeInTheDocument();
    expect(within(degrees).queryByText('III')).not.toBeInTheDocument();
    expect(within(degrees).queryByText('параллельный мажор')).not.toBeInTheDocument();
    expect(within(degrees).getByText('тоника')).toBeInTheDocument();
    expect(within(degrees).getAllByText('F').length).toBeGreaterThanOrEqual(1);
    expect(within(degrees).getAllByText('Am').length).toBeGreaterThanOrEqual(1);
    expect(
      within(details).getByText(
        /Характерная ступень натурального минора — пониженная шестая \(b6\): F \(VI\)/,
      ),
    ).toBeInTheDocument();
    expect(
      within(details).getByText(/минорная \(Em, v\)/),
    ).toBeInTheDocument();
    expect(
      within(details).getByText(/становится мажорной \(E, V\)/),
    ).toBeInTheDocument();

    const diatonic = within(details).getByRole('list', {
      name: 'Диатонические аккорды',
    });
    for (const chord of ['Am', 'Bdim', 'C', 'Dm', 'Em', 'F', 'G']) {
      expect(within(diatonic).getByText(chord)).toBeInTheDocument();
    }

    const progressions = within(details).getByRole('region', {
      name: 'Типовые прогрессии',
    });
    expect(within(progressions).getAllByRole('article')).toHaveLength(4);
    const first = within(progressions).getByRole('article', {
      name: 'i–VI–III–VII',
    });
    expect(within(first).getByText('Am–F–C–G')).toBeInTheDocument();
    const second = within(progressions).getByRole('article', {
      name: 'i–iv–v',
    });
    expect(within(second).getByText('Am–Dm–Em')).toBeInTheDocument();

    let step = screen.getByRole('region', { name: 'Шаг по кругу' });
    expect(step).toHaveTextContent('доминанта (v)');
    expect(step).toHaveTextContent('Следующая тональность: Em (1 диез)');

    const order = screen.getByRole('region', { name: 'Порядок по кругу' });
    expect(order).toHaveTextContent('Am → Em → Bm → F#m');

    const direction = screen.getByRole('group', {
      name: 'Направление движения по кругу',
    });
    fireEvent.click(
      within(direction).getByRole('button', {
        name: 'Против часовой — кварты вверх',
      }),
    );
    step = screen.getByRole('region', { name: 'Шаг по кругу' });
    expect(step).toHaveTextContent('субдоминанта (iv)');
    expect(step).toHaveTextContent('Следующая тональность: Dm (1 бемоль)');
    expect(
      screen.getByRole('region', { name: 'Порядок по кругу' }),
    ).toHaveTextContent('Am → Dm → Gm → Cm');
  });

  it('shows the seven modes of the parent major scale and opens a mode from the circle', () => {
    const { onOpenSection } = renderCircle();

    const details = screen.getByRole('region', { name: 'Тональность C' });
    expect(
      within(details).getByRole('heading', {
        level: 3,
        name: 'Лады гаммы C major',
      }),
    ).toBeInTheDocument();
    expect(
      within(details).getByText(
        /Выбранная тональность C — это C Ионийский \(Ionian\), ступень 1\./,
      ),
    ).toBeInTheDocument();
    const modes = within(details).getByRole('list', {
      name: 'Лады тональности',
    });
    expect(modes).not.toHaveTextContent(/характерная ступень/i);
    const buttons = within(modes).getAllByRole('button');
    expect(buttons).toHaveLength(7);
    expect(
      buttons.map(
        (button) => button.querySelector('.mode-item__title')?.textContent,
      ),
    ).toEqual([
      'C · Ионийский (Ionian)',
      'D · Дорийский (Dorian)',
      'E · Фригийский (Phrygian)',
      'F · Лидийский (Lydian)',
      'G · Миксолидийский (Mixolydian)',
      'A · Эолийский (Aeolian)',
      'B · Локрийский (Locrian)',
    ]);
    const activeButton = within(modes).getByRole('button', {
      name: 'C Ионийский (Ionian), ступень 1, ваша тональность',
    });
    expect(activeButton).toHaveAttribute('aria-current', 'true');
    expect(activeButton).toHaveTextContent('ваша тональность');
    expect(within(modes).getAllByText('ваша тональность')).toHaveLength(1);
    expect(activeButton).toHaveAttribute(
      'title',
      'Открыть в разделе «Лады»',
    );
    const inactiveButton = within(modes).getByRole('button', {
      name: 'D Дорийский (Dorian), ступень 2',
    });
    expect(inactiveButton).not.toHaveAttribute('aria-current');
    expect(inactiveButton).not.toHaveTextContent('ваша тональность');

    fireEvent.click(inactiveButton);
    expect(onOpenSection).toHaveBeenLastCalledWith(
      'modes',
      parseNote('D'),
      'dorian',
    );

    fireEvent.click(
      within(modes).getByRole('button', {
        name: 'G Миксолидийский (Mixolydian), ступень 5',
      }),
    );
    expect(onOpenSection).toHaveBeenLastCalledWith(
      'modes',
      parseNote('G'),
      'mixolydian',
    );

    fireEvent.click(minorSlice('A минор (Am), параллельный мажор C'));
    const minorDetails = screen.getByRole('region', { name: 'Тональность Am' });
    expect(
      within(minorDetails).getByRole('heading', {
        level: 3,
        name: 'Лады гаммы C major',
      }),
    ).toBeInTheDocument();
    expect(
      within(minorDetails).getByText(
        /Выбранная тональность Am — это A Эолийский \(Aeolian\), ступень 6\./,
      ),
    ).toBeInTheDocument();
    const minorModes = within(minorDetails).getByRole('list', {
      name: 'Лады тональности',
    });
    expect(within(minorModes).getAllByRole('button')).toHaveLength(7);
    expect(
      within(minorModes).getByRole('button', {
        name: 'A Эолийский (Aeolian), ступень 6, ваша тональность',
      }),
    ).toHaveAttribute('aria-current', 'true');
    expect(
      within(minorModes).getByRole('button', {
        name: 'C Ионийский (Ionian), ступень 1',
      }),
    ).not.toHaveAttribute('aria-current');
    expect(within(minorModes).getAllByText('ваша тональность')).toHaveLength(1);
  });

  it('updates mode spellings for F# and Gb parent major scales', () => {
    renderCircle();

    fireEvent.click(majorSlice('F#', 'D#m'));
    let modes = screen.getByRole('list', { name: 'Лады тональности' });
    expect(
      within(modes).getByRole('button', { name: /^E# Локрийский/ }),
    ).toBeInTheDocument();
    expect(modes).not.toHaveTextContent(/Gb/);

    const spelling = screen.getByRole('group', {
      name: 'Написание тональности',
    });
    fireEvent.click(within(spelling).getByRole('button', { name: 'Gb' }));
    modes = screen.getByRole('list', { name: 'Лады тональности' });
    expect(
      within(modes).getByRole('button', { name: /^Cb Лидийский/ }),
    ).toBeInTheDocument();
    expect(modes).not.toHaveTextContent(/F#/);
  });

  it('switches F# and Gb for major keys and keeps chord spellings accurate', () => {
    renderCircle();

    fireEvent.click(majorSlice('F#', 'D#m'));

    let details = screen.getByRole('region', { name: 'Тональность F#' });
    expect(within(details).getByText('6 диезов')).toBeInTheDocument();
    expect(
      within(details).getByText('D#m', { selector: 'dd' }),
    ).toBeInTheDocument();
    const degrees = within(details).getByRole('list', {
      name: 'Главные ступени тональности',
    });
    expect(degrees).not.toHaveTextContent(/Gb/);
    const diatonic = within(details).getByRole('list', {
      name: 'Диатонические аккорды',
    });
    expect(diatonic).not.toHaveTextContent(/Gb/);
    expect(
      within(details).getByRole('region', { name: 'Типовые прогрессии' }),
    ).not.toHaveTextContent(/Gb/);
    expect(
      within(details).getByRole('article', { name: 'I–V–vi–IV' }),
    ).toHaveTextContent('F#–C#–D#m–B');

    // In F# major, V is C# and iii is A#m, which sit on the Db/Bbm sector.
    expect(majorSlice('Db', 'Bbm')).toHaveAccessibleName(
      'Db мажор, параллельный минор Bbm, ступень V (C#)',
    );
    expect(
      minorSlice('Bb минор (Bbm), параллельный мажор Db'),
    ).toHaveAccessibleName(
      'Bb минор (Bbm), параллельный мажор Db, ступень iii (A#m)',
    );

    let spelling = screen.getByRole('group', {
      name: 'Написание тональности',
    });
    expect(
      within(spelling).getByRole('button', { name: 'F#' }),
    ).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(within(spelling).getByRole('button', { name: 'Gb' }));

    details = screen.getByRole('region', { name: 'Тональность Gb' });
    expect(within(details).getByText('6 бемолей')).toBeInTheDocument();
    expect(
      within(details).getByText('Ebm', { selector: 'dd' }),
    ).toBeInTheDocument();
    expect(
      within(details).getByRole('list', { name: 'Главные ступени тональности' }),
    ).not.toHaveTextContent(/F#/);
    expect(
      within(details).getByRole('list', { name: 'Диатонические аккорды' }),
    ).not.toHaveTextContent(/F#/);
    expect(
      within(details).getByRole('region', { name: 'Типовые прогрессии' }),
    ).not.toHaveTextContent(/F#/);
    expect(
      within(details).getByRole('article', { name: 'I–V–vi–IV' }),
    ).toHaveTextContent('Gb–Db–Ebm–Cb');
    expect(majorSlice('Gb', 'Ebm')).toHaveAttribute('aria-pressed', 'true');

    // In Gb major, IV is Cb (on the B slice) and ii is Abm (on the G#m slice).
    expect(majorSlice('B', 'G#m')).toHaveAccessibleName(
      'B мажор, параллельный минор G#m, ступень IV (Cb)',
    );
    expect(
      minorSlice('G# минор (G#m), параллельный мажор B'),
    ).toHaveAccessibleName(
      'G# минор (G#m), параллельный мажор B, ступень ii (Abm)',
    );

    spelling = screen.getByRole('group', { name: 'Написание тональности' });
    fireEvent.click(within(spelling).getByRole('button', { name: 'F#' }));
    expect(
      screen.getByRole('region', { name: 'Тональность F#' }),
    ).toBeInTheDocument();
  });

  it('switches D#m and Ebm consistently when a parallel minor is selected', () => {
    renderCircle();

    fireEvent.click(
      minorSlice('D# минор (D#m), параллельный мажор F#'),
    );
    let details = screen.getByRole('region', { name: 'Тональность D#m' });
    expect(within(details).getByText('6 диезов')).toBeInTheDocument();
    expect(within(details).getByText('Параллельный мажор')).toBeInTheDocument();
    expect(
      within(details).getByText('F#', { selector: 'dd' }),
    ).toBeInTheDocument();
    expect(
      within(details).getByRole('article', { name: 'i–VI–III–VII' }),
    ).toHaveTextContent('D#m–B–F#–C#');
    expect(
      within(details).getByRole('list', { name: 'Диатонические аккорды' }),
    ).not.toHaveTextContent(/Gb|Ebm|Abm|Cb/);

    let step = screen.getByRole('region', { name: 'Шаг по кругу' });
    expect(step).toHaveTextContent(
      'Следующая тональность: A#m (7 диезов; на круге — Bbm, энгармоническая замена)',
    );

    const spelling = screen.getByRole('group', {
      name: 'Написание тональности',
    });
    expect(
      within(spelling).getByRole('button', { name: 'F#' }),
    ).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(within(spelling).getByRole('button', { name: 'Gb' }));

    details = screen.getByRole('region', { name: 'Тональность Ebm' });
    expect(within(details).getByText('6 бемолей')).toBeInTheDocument();
    expect(
      within(details).getByText('Gb', { selector: 'dd' }),
    ).toBeInTheDocument();
    expect(
      within(details).getByRole('article', { name: 'i–VI–III–VII' }),
    ).toHaveTextContent('Ebm–Cb–Gb–Db');
    expect(
      minorSlice('Eb минор (Ebm), параллельный мажор Gb'),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      minorSlice('Eb минор (Ebm), параллельный мажор Gb'),
    ).toHaveAccessibleName(
      'Eb минор (Ebm), параллельный мажор Gb, ступень i (Ebm)',
    );

    step = screen.getByRole('region', { name: 'Шаг по кругу' });
    expect(step).toHaveTextContent('Следующая тональность: Bbm (5 бемолей)');
  });

  it('keeps F# major step explanations accurate on the enharmonic boundary', () => {
    renderCircle();

    fireEvent.click(majorSlice('F#', 'D#m'));
    let step = screen.getByRole('region', { name: 'Шаг по кругу' });
    expect(step).toHaveTextContent(
      'Следующая тональность: C# (7 диезов; на круге — Db, энгармоническая замена)',
    );

    const spelling = screen.getByRole('group', {
      name: 'Написание тональности',
    });
    fireEvent.click(within(spelling).getByRole('button', { name: 'Gb' }));
    step = screen.getByRole('region', { name: 'Шаг по кругу' });
    expect(step).toHaveTextContent('Следующая тональность: Db (5 бемолей)');
    expect(step).not.toHaveTextContent(/энгармоническая замена/);
  });

  it('keeps the current key selected when its active slice is clicked again', () => {
    const { onSelectKey } = renderCircle();

    fireEvent.click(majorSlice('C', 'Am'));
    expect(onSelectKey).toHaveBeenLastCalledWith(parseNote('C'), 'major');
    expect(
      screen.getByRole('region', { name: 'Тональность C' }),
    ).toBeInTheDocument();

    fireEvent.click(minorSlice('A минор (Am), параллельный мажор C'));
    fireEvent.click(minorSlice('A минор (Am), параллельный мажор C'));
    expect(onSelectKey).toHaveBeenLastCalledWith(parseNote('A'), 'minor');
    expect(
      screen.getByRole('region', { name: 'Тональность Am' }),
    ).toBeInTheDocument();
  });

  it('toggles the circle direction and updates major step and order', () => {
    renderCircle();

    const direction = screen.getByRole('group', {
      name: 'Направление движения по кругу',
    });
    const clockwise = within(direction).getByRole('button', {
      name: 'По часовой — квинты вверх',
    });
    const counterclockwise = within(direction).getByRole('button', {
      name: 'Против часовой — кварты вверх',
    });

    expect(clockwise).toHaveAttribute('aria-pressed', 'true');
    expect(counterclockwise).toHaveAttribute('aria-pressed', 'false');

    let step = screen.getByRole('region', { name: 'Шаг по кругу' });
    expect(step).toHaveTextContent('доминанта (V)');
    expect(step).toHaveTextContent('Следующая тональность: G (1 диез)');

    let order = screen.getByRole('region', { name: 'Порядок по кругу' });
    expect(order).toHaveTextContent('C → G → D → A → E → B → F#');

    fireEvent.click(counterclockwise);

    expect(counterclockwise).toHaveAttribute('aria-pressed', 'true');
    step = screen.getByRole('region', { name: 'Шаг по кругу' });
    expect(step).toHaveTextContent('субдоминанта (IV)');
    expect(step).toHaveTextContent('Следующая тональность: F (1 бемоль)');

    order = screen.getByRole('region', { name: 'Порядок по кругу' });
    expect(order).toHaveTextContent('C → F → Bb → Eb → Ab → Db');
  });

  it('supports keyboard navigation across both rings', () => {
    const { onSelectKey } = renderCircle();

    const cMajor = majorSlice('C', 'Am');
    const cMinor = minorSlice('A минор (Am), параллельный мажор C');
    expect(cMajor).toHaveAttribute('tabindex', '0');
    expect(cMinor).toHaveAttribute('tabindex', '-1');

    fireEvent.keyDown(cMajor, { key: 'ArrowRight' });
    expect(onSelectKey).toHaveBeenLastCalledWith(parseNote('G'), 'major');
    const gMajor = majorSlice('G', 'Em');
    expect(gMajor).toHaveAttribute('tabindex', '0');
    expect(document.activeElement).toBe(gMajor);

    fireEvent.keyDown(gMajor, { key: 'ArrowLeft' });
    expect(onSelectKey).toHaveBeenLastCalledWith(parseNote('C'), 'major');

    const cMajorAgain = majorSlice('C', 'Am');
    fireEvent.keyDown(cMajorAgain, { key: 'ArrowDown' });
    expect(onSelectKey).toHaveBeenLastCalledWith(parseNote('A'), 'minor');
    const aMinor = minorSlice('A минор (Am), параллельный мажор C');
    expect(aMinor).toHaveAttribute('tabindex', '0');
    expect(document.activeElement).toBe(aMinor);

    const callsAfterMinorSelect = onSelectKey.mock.calls.length;
    fireEvent.keyDown(aMinor, { key: 'ArrowDown' });
    expect(onSelectKey.mock.calls.length).toBe(callsAfterMinorSelect);

    fireEvent.keyDown(aMinor, { key: 'ArrowUp' });
    expect(onSelectKey).toHaveBeenLastCalledWith(parseNote('C'), 'major');
    const cMajorForUp = majorSlice('C', 'Am');
    expect(document.activeElement).toBe(cMajorForUp);

    const callsBeforeUnhandledUp = onSelectKey.mock.calls.length;
    fireEvent.keyDown(cMajorForUp, { key: 'ArrowUp' });
    expect(onSelectKey.mock.calls.length).toBe(callsBeforeUnhandledUp);

    fireEvent.keyDown(cMajorForUp, { key: 'ArrowLeft' });
    expect(onSelectKey).toHaveBeenLastCalledWith(parseNote('F'), 'major');
    const fMajor = majorSlice('F', 'Dm');
    fireEvent.keyDown(fMajor, { key: 'Home' });
    expect(onSelectKey).toHaveBeenLastCalledWith(parseNote('C'), 'major');

    const cMajorForEnd = majorSlice('C', 'Am');
    fireEvent.keyDown(cMajorForEnd, { key: 'End' });
    expect(onSelectKey).toHaveBeenLastCalledWith(parseNote('F'), 'major');

    const fSelected = majorSlice('F', 'Dm');
    const callsBeforeActivation = onSelectKey.mock.calls.length;
    fireEvent.keyDown(fSelected, { key: 'Enter' });
    fireEvent.keyDown(fSelected, { key: ' ' });
    fireEvent.keyDown(fSelected, { key: 'a' });
    expect(onSelectKey.mock.calls.length).toBe(callsBeforeActivation + 2);
  });

  it('normalizes mode-only spellings to circle keys without mixing enharmonics', () => {
    const first = renderCircle('A#');
    expect(
      screen.getByRole('region', { name: 'Тональность Bb' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('region', { name: 'Тональность A#' }),
    ).not.toBeInTheDocument();
    const progressions = screen.getByRole('region', {
      name: 'Типовые прогрессии',
    });
    const firstProgression = within(progressions).getByRole('article', {
      name: 'I–V–vi–IV',
    });
    expect(within(firstProgression).getByText('Bb–F–Gm–Eb')).toBeInTheDocument();
    expect(progressions).not.toHaveTextContent(/A#|E#|D#/);
    first.unmount();

    renderCircle('C#');
    expect(
      screen.getByRole('region', { name: 'Тональность Db' }),
    ).toBeInTheDocument();
  });

  it('normalizes mode-only minor spellings to the inner ring without mixing enharmonics', () => {
    renderCircle('A#', 'minor');

    const details = screen.getByRole('region', { name: 'Тональность Bbm' });
    expect(within(details).getByText('5 бемолей')).toBeInTheDocument();
    expect(
      within(details).getByRole('article', { name: 'i–VI–III–VII' }),
    ).toHaveTextContent('Bbm–Gb–Db–Ab');
    expect(details).not.toHaveTextContent(/A#/);
    expect(
      minorSlice('Bb минор (Bbm), параллельный мажор Db'),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('passes the selected key, quality and base scale to modes and fretboard', () => {
    const { onOpenSection } = renderCircle();

    fireEvent.click(screen.getByRole('button', { name: 'Открыть лады' }));
    expect(onOpenSection).toHaveBeenLastCalledWith(
      'modes',
      parseNote('C'),
      'ionian',
    );

    fireEvent.click(majorSlice('F#', 'D#m'));
    const spelling = screen.getByRole('group', {
      name: 'Написание тональности',
    });
    fireEvent.click(within(spelling).getByRole('button', { name: 'Gb' }));
    fireEvent.click(screen.getByRole('button', { name: 'Открыть гриф' }));
    expect(onOpenSection).toHaveBeenLastCalledWith(
      'fretboard',
      parseNote('Gb'),
      'ionian',
    );

    fireEvent.click(minorSlice('A минор (Am), параллельный мажор C'));
    fireEvent.click(screen.getByRole('button', { name: 'Открыть лады' }));
    expect(onOpenSection).toHaveBeenLastCalledWith(
      'modes',
      parseNote('A'),
      'aeolian',
    );

    fireEvent.click(
      minorSlice('D# минор (D#m), параллельный мажор F#'),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Открыть гриф' }));
    expect(onOpenSection).toHaveBeenLastCalledWith(
      'fretboard',
      parseNote('D#'),
      'aeolian',
    );

    // Keep formatNote imported for readable failure messages of tonic checks.
    expect(
      formatNote(
        onOpenSection.mock.calls.at(-1)?.[1] as SpelledNote,
      ),
    ).toBe('D#');
  });
});
