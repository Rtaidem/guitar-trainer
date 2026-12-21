import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useNativeBackButton } from './useNativeBackButton';

const bridgeMocks = vi.hoisted(() => ({
  registerNativeBackButton: vi.fn(),
}));

vi.mock('./nativeBridge', () => ({
  registerNativeBackButton: bridgeMocks.registerNativeBackButton,
}));

describe('useNativeBackButton', () => {
  afterEach(() => {
    bridgeMocks.registerNativeBackButton.mockReset();
  });

  it('registers once, calls the latest handler and cleans up', () => {
    const cleanup = vi.fn();
    let registered: (() => boolean) | undefined;
    bridgeMocks.registerNativeBackButton.mockImplementation(
      (handler: () => boolean) => {
        registered = handler;
        return cleanup;
      },
    );
    const first = vi.fn(() => false);

    const { rerender, unmount } = renderHook(
      ({ handler }) => useNativeBackButton(handler),
      { initialProps: { handler: first } },
    );

    expect(bridgeMocks.registerNativeBackButton).toHaveBeenCalledTimes(1);
    expect(registered?.()).toBe(false);
    expect(first).toHaveBeenCalledTimes(1);

    const second = vi.fn(() => true);
    rerender({ handler: second });

    expect(bridgeMocks.registerNativeBackButton).toHaveBeenCalledTimes(1);
    expect(registered?.()).toBe(true);
    expect(second).toHaveBeenCalledTimes(1);

    unmount();
    expect(cleanup).toHaveBeenCalledTimes(1);
  });
});
