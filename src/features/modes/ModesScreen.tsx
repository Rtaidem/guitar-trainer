import { useState } from 'react';
import {
  SCALE_CARDS,
  getFingeringsForScale,
  resolveFingering,
} from '../../content';
import type { ScaleCard } from '../../content';
import {
  buildScale,
  buildScaleDetails,
  formatNote,
  getFretboard,
  getModeAlterations,
  getModeFromParentMajor,
  getModeParentMajor,
  getScaleDefinition,
  getScaleForPitchClass,
  isModeId,
  notePitchClass,
  notesEqual,
  type ScaleId,
  type SpelledNote,
} from '../../domain/music';
import { FretboardDiagram } from '../../components/FretboardDiagram';
import { ScalePicker } from '../../components/ScalePicker';
import { TonicPicker } from '../../components/TonicPicker';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { resolveTonicForScale } from '../../lib/scaleSelection';

export interface ModesScreenProps {
  readonly selectedTonic: SpelledNote;
  readonly selectedScaleId: ScaleId;
  readonly onSelectTonic: (tonic: SpelledNote) => void;
  readonly onSelectScale: (scaleId: ScaleId) => void;
  readonly onOpenFretboard: (tonic: SpelledNote, scaleId: ScaleId) => void;
}

function getScaleCard(scaleId: ScaleId): ScaleCard {
  const card = SCALE_CARDS.find((item) => item.id === scaleId);
  if (!card) {
    throw new Error(`Unknown scale card: ${scaleId}`);
  }
  return card;
}

interface ReferenceScale {
  readonly notes: readonly SpelledNote[];
  readonly enharmonicTonic: SpelledNote | null;
}

/**
 * Builds the reference scale for the same-tonic context. When the theoretical
 * spelling would contain double accidentals (for example D# Ionian), shows
 * the enharmonically equivalent spelling without doubles.
 */
function getReferenceScale(
  tonic: SpelledNote,
  scaleId: ScaleId,
): ReferenceScale {
  const direct = buildScale(tonic, scaleId);
  if (direct.every((note) => Math.abs(note.accidental) <= 1)) {
    return { notes: direct, enharmonicTonic: null };
  }
  const best = getScaleForPitchClass(notePitchClass(tonic), scaleId);
  return { notes: best.notes, enharmonicTonic: best.tonic };
}

function formatReferenceScaleHint(
  scaleName: string,
  tonic: SpelledNote,
  reference: ReferenceScale,
): string {
  if (reference.enharmonicTonic) {
    return `${scaleName} от той же высоты (энгармонически ${formatNote(
      reference.enharmonicTonic,
    )}): ${reference.notes.map(formatNote).join('–')}.`;
  }
  return `${scaleName} от тоники ${formatNote(tonic)}: ${reference.notes
    .map(formatNote)
    .join('–')}.`;
}

