import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  SCALE_IDS,
  chooseScaleTonic,
  formatNote,
  getFretboard,
  parseNote,
  type PitchClass,
} from '../domain/music';
import {
  getFingeringsForScale,
  resolveFingering,
} from '../content';
import {
  FretboardDiagram,
  type FretboardCellRef,
} from './FretboardDiagram';

function getCell(
  container: HTMLElement,
  stringNumber: number,
  fret: number,
): HTMLElement {
  const cell = container.querySelector<HTMLElement>(
    `[data-fretboard-cell][data-string="${stringNumber}"][data-fret="${fret}"]`,
  );
  if (!cell) {
    throw new Error(`Missing cell for string ${stringNumber}, fret ${fret}`);
  }
  return cell;
}

const PITCH_CLASSES: readonly PitchClass[] = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
];

describe('FretboardDiagram', () => {
  it('renders six strings and sixteen positions each (96 cells) with tuning and fret labels', () => {
    const board = getFretboard(parseNote('C'), 'ionian');
    const { container } = render(
      <FretboardDiagram fretboard={board} variant="compact" />,
    );

    expect(screen.getByRole('group', { name: 'Гриф: C' })).toBeInTheDocument();
    expect(
      container.querySelectorAll('[data-fretboard-cell]'),
    ).toHaveLength(96);

    const stringLabels = Array.from(
      container.querySelectorAll('.fretboard__string-label'),
    ).map((element) => element.textContent);
    expect(stringLabels).toEqual([
      '1 · E',
      '2 · B',
      '3 · G',
      '4 · D',
      '5 · A',
      '6 · E',
    ]);

    const fretNumbers = Array.from(
      container.querySelectorAll('.fretboard__fret'),
    ).map((element) => element.textContent);
    expect(fretNumbers).toEqual([
      '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12',
      '13', '14', '15',
    ]);

    for (const stringNumber of [1, 2, 3, 4, 5, 6]) {
      for (let fret = 0; fret <= 15; fret += 1) {
        expect(getCell(container, stringNumber, fret)).toBeInTheDocument();
      }
    }
  });

  it('highlights scale notes and shows note or degree labels with correct spelling', () => {
    const board = getFretboard(parseNote('C'), 'dorian');
    const { container, rerender } = render(
      <FretboardDiagram fretboard={board} labelMode="note" />,
    );

    const expectedActive = board.positions.filter(
      (position) => position.inScale,
    );
    const activeCells = container.querySelectorAll(
      '[data-fretboard-cell][data-active="true"]',
    );
    expect(activeCells).toHaveLength(expectedActive.length);

    const lowEC = getCell(container, 6, 8);
    expect(lowEC).toHaveTextContent('C');
    expect(lowEC).toHaveAttribute('data-active', 'true');
    expect(lowEC).toHaveAttribute('data-tonic', 'true');
    expect(lowEC).toHaveAttribute('data-degree', '1');

    const lowEEb = getCell(container, 6, 11);
    expect(lowEEb).toHaveTextContent('Eb');
    expect(lowEEb).toHaveAttribute('data-active', 'true');
    expect(lowEEb).toHaveAttribute('data-tonic', 'false');
    expect(lowEEb).toHaveAttribute('data-degree', 'b3');

    const lowEOut = getCell(container, 6, 2);
    expect(lowEOut).toHaveTextContent('');
    expect(lowEOut).toHaveAttribute('data-active', 'false');
    expect(lowEOut).not.toHaveClass('fretboard__cell--active');

    rerender(<FretboardDiagram fretboard={board} labelMode="degree" />);
    expect(getCell(container, 6, 8)).toHaveTextContent('1');
    expect(getCell(container, 6, 11)).toHaveTextContent('b3');
    expect(getCell(container, 6, 1)).toHaveTextContent('4');
    expect(getCell(container, 6, 2)).toHaveTextContent('');
  });

  it('marks the tonic with both a distinct shape marker and an accessible name', () => {
    const board = getFretboard(parseNote('C'), 'dorian');
    const { container } = render(
      <FretboardDiagram fretboard={board} variant="full" interactive />,
    );

    const tonicCells = Array.from(
      container.querySelectorAll<HTMLElement>(
        '[data-fretboard-cell][data-tonic="true"]',
      ),
    );
    expect(tonicCells.length).toBeGreaterThan(0);

    for (const cell of tonicCells) {
      expect(cell).toHaveClass('fretboard__cell--tonic');
      expect(cell.querySelector('.fretboard__tonic-mark')).not.toBeNull();
      expect(cell.getAttribute('aria-label')).toContain('тоника');
      expect(cell.getAttribute('aria-label')).toContain('ступень 1');
    }

    const nonTonicActive = Array.from(
      container.querySelectorAll<HTMLElement>(
        '[data-fretboard-cell][data-active="true"][data-tonic="false"]',
      ),
    );
    expect(nonTonicActive.length).toBeGreaterThan(0);
    for (const cell of nonTonicActive) {
      expect(cell).not.toHaveClass('fretboard__cell--tonic');
      expect(cell.querySelector('.fretboard__tonic-mark')).toBeNull();
      expect(cell.getAttribute('aria-label')).not.toContain('тоника');
    }
  });

  it('uses resolved fingering cells in compact mode and keeps all frets within 0-15', () => {
    const pattern = getFingeringsForScale('dorian')[0];
    const tonic = parseNote('C');
    const resolved = resolveFingering(pattern, tonic);
    const board = getFretboard(tonic, 'dorian');

    const { container } = render(
      <FretboardDiagram
        fretboard={board}
        variant="compact"
        cells={resolved.cells}
        ariaLabel="Аппликатура: C дорийский"
      />,
    );

    expect(
      screen.getByRole('group', { name: 'Аппликатура: C дорийский' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(
      container.querySelectorAll('[data-fretboard-cell]'),
    ).toHaveLength(96);

    const activeCells = Array.from(
      container.querySelectorAll<HTMLElement>(
        '[data-fretboard-cell][data-active="true"]',
      ),
    );
    expect(activeCells).toHaveLength(resolved.cells.length);

    for (const cell of activeCells) {
      const stringNumber = Number(cell.dataset.string);
      const fret = Number(cell.dataset.fret);
      expect(fret).toBeGreaterThanOrEqual(0);
      expect(fret).toBeLessThanOrEqual(15);
      const source = resolved.cells.find(
        (item) => item.string === stringNumber && item.fret === fret,
      );
      expect(source).toBeDefined();
      expect(cell).toHaveTextContent(source?.noteName ?? '');
      expect(cell).toHaveAttribute('data-degree', source?.degree);
      expect(cell).toHaveAttribute(
        'data-tonic',
        source?.isTonic ? 'true' : 'false',
      );
      if (source?.isTonic) {
        expect(cell.querySelector('.fretboard__tonic-mark')).not.toBeNull();
      } else {
        expect(cell.querySelector('.fretboard__tonic-mark')).toBeNull();
      }
    }

    const tonicC = getCell(container, 6, 8);
    expect(tonicC).toHaveTextContent('C');
    expect(tonicC).toHaveAttribute('data-tonic', 'true');
  });

  it('keeps F# and Gb spellings distinct on the fretboard', () => {
    const fSharp = getFretboard(parseNote('F#'), 'ionian');
    const gFlat = getFretboard(parseNote('Gb'), 'ionian');

    const { container, rerender } = render(
      <FretboardDiagram fretboard={fSharp} labelMode="note" />,
    );
    expect(getCell(container, 2, 0)).toHaveTextContent('B');
    expect(getCell(container, 2, 0)).toHaveAttribute('data-active', 'true');
    expect(getCell(container, 6, 2)).toHaveTextContent('F#');
    expect(getCell(container, 6, 2)).toHaveAttribute('data-tonic', 'true');
    expect(container.textContent).not.toMatch(/##|bb/);

    rerender(<FretboardDiagram fretboard={gFlat} labelMode="note" />);
    expect(getCell(container, 2, 0)).toHaveTextContent('Cb');
    expect(getCell(container, 2, 0)).toHaveAttribute('data-degree', '4');
    expect(getCell(container, 6, 2)).toHaveTextContent('Gb');
    expect(getCell(container, 6, 2)).toHaveAttribute('data-tonic', 'true');
    expect(getCell(container, 2, 0)).toHaveAttribute('data-tonic', 'false');
    expect(container.textContent).not.toMatch(/##|bb/);
  });

  it('supports roving tabindex, arrow keys, Home/End, Enter/Space and click in full mode', () => {
    const board = getFretboard(parseNote('C'), 'ionian');
    const onSelectPosition = vi.fn();
    const { container } = render(
      <FretboardDiagram
        fretboard={board}
        variant="full"
        interactive
        onSelectPosition={onSelectPosition}
      />,
    );

    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(96);
    expect(buttons.filter((button) => button.tabIndex === 0)).toHaveLength(1);

    const initial = getCell(container, 1, 0);
    expect(initial.tabIndex).toBe(0);
    expect(document.activeElement).not.toBe(initial);
    initial.focus();
    expect(document.activeElement).toBe(initial);

    fireEvent.keyDown(initial, { key: 'ArrowRight' });
    const nextFret = getCell(container, 1, 1);
    expect(document.activeElement).toBe(nextFret);
    expect(nextFret.tabIndex).toBe(0);
    expect(initial.tabIndex).toBe(-1);

    fireEvent.keyDown(nextFret, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(initial);

    fireEvent.keyDown(initial, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(initial);

    fireEvent.keyDown(initial, { key: 'ArrowDown' });
    const secondString = getCell(container, 2, 0);
    expect(document.activeElement).toBe(secondString);

    fireEvent.keyDown(secondString, { key: 'ArrowUp' });
    expect(document.activeElement).toBe(initial);

    fireEvent.keyDown(initial, { key: 'End' });
    const end = getCell(container, 1, 15);
    expect(document.activeElement).toBe(end);
    fireEvent.keyDown(end, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(end);

    fireEvent.keyDown(end, { key: 'Home' });
    expect(document.activeElement).toBe(initial);
    fireEvent.keyDown(initial, { key: 'ArrowUp' });
    expect(document.activeElement).toBe(initial);

    fireEvent.keyDown(initial, { key: 'Enter' });
    expect(onSelectPosition).toHaveBeenLastCalledWith(
      board.strings[5].positions[0],
    );

    const dString = getCell(container, 4, 0);
    fireEvent.keyDown(dString, { key: ' ' });
    expect(onSelectPosition).toHaveBeenLastCalledWith(
      board.strings[2].positions[0],
    );

    const tonicCell = getCell(container, 6, 8);
    fireEvent.click(tonicCell);
    expect(onSelectPosition).toHaveBeenLastCalledWith(
      board.strings[0].positions[8],
    );
  });

  it('marks the selected position and keeps it in the roving tab order', () => {
    const board = getFretboard(parseNote('C'), 'ionian');
    const selected: FretboardCellRef = { stringNumber: 6, fret: 8 };
    const { container, rerender } = render(
      <FretboardDiagram
        fretboard={board}
        variant="full"
        interactive
        selectedPosition={selected}
        onSelectPosition={() => undefined}
      />,
    );

    const selectedCell = getCell(container, 6, 8);
    expect(selectedCell).toHaveAttribute('aria-pressed', 'true');
    expect(selectedCell).toHaveAttribute('data-selected', 'true');
    expect(selectedCell.tabIndex).toBe(0);
    expect(getCell(container, 1, 0).tabIndex).toBe(-1);
    expect(selectedCell).toHaveClass('fretboard__cell--selected');

    rerender(
      <FretboardDiagram
        fretboard={board}
        variant="full"
        interactive
        selectedPosition={{ stringNumber: 5, fret: 0 }}
        onSelectPosition={() => undefined}
      />,
    );
    expect(getCell(container, 5, 0)).toHaveAttribute('aria-pressed', 'true');
    expect(getCell(container, 6, 8)).toHaveAttribute('aria-pressed', 'false');
    expect(getCell(container, 5, 0).tabIndex).toBe(0);
  });

  it('renders all 9 scales x 12 tonics with 96 positions and no double accidentals', () => {
    for (const scaleId of SCALE_IDS) {
      for (const pitchClass of PITCH_CLASSES) {
        const tonic = chooseScaleTonic(pitchClass, scaleId, 'sharp');
        const board = getFretboard(tonic, scaleId);
        const { container, unmount } = render(
          <FretboardDiagram fretboard={board} labelMode="note" />,
        );

        expect(
          container.querySelectorAll('[data-fretboard-cell]'),
        ).toHaveLength(96);
        expect(
          container.querySelectorAll(
            '[data-fretboard-cell][data-active="true"]',
          ).length,
        ).toBeGreaterThan(0);
        expect(
          container.querySelectorAll(
            '[data-fretboard-cell][data-tonic="true"]',
          ).length,
        ).toBeGreaterThan(0);
        expect(container.textContent).not.toMatch(/##|bb/);

        const activeLabels = Array.from(
          container.querySelectorAll<HTMLElement>(
            '[data-fretboard-cell][data-active="true"]',
          ),
        ).map((cell) => cell.textContent);
        expect(activeLabels.every((label) => (label ?? '').length > 0)).toBe(
          true,
        );
        if (scaleId === 'dorian' && pitchClass === 0) {
          expect(formatNote(tonic)).toBe('C');
        }

        unmount();
      }
    }
  });
});
