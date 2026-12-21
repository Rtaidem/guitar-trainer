import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  SCALE_IDS,
  chooseScaleTonic,
  formatNote,
  getFretboard,
  parseNote,
  type PitchClass,
  type ScaleId,
  type SpelledNote,
} from '../../domain/music';
import { FretboardScreen } from './FretboardScreen';

function renderFretboard(
  initialTonic = 'C',
  initialScale: ScaleId = 'ionian',
) {
  const onSelectTonic = vi.fn();
  const onSelectScale = vi.fn();

  function Harness() {
    const [tonic, setTonic] = useState<SpelledNote>(() =>
      parseNote(initialTonic),
    );
    const [scaleId, setScaleId] = useState<ScaleId>(initialScale);
    return (
      <FretboardScreen
        selectedTonic={tonic}
        selectedScaleId={scaleId}
        onSelectTonic={(next) => {
          onSelectTonic(next);
          setTonic(next);
        }}
        onSelectScale={(next) => {
          onSelectScale(next);
          setScaleId(next);
        }}
      />
    );
  }

  render(<Harness />);
  return { onSelectTonic, onSelectScale };
}

function getScaleGroup(): HTMLElement {
  return screen.getByRole('group', { name: 'Звукоряд' });
}

function getTonicGroup(): HTMLElement {
  return screen.getByRole('group', { name: 'Тоника' });
}

function clickScale(name: string): void {
  fireEvent.click(within(getScaleGroup()).getByRole('button', { name }));
}

function clickTonic(name: string): void {
  fireEvent.click(within(getTonicGroup()).getByRole('button', { name }));
}

function getDiagram(): HTMLElement {
  return screen.getByRole('group', { name: /^Гриф: / });
}

function getCell(
  container: HTMLElement,
  stringNumber: number,
  fret: number,
): HTMLButtonElement {
  const cell = container.querySelector<HTMLButtonElement>(
    `button[data-fretboard-cell][data-string="${stringNumber}"][data-fret="${fret}"]`,
  );
  if (!cell) {
    throw new Error(`Missing cell for string ${stringNumber}, fret ${fret}`);
  }
  return cell;
}

function getResetButton(): HTMLButtonElement {
  return screen.getByRole('button', { name: 'Сбросить подсветку' });
}

function activeLabels(diagram: HTMLElement): string[] {
  return Array.from(
    diagram.querySelectorAll<HTMLElement>(
      '[data-fretboard-cell][data-active="true"]',
    ),
  ).map((cell) => cell.textContent ?? '');
}

const PITCH_CLASSES: readonly PitchClass[] = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
];

