import { useMemo, useState } from 'react';
import { AppShell } from './components/AppShell';
import { SectionPlaceholder } from './components/SectionPlaceholder';
import type { LessonId } from './content';
import { parseNote, type SpelledNote } from './domain/music';
import { CircleScreen } from './features/circle/CircleScreen';
import { LessonsScreen } from './features/lessons/LessonsScreen';
import type { SectionId } from './lib/sections';
import { createProgressStore } from './lib/storage';

export function App() {
  const progressStore = useMemo(() => createProgressStore(), []);
  const [activeSection, setActiveSection] = useState<SectionId>('circle');
  const [selectedTonic, setSelectedTonic] = useState<SpelledNote>(() =>
    parseNote('C'),
  );
  const [completedLessonIds, setCompletedLessonIds] = useState<
    readonly LessonId[]
  >(() => progressStore.load().completedLessonIds);

  const handleToggleLessonCompleted = (
    lessonId: LessonId,
    completed: boolean,
  ): void => {
    const next = progressStore.setLessonCompleted(lessonId, completed);
    setCompletedLessonIds(next.completedLessonIds);
  };

  const handleOpenSectionWithTonic = (
    section: 'modes' | 'fretboard',
    tonic: SpelledNote,
  ): void => {
    setSelectedTonic(tonic);
    setActiveSection(section);
  };

  let content;
  if (activeSection === 'circle') {
    content = (
      <CircleScreen
        selectedTonic={selectedTonic}
        onSelectTonic={setSelectedTonic}
        onOpenSection={handleOpenSectionWithTonic}
      />
    );
  } else if (activeSection === 'lessons') {
    content = (
      <LessonsScreen
        completedLessonIds={completedLessonIds}
        onToggleLessonCompleted={handleToggleLessonCompleted}
      />
    );
  } else if (activeSection === 'metronome') {
    content = <SectionPlaceholder section="metronome" />;
  } else {
    content = (
      <SectionPlaceholder section={activeSection} tonic={selectedTonic} />
    );
  }

  return (
    <AppShell activeSection={activeSection} onNavigate={setActiveSection}>
      {content}
    </AppShell>
  );
}
