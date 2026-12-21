import type { SectionId } from './sections';

export interface NavigationState {
  readonly activeSection: SectionId;
  readonly history: readonly SectionId[];
}

export const INITIAL_NAVIGATION_STATE: NavigationState = {
  activeSection: 'circle',
  history: [],
};

export function navigateTo(
  state: NavigationState,
  section: SectionId,
): NavigationState {
  if (section === state.activeSection) {
    return state;
  }
  return {
    activeSection: section,
    history: [...state.history, state.activeSection],
  };
}

export interface BackResult {
  readonly state: NavigationState;
  readonly handled: boolean;
}

export function goBack(state: NavigationState): BackResult {
  const previous = state.history[state.history.length - 1];
  if (previous !== undefined) {
    return {
      state: {
        activeSection: previous,
        history: state.history.slice(0, -1),
      },
      handled: true,
    };
  }
  if (state.activeSection !== 'circle') {
    return {
      state: INITIAL_NAVIGATION_STATE,
      handled: true,
    };
  }
  return { state, handled: false };
}
