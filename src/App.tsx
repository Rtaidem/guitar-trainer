import { useMemo, useRef, useState } from 'react';
import { AppShell } from './components/AppShell';
import type { LessonId } from './content';
import {
  getCircleKeySelection,
  parseNote,
  type KeyQuality,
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

interface CircleKeyState {
  readonly tonic: SpelledNote;
  readonly quality: KeyQuality;
}

function circleQualityForScale(scaleId: ScaleId): KeyQuality {
  return scaleId === 'aeolian' || scaleId === 'minorPentatonic'
    ? 'minor'
    : 'major';
}

function toCircleKey(tonic: SpelledNote, scaleId: ScaleId): CircleKeyState {
  const quality = circleQualityForScale(scaleId);
  return {
    tonic: getCircleKeySelection(tonic, quality).tonic,
    quality,
  };
}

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
  const selectionRef = useRef<{ tonic: SpelledNote; scaleId: ScaleId }>({
    tonic: parseNote('C'),
    scaleId: 'ionian',
  });
  const [circleKey, setCircleKey] = useState<CircleKeyState>(() => ({
    tonic: parseNote('C'),
    quality: 'major',
  }));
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

  /** Keeps the shared tonic/scale selection and the circle selection in sync. */
  const updateSelection = (tonic: SpelledNote, scaleId: ScaleId): void => {
    selectionRef.current = { tonic, scaleId };
    setSelectedTonic(tonic);
    setSelectedScaleId(scaleId);
    setCircleKey(toCircleKey(tonic, scaleId));
  };

  const handleSelectCircleKey = (
    tonic: SpelledNote,
    quality: KeyQuality,
  ): void => {
    const selection = getCircleKeySelection(tonic, quality);
    const scaleId: ScaleId = quality === 'minor' ? 'aeolian' : 'ionian';
    selectionRef.current = { tonic: selection.tonic, scaleId };
    setSelectedTonic(selection.tonic);
    setSelectedScaleId(scaleId);
    setCircleKey({ tonic: selection.tonic, quality });
  };

  const handleOpenFromCircle = (
    section: 'modes' | 'fretboard',
    tonic: SpelledNote,
    scaleId: ScaleId,
  ): void => {
    updateSelection(tonic, scaleId);
    navigate(section);
  };

  const handleScaleSelectTonic = (tonic: SpelledNote): void => {
    updateSelection(tonic, selectionRef.current.scaleId);
  };

  const handleScaleSelect = (scaleId: ScaleId): void => {
    updateSelection(selectionRef.current.tonic, scaleId);
  };

  const handleOpenFretboard = (
    tonic: SpelledNote,
    scaleId: ScaleId,
  ): void => {
    updateSelection(tonic, scaleId);
    navigate('fretboard');
  };

  let content;
  if (activeSection === 'circle') {
    content = (
      <CircleScreen
        selectedTonic={circleKey.tonic}
        selectedQuality={circleKey.quality}
        onSelectKey={handleSelectCircleKey}
        onOpenSection={handleOpenFromCircle}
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
        onSelectTonic={handleScaleSelectTonic}
        onSelectScale={handleScaleSelect}
        onOpenFretboard={handleOpenFretboard}
      />
    );
  } else if (activeSection === 'fretboard') {
    content = (
      <FretboardScreen
        selectedTonic={selectedTonic}
        selectedScaleId={selectedScaleId}
        onSelectTonic={handleScaleSelectTonic}
        onSelectScale={handleScaleSelect}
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
