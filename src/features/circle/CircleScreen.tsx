import { useState } from 'react';
import { PROGRESSION_CATALOG } from '../../content';
import {
  CIRCLE_SLOTS,
  formatNote,
  getCircleEntries,
  getCircleIndexForPitchClass,
  getCircleStep,
  getDiatonicChords,
  getKeyInfo,
  getProgression,
  notePitchClass,
  notesEqual,
  parseNote,
  type CircleDirection,
  type SpelledNote,
} from '../../domain/music';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { CircleDiagram } from './CircleDiagram';

export interface CircleScreenProps {
  readonly selectedTonic: SpelledNote;
  readonly onSelectTonic: (tonic: SpelledNote) => void;
  readonly onOpenSection: (
    section: 'modes' | 'fretboard',
    tonic: SpelledNote,
  ) => void;
}

const DIRECTION_OPTIONS: readonly {
  readonly value: CircleDirection;
  readonly label: string;
}[] = [
  { value: 'clockwise', label: 'По часовой — квинты вверх' },
  { value: 'counterclockwise', label: 'Против часовой — кварты вверх' },
];

const SPELLING_OPTIONS: readonly { value: 'F#' | 'Gb'; label: string }[] = [
  { value: 'F#', label: 'F#' },
  { value: 'Gb', label: 'Gb' },
];

/**
 * Modes and the fretboard may choose scale-specific spellings (for example
 * A# Phrygian). The circle only shows standard key spellings, so map such
 * notes to the circle key of the same pitch class.
 */
function normalizeCircleTonic(tonic: SpelledNote): SpelledNote {
  const known = CIRCLE_SLOTS.some((slot) =>
    slot.majorSpellings.some((note) => notesEqual(note, tonic)),
  );
  if (known) {
    return tonic;
  }
  const slot =
    CIRCLE_SLOTS[getCircleIndexForPitchClass(notePitchClass(tonic))];
  return slot.majorSpellings[0];
}

