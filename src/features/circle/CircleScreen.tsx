import { useState } from 'react';
import {
  MINOR_PROGRESSION_CATALOG,
  PROGRESSION_CATALOG,
  SCALE_CARDS,
} from '../../content';
import {
  formatNote,
  getCircleChordBadges,
  getCircleEntries,
  getCircleKeySelection,
  getCircleKeyStep,
  getDiatonicChords,
  getKeyInfo,
  getMinorKeyCharacteristics,
  getMinorProgression,
  getModesFromParentMajor,
  getProgression,
  getRelativeMinor,
  notesEqual,
  parseNote,
  type CircleDirection,
  type KeyQuality,
  type ScaleId,
  type SpelledNote,
} from '../../domain/music';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { CircleDiagram } from './CircleDiagram';

export interface CircleScreenProps {
  readonly selectedTonic: SpelledNote;
  readonly selectedQuality?: KeyQuality;
  readonly onSelectKey: (tonic: SpelledNote, quality: KeyQuality) => void;
  readonly onOpenSection: (
    section: 'modes' | 'fretboard',
    tonic: SpelledNote,
    scaleId: ScaleId,
  ) => void;
  readonly hideHeading?: boolean;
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

const F_SHARP_SLOT = 6;
const MODE_ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'] as const;
const SCALE_CARD_BY_ID = new Map(SCALE_CARDS.map((card) => [card.id, card]));

export function CircleScreen({
  selectedTonic,
  selectedQuality = 'major',
  onSelectKey,
  onOpenSection,
  hideHeading = false,
}: CircleScreenProps) {
  const [direction, setDirection] = useState<CircleDirection>('clockwise');

  const isMinor = selectedQuality === 'minor';
  const selection = getCircleKeySelection(selectedTonic, selectedQuality);
  const selectedIndex = selection.slotIndex;
  const openScaleId: ScaleId = isMinor ? 'aeolian' : 'ionian';
  const entries = getCircleEntries(
    selection.tonic.accidental < 0 ? 'flat' : 'sharp',
  );
  const selectedEntry = entries[selectedIndex];
  const majorTonic = selectedEntry.major;
  const minorTonic = selectedEntry.relativeMinor;
  const selectedKeyTonic = isMinor ? minorTonic : majorTonic;
  const selectedKeyName = isMinor
    ? selectedEntry.relativeMinorName
    : selectedEntry.majorName;
  const parallelKeyName = isMinor
    ? selectedEntry.majorName
    : selectedEntry.relativeMinorName;
  const keyInfo = getKeyInfo(majorTonic);
  const badges = getCircleChordBadges({
    tonic: selectedKeyTonic,
    quality: selectedQuality,
  });
  const diatonicChords = getDiatonicChords(selectedKeyTonic, selectedQuality);
  const minorFacts = isMinor
    ? getMinorKeyCharacteristics(selectedKeyTonic)
    : null;
  const modes = getModesFromParentMajor(majorTonic).map((mode) => {
    const card = SCALE_CARD_BY_ID.get(mode.modeId);
    if (!card) {
      throw new Error(`Missing scale card for ${mode.modeId}`);
    }
    return {
      ...mode,
      card,
      active:
        mode.modeId === openScaleId && notesEqual(mode.tonic, selectedKeyTonic),
    };
  });
  const activeMode = modes.find((mode) => mode.active);
  if (!activeMode) {
    throw new Error(`Missing active mode for ${selectedKeyName}`);
  }
  const step = getCircleKeyStep(selectedKeyTonic, selectedQuality, direction);
  const stepKeyName = (note: SpelledNote): string =>
    `${formatNote(note)}${isMinor ? 'm' : ''}`;
  const keySignatureStep = step.enharmonicReplacement
    ? `${stepKeyName(step.next)} (${step.nextSignature.label}; на круге — ${stepKeyName(step.circleSpelling)}, энгармоническая замена)`
    : `${stepKeyName(step.next)} (${step.nextSignature.label})`;

  const orderKeys = Array.from({ length: entries.length }, (_, offset) => {
    const rawIndex =
      selectedIndex + (direction === 'clockwise' ? offset : -offset);
    const index =
      ((rawIndex % entries.length) + entries.length) % entries.length;
    return isMinor
      ? entries[index].relativeMinorName
      : entries[index].majorName;
  });

  const directionName =
    direction === 'clockwise' ? 'По часовой стрелке' : 'Против часовой стрелки';
  const relationName =
    direction === 'clockwise'
      ? isMinor
        ? 'доминанта (v)'
        : 'доминанта (V)'
      : isMinor
        ? 'субдоминанта (iv)'
        : 'субдоминанта (IV)';
  const directionSummary =
    direction === 'clockwise'
      ? 'По часовой стрелке — квинты вверх'
      : 'Против часовой стрелки — кварты вверх';

  const mainDegrees = isMinor
    ? [
        { symbol: 'i', role: 'тоника', value: diatonicChords[0].name },
        { symbol: 'iv', role: 'субдоминанта', value: diatonicChords[3].name },
        { symbol: 'v', role: 'доминанта', value: diatonicChords[4].name },
        {
          symbol: 'VI',
          role: 'пониженная шестая (b6)',
          value: diatonicChords[5].name,
        },
      ]
    : [
        { symbol: 'I', role: 'тоника', value: formatNote(majorTonic) },
        {
          symbol: 'IV',
          role: 'субдоминанта',
          value: formatNote(keyInfo.subdominant),
        },
        {
          symbol: 'V',
          role: 'доминанта',
          value: formatNote(keyInfo.dominant),
        },
        {
          symbol: 'vi',
          role: 'параллельный минор',
          value: keyInfo.relativeMinorName,
        },
      ];

  const progressions = isMinor
    ? MINOR_PROGRESSION_CATALOG.map((entry) => ({
        entry,
        progression: getMinorProgression(minorTonic, entry.id),
      }))
    : PROGRESSION_CATALOG.map((entry) => ({
        entry,
        progression: getProgression(majorTonic, entry.id),
      }));

  const selectSlice = (index: number, quality: KeyQuality): void => {
    const target =
      quality === 'major'
        ? entries[index].major
        : entries[index].relativeMinor;
    onSelectKey(target, quality);
  };

  const spellingValue = majorTonic.accidental < 0 ? 'Gb' : 'F#';

  return (
    <div className="screen circle-screen">
      <div className="screen-header">
        <p className="eyebrow">Квинтовый круг</p>
        {hideHeading ? null : <h1>Круг</h1>}
        <p className="lead">
          Выберите мажорную или параллельную минорную тональность на круге —
          увидите ключевые знаки, параллельную тональность, ступени, лады,
          диатонические аккорды и типовые прогрессии.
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
            selectedQuality={selectedQuality}
            badges={badges}
            onSelect={selectSlice}
          />
          <p className="hint">
            Внешнее кольцо — мажорные тональности, внутреннее — параллельные
            миноры. Нажмите на ключ: на кольцах появятся ступени аккордов
            выбранной тональности. Кругом можно управлять стрелками, Home и End;
            стрелки вверх и вниз переключают мажор и параллельный минор.
          </p>
          <p className="hint">
            Заглавные цифры — мажорные аккорды, строчные — минорные.
            Уменьшённый аккорд (vii° в мажоре, ii° в натуральном миноре) не входит
            в круг — он показан в панели «Диатонические аккорды».
          </p>
        </div>

        <Card className="details-panel" aria-labelledby="key-details-heading">
          <div className="details-panel__header">
            <div>
              <p className="eyebrow">Выбранная тональность</p>
              <h2 id="key-details-heading">
                Тональность {selectedKeyName}
              </h2>
            </div>
            {selectedIndex === F_SHARP_SLOT ? (
              <SegmentedControl
                label="Написание тональности"
                value={spellingValue}
                options={SPELLING_OPTIONS}
                onChange={(value) => {
                  const majorSpelling = parseNote(value);
                  onSelectKey(
                    isMinor
                      ? getRelativeMinor(majorSpelling)
                      : majorSpelling,
                    selectedQuality,
                  );
                }}
              />
            ) : null}
          </div>

          <dl className="key-facts">
            <div>
              <dt>Ключевые знаки</dt>
              <dd>{keyInfo.keySignature.label}</dd>
            </div>
            <div>
              <dt>{isMinor ? 'Параллельный мажор' : 'Параллельный минор'}</dt>
              <dd>{parallelKeyName}</dd>
            </div>
          </dl>

          <h3>Главные ступени</h3>
          <ul className="degree-grid" aria-label="Главные ступени тональности">
            {mainDegrees.map((degree) => (
              <li key={degree.symbol}>
                <span className="degree-symbol">{degree.symbol}</span>
                <span className="degree-role">{degree.role}</span>
                <strong>{degree.value}</strong>
              </li>
            ))}
          </ul>
          {isMinor && minorFacts ? (
            <p className="hint">
              {`Характерная ступень натурального минора — пониженная шестая (b6): ${formatNote(minorFacts.characteristicNote)} (${minorFacts.characteristicChord.romanNumeral}). Доминанта натурального минора минорная (${minorFacts.naturalDominant.name}, v); в гармоническом миноре она становится мажорной (${minorFacts.harmonicDominantName}, V) за счёт повышенной VII ступени.`}
            </p>
          ) : null}

          <section className="circle-modes" aria-label="Лады тональности">
            <h3>{`Лады гаммы ${formatNote(majorTonic)} major`}</h3>
            <p className="hint">
              {`Выбранная тональность ${selectedKeyName} — это ${formatNote(activeMode.tonic)} ${activeMode.card.russianName} (${activeMode.card.englishName}), ступень ${activeMode.degree}. Остальные лады начинаются с других ступеней этой же гаммы. Нажмите на лад, чтобы открыть его в разделе «Лады».`}
            </p>
            <ul className="mode-grid" aria-label="Лады тональности">
              {modes.map(({ modeId, degree, tonic, card, active }) => (
                <li key={modeId}>
                  <button
                    type="button"
                    className={
                      active ? 'mode-item mode-item--active' : 'mode-item'
                    }
                    aria-label={`${formatNote(tonic)} ${card.russianName} (${card.englishName}), ступень ${degree}${active ? ', ваша тональность' : ''}`}
                    aria-current={active ? 'true' : undefined}
                    title="Открыть в разделе «Лады»"
                    onClick={() => onOpenSection('modes', tonic, modeId)}
                  >
                    <span className="mode-item__degree" aria-hidden="true">
                      {MODE_ROMAN_NUMERALS[degree - 1] ?? String(degree)}
                    </span>
                    <span className="mode-item__body">
                      <span className="mode-item__title">
                        {`${formatNote(tonic)} · ${card.russianName} (${card.englishName})`}
                      </span>
                      {active ? (
                        <span className="mode-item__badge">
                          ваша тональность
                        </span>
                      ) : null}
                    </span>
                    <span className="mode-item__arrow" aria-hidden="true">
                      →
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <h3>Диатонические аккорды</h3>
          {isMinor ? (
            <p className="hint">Натуральный минор (эолийский).</p>
          ) : null}
          <ul className="chord-list" aria-label="Диатонические аккорды">
            {diatonicChords.map((chord) => (
              <li key={chord.romanNumeral}>
                <span className="chord-degree">{chord.romanNumeral}</span>
                <span className="chord-name">{chord.name}</span>
              </li>
            ))}
          </ul>

          <section className="step-card" aria-label="Шаг по кругу">
            <h3>Шаг по кругу</h3>
            <p>
              {directionName}: {relationName}
            </p>
            <p>{`Следующая тональность: ${keySignatureStep}`}</p>
          </section>

          <section className="order-card" aria-label="Порядок по кругу">
            <h3>Порядок по кругу</h3>
            <p>{directionSummary}</p>
            <p className="order-card__keys">{orderKeys.join(' → ')}</p>
          </section>

          <section className="progressions" aria-label="Типовые прогрессии">
            <h3>Типовые прогрессии</h3>
            {isMinor ? (
              <p className="hint">Натуральный минор (эолийский).</p>
            ) : null}
            {progressions.map(({ entry, progression }) => (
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
            ))}
          </section>

          <div className="circle-actions">
            <Button
              variant="primary"
              onClick={() =>
                onOpenSection('modes', selectedKeyTonic, openScaleId)
              }
            >
              Открыть лады
            </Button>
            <Button
              onClick={() =>
                onOpenSection('fretboard', selectedKeyTonic, openScaleId)
              }
            >
              Открыть гриф
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
