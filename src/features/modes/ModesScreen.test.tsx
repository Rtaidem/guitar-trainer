import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { SCALE_CARDS } from '../../content';
import {
  SCALE_IDS,
  buildScale,
  chooseScaleTonic,
  formatNote,
  getScaleDefinition,
  parseNote,
  type PitchClass,
  type ScaleId,
  type SpelledNote,
} from '../../domain/music';
import { ModesScreen } from './ModesScreen';

function renderModes(initialTonic = 'C', initialScale: ScaleId = 'ionian') {
  const onOpenFretboard = vi.fn();
  const onSelectTonic = vi.fn();
  const onSelectScale = vi.fn();

  function Harness() {
    const [tonic, setTonic] = useState<SpelledNote>(() =>
      parseNote(initialTonic),
    );
    const [scaleId, setScaleId] = useState<ScaleId>(initialScale);
    return (
      <ModesScreen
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
        onOpenFretboard={onOpenFretboard}
      />
    );
  }

  render(<Harness />);
  return { onOpenFretboard, onSelectTonic, onSelectScale };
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

function getNotes(): { note: string; degree: string }[] {
  const list = screen.getByRole('list', { name: 'Ноты звукоряда' });
  return within(list)
    .getAllByRole('listitem')
    .map((item) => ({
      note: item.querySelector('strong')?.textContent ?? '',
      degree:
        item.querySelector('.scale-note__degree')?.textContent ?? '',
    }));
}

function getCard(): HTMLElement {
  return screen.getByRole('region', { name: /Ionian|Dorian|Phrygian|Lydian|Mixolydian|Aeolian|Locrian|pentatonic/i });
}

function getDiagram(name: string): HTMLElement {
  return screen.getByRole('group', { name });
}

function activeLabels(diagram: HTMLElement): string[] {
  return Array.from(
    diagram.querySelectorAll<HTMLElement>('[data-active="true"]'),
  ).map((cell) => cell.textContent ?? '');
}

function expectPrecedes(
  earlier: HTMLElement,
  later: HTMLElement,
  label: string,
): void {
  expect(
    Boolean(earlier.compareDocumentPosition(later) & Node.DOCUMENT_POSITION_FOLLOWING),
    label,
  ).toBe(true);
}

const PITCH_CLASSES: readonly PitchClass[] = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
];

