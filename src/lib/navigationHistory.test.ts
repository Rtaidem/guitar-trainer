import { describe, expect, it } from 'vitest';
import {
  goBack,
  INITIAL_NAVIGATION_STATE,
  navigateTo,
  type NavigationState,
} from './navigationHistory';

describe('navigationHistory', () => {
  it('starts on the tuner with an empty history', () => {
    expect(INITIAL_NAVIGATION_STATE).toEqual({
      activeSection: 'tuner',
      history: [],
    });
  });

  it('ignores navigating to the active section', () => {
    const next = navigateTo(INITIAL_NAVIGATION_STATE, 'tuner');
    expect(next).toBe(INITIAL_NAVIGATION_STATE);
  });

  it('remembers visited sections in order', () => {
    let state = navigateTo(INITIAL_NAVIGATION_STATE, 'lessons');
    state = navigateTo(state, 'modes');
    state = navigateTo(state, 'metronome');
    expect(state.activeSection).toBe('metronome');
    expect(state.history).toEqual(['tuner', 'lessons', 'modes']);
  });

  it('returns to the previous section on back', () => {
    let state = navigateTo(INITIAL_NAVIGATION_STATE, 'modes');
    state = navigateTo(state, 'fretboard');

    const first = goBack(state);
    expect(first.handled).toBe(true);
    expect(first.state).toEqual({
      activeSection: 'modes',
      history: ['tuner'],
    });

    const second = goBack(first.state);
    expect(second.handled).toBe(true);
    expect(second.state).toEqual({
      activeSection: 'tuner',
      history: [],
    });
  });

  it('returns to the tuner from another section without history', () => {
    const state: NavigationState = {
      activeSection: 'lessons',
      history: [],
    };
    const result = goBack(state);
    expect(result.handled).toBe(true);
    expect(result.state).toEqual({
      activeSection: 'tuner',
      history: [],
    });
  });

  it('reports back as unhandled on the tuner without history', () => {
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
      history: ['tuner', 'modes'],
    });
  });
});
