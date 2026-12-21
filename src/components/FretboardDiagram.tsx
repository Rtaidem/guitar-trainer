import {
  Fragment,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {
  MAX_FRET,
  formatNote,
  type FretPosition,
  type Fretboard,
} from '../domain/music';

export type FretboardLabelMode = 'note' | 'degree';
export type FretboardDiagramVariant = 'compact' | 'full';

export interface FretboardDiagramCell {
  readonly string: number;
  readonly fret: number;
  readonly degree: string;
  readonly isTonic: boolean;
  readonly noteName: string;
}

export interface FretboardCellRef {
  readonly stringNumber: number;
  readonly fret: number;
}

export interface FretboardDiagramProps {
  readonly fretboard: Fretboard;
  readonly labelMode?: FretboardLabelMode;
  readonly variant?: FretboardDiagramVariant;
  readonly cells?: readonly FretboardDiagramCell[];
  readonly interactive?: boolean;
  readonly selectedPosition?: FretboardCellRef | null;
  readonly onSelectPosition?: (position: FretPosition) => void;
  readonly ariaLabel?: string;
}

function cellKey(stringNumber: number, fret: number): string {
  return `${stringNumber}:${fret}`;
}

function locationLabel(stringNumber: number, fret: number): string {
  return `Струна ${stringNumber}, ${fret === 0 ? 'открытая' : `лад ${fret}`}`;
}

function buildActiveCells(
  fretboard: Fretboard,
  cells: readonly FretboardDiagramCell[] | undefined,
): Map<string, FretboardDiagramCell> {
  const map = new Map<string, FretboardDiagramCell>();
  if (cells) {
    for (const cell of cells) {
      map.set(cellKey(cell.string, cell.fret), cell);
    }
    return map;
  }

  for (const position of fretboard.positions) {
    if (position.inScale && position.degree !== null) {
      map.set(cellKey(position.stringNumber, position.fret), {
        string: position.stringNumber,
        fret: position.fret,
        degree: position.degree,
        isTonic: position.isTonic,
        noteName: formatNote(position.note),
      });
    }
  }
  return map;
}

export function FretboardDiagram({
  fretboard,
  labelMode = 'note',
  variant = 'full',
  cells,
  interactive = false,
  selectedPosition = null,
  onSelectPosition,
  ariaLabel,
}: FretboardDiagramProps) {
  const activeCells = useMemo(
    () => buildActiveCells(fretboard, cells),
    [cells, fretboard],
  );
  const orderedStrings = useMemo(
    () =>
      [...fretboard.strings].sort(
        (a, b) => a.string.number - b.string.number,
      ),
    [fretboard],
  );

  const selectedKey = selectedPosition
    ? cellKey(selectedPosition.stringNumber, selectedPosition.fret)
    : null;
  const [activeKey, setActiveKey] = useState<string>(
    () => selectedKey ?? cellKey(1, 0),
  );
  const tabbableKey = selectedKey ?? activeKey;
  const cellRefs = useRef(new Map<string, HTMLButtonElement>());

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    position: FretPosition,
  ): void => {
    const { stringNumber, fret } = position;
    let next: FretboardCellRef | null = null;

    if (event.key === 'ArrowRight') {
      next = { stringNumber, fret: Math.min(MAX_FRET, fret + 1) };
    } else if (event.key === 'ArrowLeft') {
      next = { stringNumber, fret: Math.max(0, fret - 1) };
    } else if (event.key === 'ArrowDown') {
      next = { stringNumber: Math.min(6, stringNumber + 1), fret };
    } else if (event.key === 'ArrowUp') {
      next = { stringNumber: Math.max(1, stringNumber - 1), fret };
    } else if (event.key === 'Home') {
      next = { stringNumber, fret: 0 };
    } else if (event.key === 'End') {
      next = { stringNumber, fret: MAX_FRET };
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const key = cellKey(stringNumber, fret);
      setActiveKey(key);
      onSelectPosition?.(position);
      return;
    }

    if (next) {
      event.preventDefault();
      const nextKey = cellKey(next.stringNumber, next.fret);
      setActiveKey(nextKey);
      cellRefs.current.get(nextKey)?.focus();
    }
  };

  const board = (
    <div
      className="fretboard__board"
      role="group"
      aria-label={ariaLabel ?? `Гриф: ${formatNote(fretboard.tonic)}`}
    >
      <div className="fretboard__row fretboard__row--header">
        <span className="fretboard__corner" aria-hidden="true">
          Струна
        </span>
        <span className="fretboard__fret" aria-hidden="true">
          0
        </span>
        <span className="fretboard__nut" aria-hidden="true" />
        {Array.from({ length: MAX_FRET }, (_, index) => (
          <span
            key={index + 1}
            className="fretboard__fret"
            aria-hidden="true"
          >
            {index + 1}
          </span>
        ))}
      </div>

      {orderedStrings.map((string) => (
        <div className="fretboard__row" key={string.string.number}>
          <span className="fretboard__string-label">
            {`${string.string.number} · ${formatNote(string.string.openNote)}`}
          </span>
          {string.positions.map((position) => {
            const key = cellKey(position.stringNumber, position.fret);
            const activeCell = activeCells.get(key);
            const active = activeCell !== undefined;
            const isTonic = activeCell?.isTonic ?? false;
            const selected = key === selectedKey;
            const label = activeCell
              ? labelMode === 'degree'
                ? activeCell.degree
                : activeCell.noteName
              : '';
            const className = [
              'fretboard__cell',
              active
                ? 'fretboard__cell--active'
                : 'fretboard__cell--inactive',
              isTonic ? 'fretboard__cell--tonic' : '',
              selected ? 'fretboard__cell--selected' : '',
            ]
              .filter(Boolean)
              .join(' ');

            const content: ReactNode = (
              <>
                {active ? (
                  <span className="fretboard__cell-label">{label}</span>
                ) : null}
                {isTonic ? (
                  <span
                    className="fretboard__tonic-mark"
                    aria-hidden="true"
                  />
                ) : null}
              </>
            );

            const dataAttributes = {
              'data-fretboard-cell': '',
              'data-string': position.stringNumber,
              'data-fret': position.fret,
              'data-active': active ? 'true' : 'false',
              'data-tonic': isTonic ? 'true' : 'false',
              'data-degree': activeCell?.degree ?? '',
              'data-selected': selected ? 'true' : 'false',
            };

            const cellNode = interactive ? (
              <button
                type="button"
                ref={(element) => {
                  if (element) {
                    cellRefs.current.set(key, element);
                  } else {
                    cellRefs.current.delete(key);
                  }
                }}
                className={className}
                tabIndex={key === tabbableKey ? 0 : -1}
                aria-pressed={selected}
                aria-label={`${locationLabel(
                  position.stringNumber,
                  position.fret,
                )}, ${formatNote(position.note)}, ${
                  activeCell
                    ? `ступень ${activeCell.degree}${isTonic ? ', тоника' : ''}`
                    : 'вне звукоряда'
                }`}
                onClick={() => {
                  setActiveKey(key);
                  onSelectPosition?.(position);
                }}
                onKeyDown={(event) => handleKeyDown(event, position)}
                {...dataAttributes}
              >
                {content}
              </button>
            ) : (
              <span className={className} {...dataAttributes}>
                {content}
              </span>
            );

            return (
              <Fragment key={key}>
                {cellNode}
                {position.fret === 0 ? (
                  <span className="fretboard__nut" aria-hidden="true" />
                ) : null}
              </Fragment>
            );
          })}
        </div>
      ))}
    </div>
  );

  return (
    <div
      className={`fretboard fretboard--${variant}`}
      data-variant={variant}
    >
      <div className="fretboard__scroll">{board}</div>
    </div>
  );
}