export function CircleScreen({
  selectedTonic,
  onSelectTonic,
  onOpenSection,
}: CircleScreenProps) {
  const [direction, setDirection] = useState<CircleDirection>('clockwise');

  const circleTonic = normalizeCircleTonic(selectedTonic);
  const selectedIndex = getCircleIndexForPitchClass(
    notePitchClass(circleTonic),
  );
  const preferFlat = circleTonic.accidental < 0;
  const entries = getCircleEntries(preferFlat ? 'flat' : 'sharp');
  const selectedEntry = entries[selectedIndex];
  const keyInfo = getKeyInfo(circleTonic);
  const diatonicChords = getDiatonicChords(circleTonic);
  const step = getCircleStep(circleTonic, direction);
  const keySignatureStep = step.enharmonicReplacement
    ? `${formatNote(step.next)} (${step.nextSignature.label}; на круге — ${formatNote(step.circleSpelling)}, энгармоническая замена)`
    : `${formatNote(step.next)} (${step.nextSignature.label})`;

  const orderKeys = Array.from({ length: entries.length }, (_, offset) => {
    const rawIndex =
      selectedIndex + (direction === 'clockwise' ? offset : -offset);
    const index = ((rawIndex % entries.length) + entries.length) % entries.length;
    return entries[index].majorName;
  });

  const directionName =
    direction === 'clockwise' ? 'По часовой стрелке' : 'Против часовой стрелки';
  const relationName =
    direction === 'clockwise' ? 'доминанта (V)' : 'субдоминанта (IV)';
  const directionSummary =
    direction === 'clockwise'
      ? 'По часовой стрелке — квинты вверх'
      : 'Против часовой стрелки — кварты вверх';

  const selectSector = (index: number): void => {
    if (index === selectedIndex) {
      onSelectTonic(circleTonic);
      return;
    }
    onSelectTonic(getCircleEntries('sharp')[index].major);
  };

  const spellingValue = circleTonic.accidental < 0 ? 'Gb' : 'F#';

  return (
    <div className="screen circle-screen">
      <div className="screen-header">
        <p className="eyebrow">Квинтовый круг</p>
        <h1>Круг</h1>
        <p className="lead">
          Выберите тональность на круге — увидите ключевые знаки, относительный
          минор, диатонические аккорды и типовые прогрессии.
        </p>
      </div>

      <Card className="circle-controls">
        <SegmentedControl
          label="Направление движения по кругу"
          value={direction}
          options={DIRECTION_OPTIONS}
          onChange={setDirection}
        />
        <p className="hint">
          {direction === 'clockwise'
            ? 'Шаг по часовой стрелке поднимает тонику на чистую квинту.'
            : 'Шаг против часовой стрелки поднимает тонику на чистую кварту.'}
        </p>
      </Card>

      <div className="circle-layout">
        <div className="circle-card">
          <CircleDiagram
            entries={entries}
            selectedIndex={selectedIndex}
            selectedMajor={selectedEntry.majorName}
            selectedMinor={selectedEntry.relativeMinorName}
            onSelect={selectSector}
          />
          <p className="hint">
            Внешнее кольцо — мажорные тональности, внутреннее — относительные
            миноры. Кругом можно управлять стрелками, Home и End.
          </p>
        </div>

        <Card className="details-panel" aria-labelledby="key-details-heading">
          <div className="details-panel__header">
            <div>
              <p className="eyebrow">Выбранная тональность</p>
              <h2 id="key-details-heading">
                Тональность {formatNote(circleTonic)}
              </h2>
            </div>
            {selectedIndex === 6 ? (
              <SegmentedControl
                label="Написание тональности"
                value={spellingValue}
                options={SPELLING_OPTIONS}
                onChange={(value) => onSelectTonic(parseNote(value))}
              />
            ) : null}
          </div>

          <dl className="key-facts">
            <div>
              <dt>Ключевые знаки</dt>
              <dd>{keyInfo.keySignature.label}</dd>
            </div>
            <div>
              <dt>Относительный минор</dt>
              <dd>{keyInfo.relativeMinorName}</dd>
            </div>
          </dl>

          <h3>Главные ступени</h3>
          <ul className="degree-grid" aria-label="Главные ступени тональности">
            <li>
              <span className="degree-symbol">I</span>
              <span className="degree-role">тоника</span>
              <strong>{keyInfo.majorName}</strong>
            </li>
            <li>
              <span className="degree-symbol">IV</span>
              <span className="degree-role">субдоминанта</span>
              <strong>{formatNote(keyInfo.subdominant)}</strong>
            </li>
            <li>
              <span className="degree-symbol">V</span>
              <span className="degree-role">доминанта</span>
              <strong>{formatNote(keyInfo.dominant)}</strong>
            </li>
            <li>
              <span className="degree-symbol">vi</span>
              <span className="degree-role">относительный минор</span>
              <strong>{keyInfo.relativeMinorName}</strong>
            </li>
          </ul>

          <h3>Диатонические аккорды</h3>
          <ul className="chord-list" aria-label="Диатонические аккорды">
            {diatonicChords.map((chord) => (
              <li key={chord.romanNumeral}>
                <span className="chord-degree">{chord.romanNumeral}</span>
                <span className="chord-name">{chord.name}</span>
              </li>
            ))}
          </ul>

          <Card className="step-card" aria-label="Шаг по кругу">
            <h3>Шаг по кругу</h3>
            <p>
              {directionName}: {relationName}
            </p>
            <p>{`Следующая тональность: ${keySignatureStep}`}</p>
          </Card>

          <Card className="order-card" aria-label="Порядок по кругу">
            <h3>Порядок по кругу</h3>
            <p>{directionSummary}</p>
            <p className="order-card__keys">{orderKeys.join(' → ')}</p>
          </Card>

          <section className="progressions" aria-label="Типовые прогрессии">
            <h3>Типовые прогрессии</h3>
            {PROGRESSION_CATALOG.map((entry) => {
              const progression = getProgression(selectedTonic, entry.id);
              return (
                <article
                  key={entry.id}
                  className="progression-card"
                  aria-labelledby={`progression-${entry.id}`}
                >
                  <h4 id={`progression-${entry.id}`}>{entry.title}</h4>
                  <p className="progression-chords">
                    {progression.chords.map((chord) => chord.name).join('–')}
                  </p>
                  <p>{entry.description}</p>
                  <p className="muted">{entry.usage}</p>
                </article>
              );
            })}
          </section>

          <div className="circle-actions">
            <Button
              variant="primary"
              onClick={() => onOpenSection('modes', circleTonic)}
            >
              Открыть лады
            </Button>
            <Button
              variant="secondary"
              onClick={() => onOpenSection('fretboard', circleTonic)}
            >
              Открыть гриф
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
