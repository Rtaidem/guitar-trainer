import { SCALE_CARDS } from '../content';
import type { ScaleId } from '../domain/music';
import { Button } from './ui/Button';

export interface ScalePickerProps {
  readonly value: ScaleId;
  readonly onChange: (scaleId: ScaleId) => void;
}

export function ScalePicker({ value, onChange }: ScalePickerProps) {
  return (
    <div className="picker-block">
      <h3 className="picker-title">Звукоряд</h3>
      <div className="scale-picker" role="group" aria-label="Звукоряд">
        {SCALE_CARDS.map((card) => {
          const active = card.id === value;
          return (
            <Button
              key={card.id}
              variant="ghost"
              className={
                active
                  ? 'scale-option scale-option--active'
                  : 'scale-option'
              }
              aria-pressed={active}
              onClick={() => onChange(card.id)}
            >
              {card.russianName}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