export function ModesScreen({
  selectedTonic,
  selectedScaleId,
  onSelectTonic,
  onSelectScale,
  onOpenFretboard,
}: ModesScreenProps) {
  const [boxIndex, setBoxIndex] = useState(0);

  const tonic = resolveTonicForScale(selectedTonic, selectedScaleId);
  const card = getScaleCard(selectedScaleId);
  const definition = getScaleDefinition(selectedScaleId);
  const details = buildScaleDetails(tonic, selectedScaleId);
  const ionianReference = getReferenceScale(tonic, 'ionian');
  const aeolianReference = getReferenceScale(tonic, 'aeolian');
  const modeId = isModeId(selectedScaleId) ? selectedScaleId : null;
  const alterations = modeId ? getModeAlterations(modeId) : [];
  const parentMajor = modeId ? getModeParentMajor(tonic, modeId) : null;
  const parentMode =
    modeId && parentMajor
      ? getModeFromParentMajor(parentMajor, modeId)
      : null;

  const patterns = getFingeringsForScale(selectedScaleId);
  const usesBoxes =
    selectedScaleId === 'majorPentatonic' ||
    selectedScaleId === 'minorPentatonic';
  const safeBoxIndex = Math.min(boxIndex, patterns.length - 1);
  const pattern = patterns[safeBoxIndex];
  if (!pattern) {
    throw new Error(`Missing fingering pattern for ${selectedScaleId}`);
  }
  const resolved = resolveFingering(pattern, tonic);
  const fretboard = getFretboard(tonic, selectedScaleId);
  const tonicName = formatNote(tonic);

  const handleSelectScale = (nextScaleId: ScaleId): void => {
    setBoxIndex(0);
    const nextTonic = resolveTonicForScale(tonic, nextScaleId);
    onSelectScale(nextScaleId);
    if (!notesEqual(nextTonic, selectedTonic)) {
      onSelectTonic(nextTonic);
    }
  };

  const handleSelectTonic = (nextTonic: SpelledNote): void => {
    onSelectTonic(resolveTonicForScale(nextTonic, selectedScaleId));
  };

  const handleOpenFretboard = (): void => {
    onOpenFretboard(tonic, selectedScaleId);
  };

  return (
    <div className="screen modes-screen">
      <div className="screen-header">
        <p className="eyebrow">Справочник и тренажёр</p>
        <h1>Лады</h1>
        <p className="lead">
          Девять звукорядов: семь ладов и две пентатоники. Выберите звукоряд и
          тонику — сразу увидите аппликатуру на грифе, а ниже формулу, ноты, два
          способа получения лада и типовые применения.
        </p>
      </div>

      <Card className="picker-card">
        <ScalePicker value={selectedScaleId} onChange={handleSelectScale} />
        <TonicPicker
          scaleId={selectedScaleId}
          tonic={tonic}
          onSelectTonic={handleSelectTonic}
        />
        <p className="hint">
          Тоника выбирается по всем 12 высотам. Для равноправных написаний
          (например, F# и Gb) появляется переключатель; по умолчанию берётся
          диезное написание из ядра.
        </p>
      </Card>

      <Card className="fingering-card">
        <section className="scale-fingering" aria-label="Аппликатура">
          <h3>Аппликатура</h3>
          {patterns.length > 1 ? (
            <SegmentedControl
              label={usesBoxes ? 'Бокс аппликатуры' : 'Позиция аппликатуры'}
              value={pattern.id}
              options={patterns.map((item, index) => ({
                value: item.id,
                label: usesBoxes
                  ? `Бокс ${index + 1}`
                  : `${item.anchor.string}-я струна`,
              }))}
              onChange={(patternId) => {
                const nextIndex = patterns.findIndex(
                  (item) => item.id === patternId,
                );
                if (nextIndex >= 0) {
                  setBoxIndex(nextIndex);
                }
              }}
            />
          ) : null}
          <div className="fingering-info">
            <h4>{pattern.name}</h4>
            <p>{pattern.description}</p>
            <p className="hint">
              {`Лады ${resolved.minFret}–${resolved.maxFret}. Струны 1–6 показаны сверху вниз, открытая струна — столбец 0.`}
            </p>
          </div>
          <FretboardDiagram
            fretboard={fretboard}
            cells={resolved.cells}
            variant="compact"
            labelMode="note"
            ariaLabel={`Аппликатура: ${card.russianName}, тоника ${tonicName}`}
          />
          <p className="hint">
            Ромб в углу и квадратная форма отмечают тонику; подписи — ноты для
            выбранной тоники. Гриф можно прокручивать по горизонтали.
          </p>
        </section>

        <div className="scale-actions">
          <Button variant="primary" onClick={handleOpenFretboard}>
            Открыть на грифе
          </Button>
        </div>
      </Card>

      <Card className="scale-card" aria-labelledby="scale-card-title">
        <div className="scale-card__header">
          <div>
            <p className="eyebrow">Выбранный звукоряд</p>
            <h2 id="scale-card-title">
              {`${card.russianName} (${card.englishName})`}
            </h2>
          </div>
          <p className="tonic-badge">{`Тоника ${tonicName}`}</p>
        </div>

        <section className="scale-formula" aria-label="Формула звукоряда">
          <h3>Формула</h3>
          <dl className="formula-list">
            <div>
              <dt>Ступени</dt>
              <dd>{definition.degrees.join(' ')}</dd>
            </div>
            <div>
              <dt>Полутоны от тоники</dt>
              <dd>{definition.semitones.join('–')}</dd>
            </div>
          </dl>
        </section>

        <section className="scale-notes-block" aria-label="Ноты">
          <h3>{`Ноты для тоники ${tonicName}`}</h3>
          <ul className="scale-notes" aria-label="Ноты звукоряда">
            {details.map((detail) => (
              <li key={detail.degree}>
                <strong>{formatNote(detail.note)}</strong>
                <span className="scale-note__degree">{detail.degree}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="scale-description">
          <p className="scale-characteristic__degree">
            {`Характерная ступень: ${card.characteristicDegree}`}
          </p>
          <p>{card.characteristicDegreeDescription}</p>
          <p className="muted">{card.sound}</p>
        </div>

        <section className="scale-contexts" aria-label="Два контекста получения">
          <h3>Два контекста получения</h3>
          <div className="scale-contexts__grid">
            <Card className="context-card" aria-label="От той же тоники">
              <h4>От той же тоники</h4>
              {modeId ? (
                <>
                  <p className="context-card__formula">
                    {`${tonicName} Ionian → ${tonicName} ${card.englishName}`}
                  </p>
                  {alterations.length > 0 ? (
                    <p>{`Изменены ступени к ионийскому: ${alterations.join(', ')}.`}</p>
                  ) : (
                    <p>Ступени совпадают с ионийским ладом.</p>
                  )}
                  <p className="hint">
                    {formatReferenceScaleHint('Ионийский', tonic, ionianReference)}
                  </p>
                </>
              ) : (
                <>
                  <p className="context-card__formula">
                    {selectedScaleId === 'majorPentatonic'
                      ? `${tonicName} Ionian → ${tonicName} major pentatonic`
                      : `${tonicName} Aeolian → ${tonicName} minor pentatonic`}
                  </p>
                  <p>
                    {selectedScaleId === 'majorPentatonic'
                      ? 'Убраны ступени 4 и 7 ионийского лада: остаются 1, 2, 3, 5 и 6.'
                      : 'Убраны ступени 2 и b6 эолийского лада: остаются 1, b3, 4, 5 и b7.'}
                  </p>
                  <p className="hint">
                    {formatReferenceScaleHint(
                      selectedScaleId === 'majorPentatonic'
                        ? 'Ионийский'
                        : 'Эолийский',
                      tonic,
                      selectedScaleId === 'majorPentatonic'
                        ? ionianReference
                        : aeolianReference,
                    )}
                  </p>
                </>
              )}
            </Card>

            <Card
              className="context-card"
              aria-label="От родительской мажорной гаммы"
            >
              <h4>От родительской мажорной гаммы</h4>
              {parentMode ? (
                <>
                  <p className="context-card__formula">
                    {`${formatNote(parentMode.parentMajor)} Ionian → ${formatNote(parentMode.tonic)} ${card.englishName}`}
                  </p>
                  <p>
                    {`Ступень ${parentMode.degree} родительской мажорной гаммы: те же ноты, но тоника — ${formatNote(parentMode.tonic)}.`}
                  </p>
                  <p className="hint">
                    {`Ноты: ${parentMode.notes.map(formatNote).join('–')}.`}
                  </p>
                </>
              ) : (
                <p>
                  Пентатоника — самостоятельный пятиступенный звукоряд: он не
                  является ладом мажорной гаммы, поэтому родительская мажорная
                  гамма для него не определяется.
                </p>
              )}
            </Card>
          </div>
        </section>

        <section className="scale-applications" aria-label="Применения">
          <h3>Применения</h3>
          <p className="hint">
            Обороты записаны римскими цифрами; аккорды приведены как пример для
            тоники C.
          </p>
          <div className="application-list">
            {card.applications.map((application) => (
              <article
                key={application.id}
                className="application-card"
                aria-labelledby={`application-${application.id}`}
              >
                <h4 id={`application-${application.id}`}>
                  {application.title}
                </h4>
                <p className="application-chords">
                  {`${application.romanNumerals} · ${application.chordsInC}`}
                </p>
                <p>{application.description}</p>
              </article>
            ))}
          </div>
        </section>
      </Card>
    </div>
  );
}