describe('ModesScreen', () => {
  it('lists 9 scales and renders the C Ionian card with formula, notes, description and applications', () => {
    renderModes();

    expect(
      screen.getByRole('heading', { level: 1, name: 'Лады' }),
    ).toBeInTheDocument();

    const scaleButtons = within(getScaleGroup()).getAllByRole('button');
    expect(scaleButtons).toHaveLength(9);
    expect(scaleButtons.map((button) => button.textContent)).toEqual([
      'Ионийский',
      'Дорийский',
      'Фригийский',
      'Лидийский',
      'Миксолидийский',
      'Эолийский',
      'Локрийский',
      'Мажорная пентатоника',
      'Минорная пентатоника',
    ]);
    expect(
      within(getScaleGroup()).getByRole('button', { name: 'Ионийский' }),
    ).toHaveAttribute('aria-pressed', 'true');

    expect(
      screen.getByRole('heading', { level: 2, name: 'Ионийский (Ionian)' }),
    ).toBeInTheDocument();

    const formula = screen.getByRole('region', {
      name: 'Формула звукоряда',
    });
    expect(within(formula).getByText('1 2 3 4 5 6 7')).toBeInTheDocument();
    expect(
      within(formula).getByText('0–2–4–5–7–9–11'),
    ).toBeInTheDocument();

    const notes = getNotes();
    expect(notes.map((item) => item.note)).toEqual([
      'C', 'D', 'E', 'F', 'G', 'A', 'B',
    ]);
    expect(notes.map((item) => item.degree)).toEqual([
      '1', '2', '3', '4', '5', '6', '7',
    ]);

    const card = getCard();
    expect(
      within(card).getByText('Характерная ступень: 7'),
    ).toBeInTheDocument();
    expect(
      within(card).getByText(/Светлое, устойчивое мажорное звучание/),
    ).toBeInTheDocument();

    const applications = within(card).getByRole('region', {
      name: 'Применения',
    });
    expect(within(applications).getAllByRole('article')).toHaveLength(3);
    expect(
      within(applications).getByRole('article', { name: 'Каданс I–IV–V' }),
    ).toHaveTextContent('C–F–G');

    const fingering = within(card).getByRole('region', {
      name: 'Аппликатура',
    });
    expect(fingering).toHaveTextContent('Позиция 1: тоника на 6-й струне');
    expect(
      getDiagram('Аппликатура: Ионийский, тоника C'),
    ).toBeInTheDocument();

    const positions = within(fingering).getByRole('group', {
      name: 'Позиция аппликатуры',
    });
    expect(within(positions).getAllByRole('button')).toHaveLength(2);
    expect(
      within(positions).getByRole('button', { name: '6-я струна' }),
    ).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(
      within(positions).getByRole('button', { name: '5-я струна' }),
    );
    expect(
      within(positions).getByRole('button', { name: '5-я струна' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(fingering).toHaveTextContent('Позиция 2: тоника на 5-й струне');
    expect(fingering).toHaveTextContent('Лады 3–7');
    const positionDiagram = getDiagram('Аппликатура: Ионийский, тоника C');
    for (const [stringNumber, fret] of [
      [5, 3],
      [5, 5],
      [5, 7],
    ] as const) {
      expect(
        positionDiagram.querySelector(
          `[data-string="${stringNumber}"][data-fret="${fret}"][data-active="true"]`,
        ),
        `string ${stringNumber} fret ${fret}`,
      ).not.toBeNull();
    }
    expect(
      positionDiagram.querySelector(
        '[data-string="5"][data-fret="3"][data-tonic="true"]',
      ),
    ).not.toBeNull();
  });

  it('shows the fingering right after the scale and tonic pickers, before scale details', () => {
    renderModes();

    const scalePicker = getScaleGroup();
    const tonicPicker = getTonicGroup();
    const fingering = screen.getByRole('region', { name: 'Аппликатура' });
    const formula = screen.getByRole('region', { name: 'Формула звукоряда' });
    const contexts = screen.getByRole('region', {
      name: 'Два контекста получения',
    });
    const applications = screen.getByRole('region', { name: 'Применения' });
    const openButton = screen.getByRole('button', { name: 'Открыть на грифе' });

    expectPrecedes(scalePicker, fingering, 'Звукоряд before Аппликатура');
    expectPrecedes(tonicPicker, fingering, 'Тоника before Аппликатура');
    expectPrecedes(fingering, formula, 'Аппликатура before Формула');
    expectPrecedes(fingering, contexts, 'Аппликатура before Два контекста');
    expectPrecedes(fingering, applications, 'Аппликатура before Применения');
    expectPrecedes(fingering, openButton, 'Аппликатура before Открыть на грифе');
    expect(openButton.parentElement).toBe(fingering.parentElement);
    expect(fingering).toBeVisible();
    expect(
      getDiagram('Аппликатура: Ионийский, тоника C'),
    ).toBeInTheDocument();
  });

  it('switches tonic across pitch classes and shows spelling alternatives for all ties', () => {
    renderModes();

    expect(within(getTonicGroup()).getAllByRole('button')).toHaveLength(12);
    expect(
      screen.queryByRole('group', { name: 'Написание тоники' }),
    ).not.toBeInTheDocument();

    clickTonic('F#');
    expect(getNotes().map((item) => item.note)).toEqual([
      'F#', 'G#', 'A#', 'B', 'C#', 'D#', 'E#',
    ]);
    expect(
      within(getTonicGroup()).getByRole('button', { name: 'F#' }),
    ).toHaveAttribute('aria-pressed', 'true');

    let spelling = screen.getByRole('group', { name: 'Написание тоники' });
    const fSharpOption = within(spelling).getByRole('button', { name: 'F#' });
    const gFlatOption = within(spelling).getByRole('button', { name: 'Gb' });
    expect(fSharpOption).toHaveAttribute('aria-pressed', 'true');
    expect(gFlatOption).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(gFlatOption);
    expect(getNotes().map((item) => item.note)).toEqual([
      'Gb', 'Ab', 'Bb', 'Cb', 'Db', 'Eb', 'F',
    ]);
    spelling = screen.getByRole('group', { name: 'Написание тоники' });
    expect(
      within(spelling).getByRole('button', { name: 'Gb' }),
    ).toHaveAttribute('aria-pressed', 'true');
    const gbDiagram = getDiagram('Аппликатура: Ионийский, тоника Gb');
    expect(activeLabels(gbDiagram)).toContain('Gb');
    expect(activeLabels(gbDiagram)).toContain('Cb');
    expect(activeLabels(gbDiagram).join(' ')).not.toMatch(/F#/);

    clickTonic('D');
    expect(getNotes().map((item) => item.note)).toEqual([
      'D', 'E', 'F#', 'G', 'A', 'B', 'C#',
    ]);
    expect(
      screen.queryByRole('group', { name: 'Написание тоники' }),
    ).not.toBeInTheDocument();

    clickTonic('Db');
    expect(getNotes().map((item) => item.note)).toEqual([
      'Db', 'Eb', 'F', 'Gb', 'Ab', 'Bb', 'C',
    ]);

    clickScale('Миксолидийский');
    spelling = screen.getByRole('group', { name: 'Написание тоники' });
    expect(
      within(spelling).getByRole('button', { name: 'Db' }),
    ).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(within(spelling).getByRole('button', { name: 'C#' }));
    spelling = screen.getByRole('group', { name: 'Написание тоники' });
    expect(
      within(spelling).getByRole('button', { name: 'C#' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(getNotes().map((item) => item.note)).toEqual([
      'C#', 'D#', 'E#', 'F#', 'G#', 'A#', 'B',
    ]);
    fireEvent.click(within(spelling).getByRole('button', { name: 'Db' }));
    expect(getNotes().map((item) => item.note)).toEqual([
      'Db', 'Eb', 'F', 'Gb', 'Ab', 'Bb', 'Cb',
    ]);

    clickScale('Фригийский');
    clickTonic('A#');
    spelling = screen.getByRole('group', { name: 'Написание тоники' });
    expect(
      within(spelling).getByRole('button', { name: 'A#' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(getNotes().map((item) => item.note)).toEqual([
      'A#', 'B', 'C#', 'D#', 'E#', 'F#', 'G#',
    ]);
    fireEvent.click(within(spelling).getByRole('button', { name: 'Bb' }));
    expect(getNotes().map((item) => item.note)).toEqual([
      'Bb', 'Cb', 'Db', 'Eb', 'F', 'Gb', 'Ab',
    ]);
  });

  it('shows both ways to obtain a mode for C Dorian and D Dorian without mixing them', () => {
    renderModes();

    clickScale('Дорийский');

    expect(
      screen.getByRole('heading', { level: 2, name: 'Дорийский (Dorian)' }),
    ).toBeInTheDocument();
    const formula = screen.getByRole('region', {
      name: 'Формула звукоряда',
    });
    expect(within(formula).getByText('1 2 b3 4 5 6 b7')).toBeInTheDocument();
    expect(within(formula).getByText('0–2–3–5–7–9–10')).toBeInTheDocument();
    expect(getNotes()).toEqual([
      { note: 'C', degree: '1' },
      { note: 'D', degree: '2' },
      { note: 'Eb', degree: 'b3' },
      { note: 'F', degree: '4' },
      { note: 'G', degree: '5' },
      { note: 'A', degree: '6' },
      { note: 'Bb', degree: 'b7' },
    ]);
    const card = getCard();
    expect(
      within(card).getByText('Характерная ступень: 6'),
    ).toBeInTheDocument();

    let contexts = screen.getByRole('region', {
      name: 'Два контекста получения',
    });
    let sameTonic = within(contexts).getByRole('region', {
      name: 'От той же тоники',
    });
    expect(sameTonic).toHaveTextContent('C Ionian → C Dorian');
    expect(sameTonic).toHaveTextContent('b3');
    expect(sameTonic).toHaveTextContent('b7');
    expect(sameTonic).not.toHaveTextContent('Bb');
    expect(sameTonic).not.toHaveTextContent('родительск');

    let fromParent = within(contexts).getByRole('region', {
      name: 'От родительской мажорной гаммы',
    });
    expect(fromParent).toHaveTextContent('Bb Ionian → C Dorian');
    expect(fromParent).toHaveTextContent('C–D–Eb–F–G–A–Bb');
    expect(fromParent).toHaveTextContent('Ступень 2');
    expect(fromParent).not.toHaveTextContent('C Ionian');

    clickTonic('D');

    expect(getNotes().map((item) => item.note)).toEqual([
      'D', 'E', 'F', 'G', 'A', 'B', 'C',
    ]);
    contexts = screen.getByRole('region', {
      name: 'Два контекста получения',
    });
    sameTonic = within(contexts).getByRole('region', {
      name: 'От той же тоники',
    });
    expect(sameTonic).toHaveTextContent('D Ionian → D Dorian');
    expect(sameTonic).toHaveTextContent('b3');
    expect(sameTonic).toHaveTextContent('b7');
    expect(sameTonic).not.toHaveTextContent('C Ionian');

    fromParent = within(contexts).getByRole('region', {
      name: 'От родительской мажорной гаммы',
    });
    expect(fromParent).toHaveTextContent('C Ionian → D Dorian');
    expect(fromParent).toHaveTextContent('D–E–F–G–A–B–C');
    expect(fromParent).toHaveTextContent('Ступень 2');
  });

  it('renders pentatonic cards with five switchable boxes and notes in frets 0-15', () => {
    renderModes();
    clickScale('Мажорная пентатоника');

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Мажорная пентатоника (Major pentatonic)',
      }),
    ).toBeInTheDocument();
    const formula = screen.getByRole('region', {
      name: 'Формула звукоряда',
    });
    expect(within(formula).getByText('1 2 3 5 6')).toBeInTheDocument();
    expect(within(formula).getByText('0–2–4–7–9')).toBeInTheDocument();
    expect(getNotes().map((item) => item.note)).toEqual([
      'C', 'D', 'E', 'G', 'A',
    ]);

    const contexts = screen.getByRole('region', {
      name: 'Два контекста получения',
    });
    expect(
      within(contexts).getByRole('region', { name: 'От той же тоники' }),
    ).toHaveTextContent('C Ionian → C major pentatonic');
    expect(
      within(contexts).getByRole('region', {
        name: 'От родительской мажорной гаммы',
      }),
    ).toHaveTextContent(/не является ладом мажорной гаммы/);

    const fingering = screen.getByRole('region', { name: 'Аппликатура' });
    const boxes = within(fingering).getByRole('group', {
      name: 'Бокс аппликатуры',
    });
    expect(within(boxes).getAllByRole('button')).toHaveLength(5);

    const boxNames = [
      'Бокс 1: тоника на 6-й струне',
      'Бокс 2: тоника на 5-й струне',
      'Бокс 3: тоника на 4-й струне',
      'Бокс 4: тоника на 3-й струне',
      'Бокс 5: тоника на 2-й струне',
    ];
    const tonicPositions = [
      [6, 8],
      [5, 3],
      [4, 10],
      [3, 5],
      [2, 1],
    ] as const;

    for (let index = 0; index < boxNames.length; index += 1) {
      if (index > 0) {
        fireEvent.click(
          within(boxes).getByRole('button', { name: `Бокс ${index + 1}` }),
        );
      }
      expect(
        within(boxes).getByRole('button', { name: `Бокс ${index + 1}` }),
      ).toHaveAttribute('aria-pressed', 'true');
      expect(fingering).toHaveTextContent(boxNames[index]);

      const diagram = getDiagram(
        'Аппликатура: Мажорная пентатоника, тоника C',
      );
      const labels = activeLabels(diagram);
      expect(labels.length, `box ${index + 1} active notes`).toBeGreaterThanOrEqual(10);
      const [tonicString, tonicFret] = tonicPositions[index];
      expect(
        diagram.querySelector(
          `[data-string="${tonicString}"][data-fret="${tonicFret}"][data-tonic="true"]`,
        ),
        `box ${index + 1} tonic`,
      ).not.toBeNull();
      for (const cell of Array.from(
        diagram.querySelectorAll<HTMLElement>('[data-active="true"]'),
      )) {
        const fret = Number(cell.dataset.fret);
        expect(fret).toBeGreaterThanOrEqual(0);
        expect(fret).toBeLessThanOrEqual(15);
      }
    }

    clickScale('Минорная пентатоника');
    expect(getNotes().map((item) => item.note)).toEqual([
      'C', 'Eb', 'F', 'G', 'Bb',
    ]);
    const minorFingering = screen.getByRole('region', { name: 'Аппликатура' });
    const minorBoxes = within(minorFingering).getByRole('group', {
      name: 'Бокс аппликатуры',
    });
    expect(within(minorBoxes).getAllByRole('button')).toHaveLength(5);
    expect(minorFingering).toHaveTextContent('Бокс 1: тоника на 6-й струне');
    fireEvent.click(
      within(minorBoxes).getByRole('button', { name: 'Бокс 2' }),
    );
    expect(minorFingering).toHaveTextContent('Бокс 2: тоника на 5-й струне');
    const minorDiagram = getDiagram(
      'Аппликатура: Минорная пентатоника, тоника C',
    );
    expect(
      minorDiagram.querySelector(
        '[data-string="5"][data-fret="3"][data-tonic="true"]',
      ),
    ).not.toBeNull();
    for (const cell of Array.from(
      minorDiagram.querySelectorAll<HTMLElement>('[data-active="true"]'),
    )) {
      const fret = Number(cell.dataset.fret);
      expect(fret).toBeGreaterThanOrEqual(0);
      expect(fret).toBeLessThanOrEqual(15);
    }
  });

  it('avoids double accidentals in the same-tonic context by showing the enharmonic Ionian spelling', () => {
    renderModes();
    clickScale('Фригийский');
    clickTonic('A#');

    const sameTonic = screen.getByRole('region', { name: 'От той же тоники' });
    const text = sameTonic.textContent ?? '';
    expect(text).not.toMatch(/[A-G]##/);
    expect(sameTonic).toHaveTextContent(
      'Ионийский от той же высоты (энгармонически Bb): Bb–C–D–Eb–F–G–A.',
    );
  });

  it('labels application chords as a C example when a different tonic is selected', () => {
    renderModes();
    clickScale('Дорийский');
    clickTonic('D');

    const applications = screen.getByRole('region', { name: 'Применения' });
    expect(
      within(applications).getByText(/пример .*тоники C/i),
    ).toBeInTheDocument();
    expect(
      within(applications).getByRole('article', {
        name: 'Минор с мажорной IV',
      }),
    ).toHaveTextContent('Cm–F');
  });

  it('opens the fretboard with the selected tonic and scale, including explicit flat spellings', () => {
    const { onOpenFretboard } = renderModes();

    fireEvent.click(screen.getByRole('button', { name: 'Открыть на грифе' }));
    expect(onOpenFretboard).toHaveBeenLastCalledWith(
      parseNote('C'),
      'ionian',
    );

    clickScale('Дорийский');
    fireEvent.click(screen.getByRole('button', { name: 'Открыть на грифе' }));
    expect(onOpenFretboard).toHaveBeenLastCalledWith(
      parseNote('C'),
      'dorian',
    );

    clickScale('Ионийский');
    clickTonic('F#');
    const spelling = screen.getByRole('group', { name: 'Написание тоники' });
    fireEvent.click(within(spelling).getByRole('button', { name: 'Gb' }));
    fireEvent.click(screen.getByRole('button', { name: 'Открыть на грифе' }));
    expect(onOpenFretboard).toHaveBeenLastCalledWith(
      parseNote('Gb'),
      'ionian',
    );

    clickScale('Мажорная пентатоника');
    clickTonic('D');
    fireEvent.click(screen.getByRole('button', { name: 'Открыть на грифе' }));
    expect(onOpenFretboard).toHaveBeenLastCalledWith(
      parseNote('D'),
      'majorPentatonic',
    );
  });

  it('normalizes the tonic when changing to a scale that would need double accidentals', () => {
    const { onSelectTonic, onSelectScale } = renderModes('Db', 'ionian');

    clickScale('Фригийский');
    expect(onSelectScale).toHaveBeenLastCalledWith('phrygian');
    expect(onSelectTonic).toHaveBeenLastCalledWith(parseNote('C#'));
    expect(getNotes().map((item) => item.note)).toEqual([
      'C#', 'D', 'E', 'F#', 'G#', 'A', 'B',
    ]);

    clickScale('Ионийский');
    expect(onSelectScale).toHaveBeenLastCalledWith('ionian');
    expect(onSelectTonic).toHaveBeenLastCalledWith(parseNote('Db'));
  });

  it('renders all 9 scales x 12 pitch classes without errors or double accidentals', () => {
    const onSelectTonic = vi.fn();
    const onSelectScale = vi.fn();
    const onOpenFretboard = vi.fn();
    const { rerender, container } = render(
      <ModesScreen
        selectedTonic={parseNote('C')}
        selectedScaleId="ionian"
        onSelectTonic={onSelectTonic}
        onSelectScale={onSelectScale}
        onOpenFretboard={onOpenFretboard}
      />,
    );

    for (const scaleId of SCALE_IDS) {
      const card = SCALE_CARDS.find((item) => item.id === scaleId);
      if (!card) {
        throw new Error(`Missing card for ${scaleId}`);
      }
      const definition = getScaleDefinition(scaleId);
      for (const pitchClass of PITCH_CLASSES) {
        const tonic = chooseScaleTonic(pitchClass, scaleId, 'sharp');
        rerender(
          <ModesScreen
            selectedTonic={tonic}
            selectedScaleId={scaleId}
            onSelectTonic={onSelectTonic}
            onSelectScale={onSelectScale}
            onOpenFretboard={onOpenFretboard}
          />,
        );

        expect(
          screen.getByRole('heading', {
            level: 2,
            name: `${card.russianName} (${card.englishName})`,
          }),
        ).toBeInTheDocument();
        const notes = getNotes();
        expect(notes).toHaveLength(definition.degrees.length);
        expect(notes.map((item) => item.note)).toEqual(
          buildScale(tonic, scaleId).map(formatNote),
        );
        expect(notes.map((item) => item.degree)).toEqual([
          ...definition.degrees,
        ]);
        for (const item of notes) {
          expect(item.note).not.toMatch(/[A-G](?:##|bb)/);
        }
        const cardElement = container.querySelector('.scale-card');
        expect(cardElement).not.toBeNull();
        const walker = document.createTreeWalker(
          cardElement as HTMLElement,
          NodeFilter.SHOW_TEXT,
        );
        const leafTexts: string[] = [];
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const text = (node.textContent ?? '').trim();
          if (text) {
            leafTexts.push(text);
          }
        }
        for (const text of leafTexts) {
          expect(
            text,
            `${cardElement?.textContent?.slice(0, 80)} contains double accidental`,
          ).not.toMatch(/[A-G](?:##|bb)/);
        }
        const diagramCells = Array.from(
          container.querySelectorAll<HTMLElement>(
            '[data-active="true"]',
          ),
        );
        expect(diagramCells.length).toBeGreaterThan(0);
        for (const cell of diagramCells) {
          expect(cell.textContent ?? '').not.toMatch(/##|bb/);
        }
        expect(
          container.querySelectorAll('[data-tonic="true"]').length,
        ).toBeGreaterThan(0);
      }
    }
  });
});
