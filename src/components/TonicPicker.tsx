import type { ScaleId, SpelledNote } from '../domain/music';
import { formatNote, notePitchClass } from '../domain/music';
import {
  TONIC_PITCH_CLASSES,
  getSpellingAlternatives,
  getTonicChoices,
  selectPitchClassTonic,
} from '../lib/scaleSelection';
import { Button } from './ui/Button';
import { SegmentedControl } from './ui/SegmentedControl';

export interface TonicPickerProps {
  readonly scaleId: ScaleId;
  readonly tonic: SpelledNote;
  readonly onSelectTonic: (tonic: SpelledNote) => void;
}

export function TonicPicker({
  scaleId,
  tonic,
  onSelectTonic,
}: TonicPickerProps) {
  const choices = getTonicChoices(scaleId);
  const currentPitchClass = notePitchClass(tonic);
  const alternatives = getSpellingAlternatives(tonic, scaleId);

  const handleSpellingChange = (value: string): void => {
    const next = alternatives.find((note) => formatNote(note) === value);
    if (next) {
      onSelectTonic(next);
    }
  };

  return (
    <div className="picker-block">
      <h3 className="picker-title">Тоника</h3>
      <div className="tonic-picker" role="group" aria-label="Тоника">
        {TONIC_PITCH_CLASSES.map((pitchClass) => {
          const active = pitchClass === currentPitchClass;
          const note = active ? tonic : choices[pitchClass];
          return (
            <Button
              key={pitchClass}
              variant="ghost"
              className={
                active
                  ? 'tonic-option tonic-option--active'
                  : 'tonic-option'
              }
              aria-pressed={active}
              onClick={() =>
                onSelectTonic(
                  selectPitchClassTonic(tonic, pitchClass, scaleId),
                )
              }
            >
              {formatNote(note)}
            </Button>
          );
        })}
      </div>

      {alternatives.length > 1 ? (
        <div className="spelling-picker">
          <SegmentedControl
            label="Написание тоники"
            value={formatNote(tonic)}
            options={alternatives.map((note) => {
              const name = formatNote(note);
              return { value: name, label: name };
            })}
            onChange={handleSpellingChange}
          />
        </div>
      ) : null}
    </div>
  );
}
