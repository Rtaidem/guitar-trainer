import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { formatNote, parseNote, type SpelledNote } from '../../domain/music';
import { CircleScreen } from './CircleScreen';

function renderCircle(initial = 'C') {
  const onOpenSection = vi.fn();
  const onSelectTonic = vi.fn();

  function Harness() {
    const [tonic, setTonic] = useState<SpelledNote>(() => parseNote(initial));
    return (
      <CircleScreen
        selectedTonic={tonic}
        onSelectTonic={(next) => {
          onSelectTonic(next);
          setTonic(next);
        }}
        onOpenSection={onOpenSection}
      />
    );
  }

  const view = render(<Harness />);
  return { onOpenSection, onSelectTonic, unmount: view.unmount };
}

function sectorName(major: string, minor: string): string {
  return `${major} мажор, относительный минор ${minor}`;
}

describe('CircleScreen', () => {
  it('renders the 12 sectors, details, diatonic chords and progressions for C', () => {
    renderCircle();

    expect(
      screen.getByRole('heading', { level: 1, name: 'Круг' }),
    ).toBeInTheDocument();

    const circle = screen.getByRole('group', { name: 'Квинтовый круг' });
    expect(within(circle).getAllByRole('button')).toHaveLength(12);
    for (const name of [
      sectorName('C', 'Am'),
      sectorName('G', 'Em'),
      sectorName('D', 'Bm'),
      sectorName('A', 'F#m'),
      sectorName('E', 'C#m'),
      sectorName('B', 'G#m'),
      sectorName('F#', 'D#m'),
      sectorName('Db', 'Bbm'),
      sectorName('Ab', 'Fm'),
      sectorName('Eb', 'Cm'),
      sectorName('Bb', 'Gm'),
      sectorName('F', 'Dm'),
    ]) {
      expect(screen.getByRole('button', { name })).toBeInTheDocument();
    }

    const selectedSector = screen.getByRole('button', {
      name: sectorName('C', 'Am'),
    });
    expect(selectedSector).toHaveAttribute('aria-pressed', 'true');

    const details = screen.getByRole('region', { name: 'Тональность C' });
    expect(within(details).getByText('без знаков')).toBeInTheDocument();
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

    const diatonic = within(details).getByRole('list', {
      name: 'Диатонические аккорды',
    });
    for (const chord of ['C', 'Dm', 'Em', 'F', 'G', 'Am', 'Bdim']) {
      expect(within(diatonic).getByText(chord)).toBeInTheDocument();
    }

    const progressions = within(details).getByRole('region', {
      name: 'Типовые прогрессии',
    });
    expect(
      within(progressions).getAllByRole('article'),
    ).toHaveLength(4);
    const first = within(progressions).getByRole('article', {
      name: 'I–V–vi–IV',
    });
    expect(within(first).getByText('C–G–Am–F')).toBeInTheDocument();
  });

  it('selects another key by click and updates the details', () => {
    const { onSelectTonic } = renderCircle();

    fireEvent.click(
      screen.getByRole('button', { name: sectorName('G', 'Em') }),
    );

    expect(onSelectTonic).toHaveBeenCalledWith(parseNote('G'));
    expect(
      screen.getByRole('button', { name: sectorName('G', 'Em') }),
    ).toHaveAttribute('aria-pressed', 'true');

    const details = screen.getByRole('region', { name: 'Тональность G' });
    expect(within(details).getByText('1 диез')).toBeInTheDocument();
    expect(
      within(details).getByText('Em', { selector: 'dd' }),
    ).toBeInTheDocument();

    const degrees = within(details).getByRole('list', {
      name: 'Главные ступени тональности',
    });
    expect(within(degrees).getByText('G')).toBeInTheDocument();
    expect(within(degrees).getByText('C')).toBeInTheDocument();
    expect(within(degrees).getByText('D')).toBeInTheDocument();
    expect(within(degrees).getByText('Em')).toBeInTheDocument();

    const diatonic = within(details).getByRole('list', {
      name: 'Диатонические аккорды',
    });
    for (const chord of ['G', 'Am', 'Bm', 'C', 'D', 'Em', 'F#dim']) {
      expect(within(diatonic).getByText(chord)).toBeInTheDocument();
    }

    const first = within(details).getByRole('article', {
      name: 'I–V–vi–IV',
    });
    expect(within(first).getByText('G–D–Em–C')).toBeInTheDocument();
  });

  it('switches F# and Gb without mixing enharmonic spellings', () => {
    renderCircle();

    fireEvent.click(
      screen.getByRole('button', { name: sectorName('F#', 'D#m') }),
    );

    let details = screen.getByRole('region', { name: 'Тональность F#' });
    expect(within(details).getByText('6 диезов')).toBeInTheDocument();
    expect(
      within(details).getByText('D#m', { selector: 'dd' }),
    ).toBeInTheDocument();
    expect(
      within(details).getByRole('list', { name: 'Главные ступени тональности' }),
    ).not.toHaveTextContent(/Gb/);
    expect(
      within(details).getByRole('list', { name: 'Диатонические аккорды' }),
    ).not.toHaveTextContent(/Gb/);
    expect(
      within(details).getByRole('region', { name: 'Типовые прогрессии' }),
    ).not.toHaveTextContent(/Gb/);
    expect(
      within(details).getByRole('article', { name: 'I–V–vi–IV' }),
    ).toHaveTextContent('F#–C#–D#m–B');

    const spelling = screen.getByRole('group', {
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
    expect(
      screen.getByRole('button', { name: sectorName('Gb', 'Ebm') }),
    ).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(within(spelling).getByRole('button', { name: 'F#' }));
    expect(
      screen.getByRole('region', { name: 'Тональность F#' }),
    ).toBeInTheDocument();
  });

  it('explains circle steps accurately on the enharmonic boundary', () => {
    renderCircle();

    fireEvent.click(
      screen.getByRole('button', { name: sectorName('F#', 'D#m') }),
    );
    let step = screen.getByRole('region', { name: 'Шаг по кругу' });
    expect(step).toHaveTextContent(
      'Следующая тональность: C# (7 диезов; на круге — Db, энгармоническая замена)',
    );

    const spelling = screen.getByRole('group', {
      name: 'Написание тональности',
    });
    fireEvent.click(within(spelling).getByRole('button', { name: 'Gb' }));
    step = screen.getByRole('region', { name: 'Шаг по кругу' });
    expect(step).toHaveTextContent(
      'Следующая тональность: Db (5 бемолей)',
    );
    expect(step).not.toHaveTextContent(/энгармоническая замена/);
  });

  it('keeps the current key selected when its active sector is clicked again', () => {
    const { onSelectTonic } = renderCircle();

    fireEvent.click(
      screen.getByRole('button', { name: sectorName('C', 'Am') }),
    );

    expect(onSelectTonic).toHaveBeenCalledWith(parseNote('C'));
    expect(
      screen.getByRole('region', { name: 'Тональность C' }),
    ).toBeInTheDocument();
  });

  it('toggles the circle direction and updates the step and order', () => {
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
    expect(step).toHaveTextContent('По часовой стрелке');
    expect(step).toHaveTextContent('доминанта (V)');
    expect(step).toHaveTextContent('Следующая тональность: G (1 диез)');

    let order = screen.getByRole('region', { name: 'Порядок по кругу' });
    expect(order).toHaveTextContent('C → G → D → A → E → B → F#');

    fireEvent.click(counterclockwise);

    expect(counterclockwise).toHaveAttribute('aria-pressed', 'true');
    expect(clockwise).toHaveAttribute('aria-pressed', 'false');
    step = screen.getByRole('region', { name: 'Шаг по кругу' });
    expect(step).toHaveTextContent('Против часовой стрелки');
    expect(step).toHaveTextContent('субдоминанта (IV)');
    expect(step).toHaveTextContent('Следующая тональность: F (1 бемоль)');

    order = screen.getByRole('region', { name: 'Порядок по кругу' });
    expect(order).toHaveTextContent('C → F → Bb → Eb → Ab → Db');
  });

  it('supports keyboard navigation and activation of the circle sectors', () => {
    const { onSelectTonic } = renderCircle();

    const cSector = screen.getByRole('button', { name: sectorName('C', 'Am') });
    const gSector = screen.getByRole('button', { name: sectorName('G', 'Em') });
    expect(cSector).toHaveAttribute('tabindex', '0');
    expect(gSector).toHaveAttribute('tabindex', '-1');

    fireEvent.keyDown(cSector, { key: 'ArrowRight' });
    expect(onSelectTonic).toHaveBeenLastCalledWith(parseNote('G'));
    const selectedG = screen.getByRole('button', { name: sectorName('G', 'Em') });
    expect(selectedG).toHaveAttribute('tabindex', '0');
    expect(document.activeElement).toBe(selectedG);

    fireEvent.keyDown(selectedG, { key: 'ArrowLeft' });
    expect(onSelectTonic).toHaveBeenLastCalledWith(parseNote('C'));

    fireEvent.keyDown(
      screen.getByRole('button', { name: sectorName('C', 'Am') }),
      { key: 'ArrowLeft' },
    );
    expect(
      formatNote(onSelectTonic.mock.calls.at(-1)?.[0] as SpelledNote),
    ).toBe('F');

    const fSector = screen.getByRole('button', { name: sectorName('F', 'Dm') });
    fireEvent.keyDown(fSector, { key: 'Home' });
    expect(onSelectTonic).toHaveBeenLastCalledWith(parseNote('C'));

    fireEvent.keyDown(
      screen.getByRole('button', { name: sectorName('C', 'Am') }),
      { key: 'End' },
    );
    expect(onSelectTonic).toHaveBeenLastCalledWith(parseNote('F'));

    const callsBeforeActivation = onSelectTonic.mock.calls.length;
    const fSelected = screen.getByRole('button', { name: sectorName('F', 'Dm') });
    fireEvent.keyDown(fSelected, { key: 'Enter' });
    fireEvent.keyDown(fSelected, { key: ' ' });
    fireEvent.keyDown(fSelected, { key: 'a' });
    expect(onSelectTonic.mock.calls.length).toBe(callsBeforeActivation + 2);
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

  it('passes the selected spelling to the modes and fretboard sections', () => {
    const { onOpenSection } = renderCircle();

    fireEvent.click(screen.getByRole('button', { name: 'Открыть лады' }));
    expect(onOpenSection).toHaveBeenLastCalledWith('modes', parseNote('C'));

    fireEvent.click(
      screen.getByRole('button', { name: sectorName('F#', 'D#m') }),
    );
    const spelling = screen.getByRole('group', {
      name: 'Написание тональности',
    });
    fireEvent.click(within(spelling).getByRole('button', { name: 'Gb' }));

    fireEvent.click(screen.getByRole('button', { name: 'Открыть гриф' }));
    expect(onOpenSection).toHaveBeenLastCalledWith(
      'fretboard',
      parseNote('Gb'),
    );
  });
});
