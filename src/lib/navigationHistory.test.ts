import { describe, expect, it } from 'vitest';
import {
  goBack,
  INITIAL_NAVIGATION_STATE,
  navigateTo,
  type NavigationState,
} from './navigationHistory';

describe('navigationHistory', () => {
  it('starts on the circle with an empty history', () => {
    expect(INITIAL_NAVIGATION_STATE).toEqual({
      activeSection: 'circle',
      history: [],
    });
  });

  it('ignores navigating to the active section', () => {
    const next = navigateTo(INITIAL_NAVIGATION_STATE, 'circle');
    expect(next).toBe(INITIAL_NAVIGATION_STATE);
  });

  it('remembers visited sections in order', () => {
    let state = navigateTo(INITIAL_NAVIGATION_STATE, 'lessons');
    state = navigateTo(state, 'modes');
    state = navigateTo(state, 'metronome');
    expect(state.activeSection).toBe('metronome');
    expect(state.history).toEqual(['circle', 'lessons', 'modes']);
  });

  it('returns to the previous section on back', () => {
    let state = navigateTo(INITIAL_NAVIGATION_STATE, 'modes');
    state = navigateTo(state, 'fretboard');

    const first = goBack(state);
    expect(first.handled).toBe(true);
    expect(first.state).toEqual({
      activeSection: 'modes',
      history: ['circle'],
    });

    const second = goBack(first.state);
    expect(second.handled).toBe(true);
    expect(second.state).toEqual({
      activeSection: 'circle',
      history: [],
    });
  });

  it('returns to the circle from another section without history', () => {
    const state: NavigationState = {
      activeSection: 'lessons',
      history: [],
    };
    const result = goBack(state);
    expect(result.handled).toBe(true);
    expect(result.state).toEqual({
      activeSection: 'circle',
      history: [],
    });
  });

  it('reports back as unhandled on the circle without history', () => {
    const result = goBack(INITIAL_NAVIGATION_STATE);
    expect(result.handled).toBe(false);
    expect(result.state).toBe(INITIAL_NAVIGATION_STATE);
  });

  it('drops forward history after going back and navigating again', () => {
    let state = navigateTo(INITIAL_NAVIGATION_STATE, 'modes');
    state = navigateTo(state, 'fretboard');
    const back = goBack(state);
    const next = navigateTo(back.state, 'lessons');
    expect(next).toEqual({
      activeSection: 'lessons',
      history: ['circle', 'modes'],
    });
  });
});
