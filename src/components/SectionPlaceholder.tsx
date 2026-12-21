import { formatNote, type SpelledNote } from '../domain/music';
import {
  PLACEHOLDER_STAGES,
  SECTION_TITLES,
  type PlaceholderSectionId,
} from '../lib/sections';
import { Card } from './ui/Card';

export interface SectionPlaceholderProps {
  readonly section: PlaceholderSectionId;
  readonly tonic?: SpelledNote;
}

export function SectionPlaceholder({ section, tonic }: SectionPlaceholderProps) {
  const title = SECTION_TITLES[section];
  const stage = PLACEHOLDER_STAGES[section];

  return (
    <div className="screen placeholder-screen">
      <div className="screen-header">
        <p className="eyebrow">Скоро</p>
        <h1>{title}</h1>
      </div>

      <Card className="placeholder-card">
        <p className="placeholder-card__badge">Раздел в разработке</p>
        <p>
          Раздел «{title}» в разработке. Он появится на этапе {stage}.
        </p>
        {section === 'metronome' ? (
          <p className="muted">
            В приложении будет только один звук — метроном через Web Audio API.
          </p>
        ) : null}
        {section !== 'metronome' && tonic ? (
          <p>{`Выбранная тональность: ${formatNote(tonic)}. Она откроется здесь, когда раздел будет готов.`}</p>
        ) : null}
      </Card>
    </div>
  );
}
