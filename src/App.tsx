import { useMemo, useRef, useState } from 'react';
import { AppShell } from './components/AppShell';
import type { LessonId } from './content';
import {
  parseNote,
  type ScaleId,
  type SpelledNote,
} from './domain/music';
import { CircleScreen } from './features/circle/CircleScreen';
import { FretboardScreen } from './features/fretboard/FretboardScreen';
import { LessonsScreen } from './features/lessons/LessonsScreen';
import { MetronomeScreen } from './features/metronome/MetronomeScreen';
import { ModesScreen } from './features/modes/ModesScreen';
import {
  goBack,
  INITIAL_NAVIGATION_STATE,
  navigateTo,
  type NavigationState,
} from './lib/navigationHistory';
import type { SectionId } from './lib/sections';
import { createProgressStore } from './lib/storage';
import { useNativeBackButton } from './native/useNativeBackButton';
import { PwaNotices } from './pwa/PwaNotices';
import { usePwaUpdates } from './pwa/usePwaUpdates';

export function App() {
  const progressStore = useMemo(() => createProgressStore(), []);
  const [navigation, setNavigation] = useState<NavigationState>(
    INITIAL_NAVIGATION_STATE,
  );
  const navigationRef = useRef<NavigationState>(INITIAL_NAVIGATION_STATE);
  const [selectedTonic, setSelectedTonic] = useState<SpelledNote>(() =>
    parseNote('C'),
  );
  const [selectedScaleId, setSelectedScaleId] = useState<ScaleId>('ionian');
  const [completedLessonIds, setCompletedLessonIds] = useState<
    readonly LessonId[]
  >(() => progressStore.load().completedLessonIds);
  const pwaUpdates = usePwaUpdates();

  const commitNavigation = (next: NavigationState): void => {
    navigationRef.current = next;
    setNavigation(next);
  };

  const navigate = (section: SectionId): void => {
    const current = navigationRef.current;
    const next = navigateTo(current, section);
    if (next !== current) {
      commitNavigation(next);
    }
  };

  useNativeBackButton(() => {
    const result = goBack(navigationRef.current);
    if (result.handled) {
      commitNavigation(result.state);
    }
    return result.handled;
  });

  const activeSection = navigation.activeSection;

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
    navigate(section);
  };

  const handleOpenFretboard = (
    tonic: SpelledNote,
    scaleId: ScaleId,
  ): void => {
    setSelectedTonic(tonic);
    setSelectedScaleId(scaleId);
    navigate('fretboard');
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
  } else if (activeSection === 'modes') {
    content = (
      <ModesScreen
        selectedTonic={selectedTonic}
        selectedScaleId={selectedScaleId}
        onSelectTonic={setSelectedTonic}
        onSelectScale={setSelectedScaleId}
        onOpenFretboard={handleOpenFretboard}
      />
    );
  } else if (activeSection === 'fretboard') {
    content = (
      <FretboardScreen
        selectedTonic={selectedTonic}
        selectedScaleId={selectedScaleId}
        onSelectTonic={setSelectedTonic}
        onSelectScale={setSelectedScaleId}
      />
    );
  } else {
    content = <MetronomeScreen />;
  }

  return (
    <>
      <PwaNotices
        needRefresh={pwaUpdates.needRefresh}
        offlineReady={pwaUpdates.offlineReady}
        onUpdate={pwaUpdates.applyUpdate}
        onDismissRefresh={pwaUpdates.dismissNeedRefresh}
        onDismissOffline={pwaUpdates.dismissOfflineReady}
      />
      <AppShell activeSection={activeSection} onNavigate={navigate}>
        {content}
      </AppShell>
    </>
  );
}