describe('FretboardScreen', () => {
  it('renders 96 core positions for C Ionian with scale highlight, tonic shape and note/degree labels', () => {
    renderFretboard();

    expect(
      screen.getByRole('heading', { level: 1, name: 'Гриф' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'C · Ионийский' }),
    ).toBeInTheDocument();

    const diagram = getDiagram();
    expect(diagram).toHaveAccessibleName('Гриф: C, Ионийский');
    const buttons = within(diagram).getAllByRole('button');
    expect(buttons).toHaveLength(96);

    const board = getFretboard(parseNote('C'), 'ionian');
    for (const position of board.positions) {
      const cell = getCell(diagram, position.stringNumber, position.fret);
      expect(cell).toHaveAttribute(
        'data-active',
        position.inScale ? 'true' : 'false',
      );
      expect(cell).toHaveAttribute(
        'data-tonic',
        position.isTonic ? 'true' : 'false',
      );
      expect(cell).toHaveAttribute('aria-label', expect.stringContaining(formatNote(position.note)));
      expect(cell).toHaveAttribute(
        'aria-label',
        expect.stringContaining(
          position.fret === 0 ? 'открытая' : `лад ${position.fret}`,
        ),
      );
    }

    const tonicC = getCell(diagram, 6, 8);
    expect(tonicC).toHaveTextContent('C');
    expect(tonicC).toHaveAttribute('data-tonic', 'true');
    expect(tonicC).toHaveClass('fretboard__cell--tonic');
    expect(tonicC.querySelector('.fretboard__tonic-mark')).not.toBeNull();
    expect(tonicC.getAttribute('aria-label')).toContain('тоника');

    const nonTonicD = getCell(diagram, 6, 10);
    expect(nonTonicD).toHaveTextContent('D');
    expect(nonTonicD).toHaveAttribute('data-tonic', 'false');
    expect(nonTonicD).not.toHaveClass('fretboard__cell--tonic');
    expect(nonTonicD.querySelector('.fretboard__tonic-mark')).toBeNull();
    expect(nonTonicD.getAttribute('aria-label')).not.toContain('тоника');

    const labels = screen.getByRole('group', { name: 'Подписи на грифе' });
    expect(
      within(labels).getByRole('button', { name: 'Ноты' }),
    ).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(within(labels).getByRole('button', { name: 'Ступени' }));
    expect(
      within(labels).getByRole('button', { name: 'Ступени' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(getCell(diagram, 6, 8)).toHaveTextContent('1');
    expect(getCell(diagram, 6, 10)).toHaveTextContent('2');
    expect(getCell(diagram, 2, 0)).toHaveTextContent('7');
    expect(getCell(diagram, 6, 1)).toHaveTextContent('4');
    expect(getCell(diagram, 6, 2)).toHaveTextContent('');

    fireEvent.click(within(labels).getByRole('button', { name: 'Ноты' }));
    expect(getCell(diagram, 6, 8)).toHaveTextContent('C');
    expect(getCell(diagram, 2, 0)).toHaveTextContent('B');
  });

  it('selects a position by click, shows note and degree, and resets the highlight', () => {
    renderFretboard();

    const diagram = getDiagram();
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent(/Нажмите на лад/);
    expect(getResetButton()).toBeDisabled();

    const tonicC = getCell(diagram, 6, 8);
    fireEvent.click(tonicC);

    expect(tonicC).toHaveAttribute('aria-pressed', 'true');
    expect(tonicC).toHaveAttribute('data-selected', 'true');
    expect(tonicC).toHaveClass('fretboard__cell--selected');
    expect(status).toHaveTextContent('C — 1 ступень');
    expect(status).toHaveTextContent('Струна 6, лад 8');
    expect(status).toHaveTextContent('тоника');
    expect(getResetButton()).not.toBeDisabled();

    const outside = getCell(diagram, 6, 2);
    fireEvent.click(outside);
    expect(outside).toHaveAttribute('aria-pressed', 'true');
    expect(tonicC).toHaveAttribute('aria-pressed', 'false');
    expect(status).toHaveTextContent('F# — вне звукоряда');
    expect(status).toHaveTextContent('Струна 6, лад 2');
    expect(status).not.toHaveTextContent('тоника');

    const openString = getCell(diagram, 2, 0);
    fireEvent.click(openString);
    expect(status).toHaveTextContent('B — 7 ступень');
    expect(status).toHaveTextContent('Струна 2, открытая струна');

    fireEvent.click(getResetButton());
    expect(getResetButton()).toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent(/Нажмите на лад/);
    expect(openString).toHaveAttribute('aria-pressed', 'false');
    expect(outside).toHaveAttribute('aria-pressed', 'false');
  });

  it('supports roving tabindex, arrow keys and Enter/Space activation', () => {
    renderFretboard();

    const diagram = getDiagram();
    const buttons = within(diagram).getAllByRole('button');
    expect(buttons.filter((button) => button.tabIndex === 0)).toHaveLength(1);

    const initial = getCell(diagram, 1, 0);
    expect(initial.tabIndex).toBe(0);
    initial.focus();
    expect(document.activeElement).toBe(initial);

    fireEvent.keyDown(initial, { key: 'ArrowRight' });
    const next = getCell(diagram, 1, 1);
    expect(document.activeElement).toBe(next);
    expect(next.tabIndex).toBe(0);
    expect(initial.tabIndex).toBe(-1);

    fireEvent.keyDown(next, { key: 'ArrowDown' });
    const below = getCell(diagram, 2, 1);
    expect(document.activeElement).toBe(below);

    const tonicC = getCell(diagram, 6, 8);
    tonicC.focus();
    fireEvent.keyDown(tonicC, { key: 'Enter' });
    expect(screen.getByRole('status')).toHaveTextContent('C — 1 ступень');
    expect(tonicC).toHaveAttribute('aria-pressed', 'true');
    expect(tonicC.tabIndex).toBe(0);
    expect(initial.tabIndex).toBe(-1);

    fireEvent.keyDown(tonicC, { key: 'ArrowRight' });
    const cSharp = getCell(diagram, 6, 9);
    expect(document.activeElement).toBe(cSharp);
    fireEvent.keyDown(cSharp, { key: ' ' });
    expect(screen.getByRole('status')).toHaveTextContent(
      'C# — вне звукоряда',
    );
    expect(cSharp).toHaveAttribute('aria-pressed', 'true');
    expect(tonicC).toHaveAttribute('aria-pressed', 'false');

    cSharp.focus();
    fireEvent.keyDown(cSharp, { key: 'Home' });
    expect(document.activeElement).toBe(getCell(diagram, 6, 0));
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'End' });
    expect(document.activeElement).toBe(getCell(diagram, 6, 15));
  });

  it('changes scale and tonic on screen, updates the readout and normalizes spellings', () => {
    renderFretboard();

    const diagram = getDiagram();
    const status = screen.getByRole('status');

    const d = getCell(diagram, 6, 10);
    fireEvent.click(d);
    expect(status).toHaveTextContent('D — 2 ступень');

    clickScale('Дорийский');
    expect(
      screen.getByRole('heading', { level: 2, name: 'C · Дорийский' }),
    ).toBeInTheDocument();
    expect(diagram).toHaveAccessibleName('Гриф: C, Дорийский');
    expect(status).toHaveTextContent('D — 2 ступень');
    expect(getCell(diagram, 6, 11)).toHaveTextContent('Eb');
    expect(getCell(diagram, 6, 11)).toHaveAttribute('data-degree', 'b3');
    expect(getCell(diagram, 6, 11)).toHaveAttribute('data-active', 'true');

    clickTonic('D');
    expect(
      screen.getByRole('heading', { level: 2, name: 'D · Дорийский' }),
    ).toBeInTheDocument();
    expect(status).toHaveTextContent('D — 1 ступень');
    expect(status).toHaveTextContent('тоника');
    expect(getCell(diagram, 6, 10)).toHaveAttribute('data-tonic', 'true');
    expect(getCell(diagram, 6, 8)).toHaveTextContent('C');
    expect(getCell(diagram, 6, 8)).toHaveAttribute('data-degree', 'b7');
    expect(getCell(diagram, 6, 8)).toHaveAttribute('data-tonic', 'false');
    expect(getCell(diagram, 6, 5)).toHaveTextContent('A');
    expect(getCell(diagram, 6, 5)).toHaveAttribute('data-degree', '5');

    clickScale('Ионийский');
    clickTonic('F#');
    let spelling = screen.getByRole('group', { name: 'Написание тоники' });
    expect(
      within(spelling).getByRole('button', { name: 'F#' }),
    ).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(within(spelling).getByRole('button', { name: 'Gb' }));

    expect(
      screen.getByRole('heading', { level: 2, name: 'Gb · Ионийский' }),
    ).toBeInTheDocument();
    spelling = screen.getByRole('group', { name: 'Написание тоники' });
    expect(
      within(spelling).getByRole('button', { name: 'Gb' }),
    ).toHaveAttribute('aria-pressed', 'true');

    const gbDiagram = getDiagram();
    const gbOpenB = getCell(gbDiagram, 2, 0);
    expect(gbOpenB).toHaveTextContent('Cb');
    expect(gbOpenB).toHaveAttribute('data-degree', '4');
    expect(gbOpenB).toHaveAttribute('data-active', 'true');
    expect(activeLabels(gbDiagram)).toContain('Gb');
    expect(activeLabels(gbDiagram).join(' ')).not.toContain('F#');
    for (const label of activeLabels(gbDiagram)) {
      expect(label).not.toMatch(/##|bb/);
    }
  });

  it('normalizes a tonic that would need double accidentals when the scale changes', () => {
    const { onSelectScale, onSelectTonic } = renderFretboard('Db', 'ionian');

    expect(
      screen.getByRole('heading', { level: 2, name: 'Db · Ионийский' }),
    ).toBeInTheDocument();

    clickScale('Фригийский');
    expect(onSelectScale).toHaveBeenLastCalledWith('phrygian');
    expect(onSelectTonic).toHaveBeenLastCalledWith(parseNote('C#'));
    expect(
      screen.getByRole('heading', { level: 2, name: 'C# · Фригийский' }),
    ).toBeInTheDocument();

    const diagram = getDiagram();
    const cSharpTonic = getCell(diagram, 6, 9);
    expect(cSharpTonic).toHaveTextContent('C#');
    expect(cSharpTonic).toHaveAttribute('data-tonic', 'true');
    expect(cSharpTonic).toHaveAttribute('data-degree', '1');
    for (const label of activeLabels(diagram)) {
      expect(label).not.toMatch(/##|bb/);
    }
  });

  it('accepts explicit tonic and scale state from the circle and modes cards', () => {
    renderFretboard('Gb', 'lydian');

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Gb · Лидийский',
      }),
    ).toBeInTheDocument();
    expect(
      within(getScaleGroup()).getByRole('button', { name: 'Лидийский' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      within(getTonicGroup()).getByRole('button', { name: 'Gb' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.queryByRole('group', { name: 'Написание тоники' }),
    ).not.toBeInTheDocument();

    const diagram = getDiagram();
    expect(diagram).toHaveAccessibleName('Гриф: Gb, Лидийский');
    expect(getCell(diagram, 6, 2)).toHaveTextContent('Gb');
    expect(getCell(diagram, 6, 2)).toHaveAttribute('data-tonic', 'true');
    expect(getCell(diagram, 2, 1)).toHaveTextContent('C');
    expect(getCell(diagram, 2, 1)).toHaveAttribute('data-degree', '#4');
    expect(getCell(diagram, 2, 1)).toHaveAttribute('data-active', 'true');
    expect(getCell(diagram, 2, 1)).toHaveAttribute('data-tonic', 'false');
    for (const label of activeLabels(diagram)) {
      expect(label).not.toContain('F#');
      expect(label).not.toMatch(/##|bb/);
    }
  });

  it('renders all 9 scales x 12 pitch classes with 96 positions and tonic shape markers', () => {
    const onSelectTonic = vi.fn();
    const onSelectScale = vi.fn();
    const { rerender, container } = render(
      <FretboardScreen
        selectedTonic={parseNote('C')}
        selectedScaleId="ionian"
        onSelectTonic={onSelectTonic}
        onSelectScale={onSelectScale}
      />,
    );

    for (const scaleId of SCALE_IDS) {
      for (const pitchClass of PITCH_CLASSES) {
        const tonic = chooseScaleTonic(pitchClass, scaleId, 'sharp');
        rerender(
          <FretboardScreen
            selectedTonic={tonic}
            selectedScaleId={scaleId}
            onSelectTonic={onSelectTonic}
            onSelectScale={onSelectScale}
          />,
        );

        const diagram = getDiagram();
        expect(within(diagram).getAllByRole('button')).toHaveLength(96);
        const activeCells = Array.from(
          diagram.querySelectorAll<HTMLElement>(
            '[data-fretboard-cell][data-active="true"]',
          ),
        );
        expect(activeCells.length).toBeGreaterThan(0);
        const tonicCells = Array.from(
          diagram.querySelectorAll<HTMLElement>(
            '[data-fretboard-cell][data-tonic="true"]',
          ),
        );
        expect(tonicCells.length).toBeGreaterThan(0);
        for (const cell of tonicCells) {
          expect(cell.querySelector('.fretboard__tonic-mark')).not.toBeNull();
          expect(cell.getAttribute('aria-label')).toContain('тоника');
        }
        for (const cell of activeCells) {
          expect(cell.textContent ?? '').not.toMatch(/##|bb/);
        }
        expect(container.querySelectorAll('[data-tonic="true"]').length).toBe(
          tonicCells.length,
        );
      }
    }
  });
});
