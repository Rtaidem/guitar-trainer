import { useState } from 'react';
import { SCALE_CARDS } from '../../content';
import type { ScaleCard } from '../../content';
import {
  formatNote,
  getFretboard,
  notesEqual,
  type FretPosition,
  type ScaleId,
  type SpelledNote,
} from '../../domain/music';
import {
  FretboardDiagram,
  type FretboardCellRef,
  type FretboardLabelMode,
} from '../../components/FretboardDiagram';
import { ScalePicker } from '../../components/ScalePicker';
import { TonicPicker } from '../../components/TonicPicker';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { resolveTonicForScale } from '../../lib/scaleSelection';

export interface FretboardScreenProps {
  readonly selectedTonic: SpelledNote;
  readonly selectedScaleId: ScaleId;
  readonly onSelectTonic: (tonic: SpelledNote) => void;
  readonly onSelectScale: (scaleId: ScaleId) => void;
  readonly hideHeading?: boolean;
}

const LABEL_MODE_OPTIONS: readonly {
  readonly value: FretboardLabelMode;
  readonly label: string;
}[] = [
  { value: 'note', label: 'Ноты' },
  { value: 'degree', label: 'Ступени' },
];

function getScaleCard(scaleId: ScaleId): ScaleCard {
  const card = SCALE_CARDS.find((item) => item.id === scaleId);
  if (!card) {
    throw new Error(`Unknown scale card: ${scaleId}`);
  }
  return card;
}

export function FretboardScreen({
  selectedTonic,
  selectedScaleId,
  onSelectTonic,
  onSelectScale,
  hideHeading = false,
}: FretboardScreenProps) {
  const [labelMode, setLabelMode] = useState<FretboardLabelMode>('note');
  const [selectedCell, setSelectedCell] =
    useState<FretboardCellRef | null>(null);

  const tonic = resolveTonicForScale(selectedTonic, selectedScaleId);
  const card = getScaleCard(selectedScaleId);
  const fretboard = getFretboard(tonic, selectedScaleId);
  const tonicName = formatNote(tonic);

  const selectedPosition: FretPosition | null = selectedCell
    ? (fretboard.positions.find(
        (position) =>
          position.stringNumber === selectedCell.stringNumber &&
          position.fret === selectedCell.fret,
      ) ?? null)
    : null;

  const handleSelectScale = (nextScaleId: ScaleId): void => {
    const nextTonic = resolveTonicForScale(tonic, nextScaleId);
    onSelectScale(nextScaleId);
    if (!notesEqual(nextTonic, selectedTonic)) {
      onSelectTonic(nextTonic);
    }
  };

  const handleSelectTonic = (nextTonic: SpelledNote): void => {
    onSelectTonic(resolveTonicForScale(nextTonic, selectedScaleId));
  };

  const handleSelectPosition = (position: FretPosition): void => {
    setSelectedCell({
      stringNumber: position.stringNumber,
      fret: position.fret,
    });
  };

  const handleReset = (): void => {
    setSelectedCell(null);
  };

  const readoutPrimary = selectedPosition
    ? `${formatNote(selectedPosition.note)} — ${
        selectedPosition.degree
          ? `${selectedPosition.degree} ступень`
          : 'вне звукоряда'
      }`
    : null;
  const readoutLocation = selectedPosition
    ? `Струна ${selectedPosition.stringNumber}, ${
        selectedPosition.fret === 0
          ? 'открытая струна'
          : `лад ${selectedPosition.fret}`
      }${selectedPosition.isTonic ? ' · тоника' : ''}`
    : null;

  return (
    <div className="screen fretboard-screen">
      <div className="screen-header">
        <p className="eyebrow">Тренажёр</p>
        {hideHeading ? null : <h1>Гриф</h1>}
        <p className="lead">
          Стандартный строй E A D G B E: шесть струн, открытые струны и лады
          1–15. Выберите тонику и звукоряд — ноты лада подсветятся, тоника
          выделена цветом и формой. Нажмите на позицию, чтобы увидеть ноту и
          ступень.
        </p>
      </div>

      <Card className="picker-card">
        <ScalePicker value={selectedScaleId} onChange={handleSelectScale} />
        <TonicPicker
          scaleId={selectedScaleId}
          tonic={tonic}
          onSelectTonic={handleSelectTonic}
        />
        <div className="fretboard-toolbar">
          <SegmentedControl
            label="Подписи на грифе"
            value={labelMode}
            options={LABEL_MODE_OPTIONS}
            onChange={setLabelMode}
          />
          <Button
            variant="secondary"
            onClick={handleReset}
            disabled={selectedCell === null}
          >
            Сбросить подсветку
          </Button>
        </div>
        <p className="hint">
          «Сбросить подсветку» снимает выделение выбранной позиции и очищает
          её описание. Звук на грифе не воспроизводится.
        </p>
      </Card>

      <Card className="fretboard-panel" aria-labelledby="fretboard-title">
        <div className="fretboard-panel__header">
          <div>
            <p className="eyebrow">Выбранные тоника и звукоряд</p>
            <h2 id="fretboard-title">{`${tonicName} · ${card.russianName}`}</h2>
          </div>
          <p className="fretboard-legend">
            Тоника — янтарная квадратная ячейка с ромбом, остальные ноты лада —
            кружки. Подписи показывают{' '}
            {labelMode === 'note' ? 'ноты' : 'ступени'}.
          </p>
        </div>

        <div className="fretboard-readout" role="status" aria-live="polite">
          {selectedPosition ? (
            <>
              <p className="fretboard-readout__primary">{readoutPrimary}</p>
              <p className="hint">{readoutLocation}</p>
            </>
          ) : (
            <p className="muted">
              Нажмите на лад или выберите его с клавиатуры, чтобы увидеть ноту
              и ступень.
            </p>
          )}
        </div>

        <FretboardDiagram
          fretboard={fretboard}
          labelMode={labelMode}
          variant="full"
          interactive
          selectedPosition={selectedCell}
          onSelectPosition={handleSelectPosition}
          ariaLabel={`Гриф: ${tonicName}, ${card.russianName}`}
        />

        <p className="hint">
          Гриф прокручивается по горизонтали внутри своего блока. С клавиатуры:
          стрелки перемещают по струнам и ладам, Home и End — к открытой струне
          и 15-му ладу, Enter или пробел выбирают позицию.
        </p>
      </Card>
    </div>
  );
}
