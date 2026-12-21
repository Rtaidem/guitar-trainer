import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { registerNativeBackButton } from './nativeBridge';

const appMocks = vi.hoisted(() => ({
  addListener: vi.fn(),
  exitApp: vi.fn(),
}));

vi.mock('@capacitor/app', () => ({
  App: {
    addListener: appMocks.addListener,
    exitApp: appMocks.exitApp,
  },
}));

type NativeWindow = Window & {
  Capacitor?: { isNativePlatform?: () => boolean };
};

function setNativeRuntime(native: boolean): void {
  (window as NativeWindow).Capacitor = {
    isNativePlatform: () => native,
  };
}

describe('registerNativeBackButton', () => {
  beforeEach(() => {
    appMocks.addListener.mockReset();
    appMocks.exitApp.mockReset();
    appMocks.exitApp.mockResolvedValue(undefined);
  });

  afterEach(() => {
    delete (window as NativeWindow).Capacitor;
  });

  it('does nothing outside the native runtime', () => {
    setNativeRuntime(false);
    const cleanup = registerNativeBackButton(() => true);
    expect(appMocks.addListener).not.toHaveBeenCalled();
    cleanup();
    expect(appMocks.exitApp).not.toHaveBeenCalled();
  });

  it('handles back presses, exits when unhandled and cleans up', async () => {
    setNativeRuntime(true);
    const remove = vi.fn(async () => {});
    let listener: (() => void) | undefined;
    appMocks.addListener.mockImplementation(
      async (_event: string, callback: () => void) => {
        listener = callback;
        return { remove };
      },
    );
    const onBack = vi.fn(() => true);

    const cleanup = registerNativeBackButton(onBack);
    await Promise.resolve();

    expect(appMocks.addListener).toHaveBeenCalledWith(
      'backButton',
      expect.any(Function),
    );

    listener?.();
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(appMocks.exitApp).not.toHaveBeenCalled();

    onBack.mockReturnValue(false);
    listener?.();
    expect(appMocks.exitApp).toHaveBeenCalledTimes(1);

    cleanup();
    await Promise.resolve();
    expect(remove).toHaveBeenCalledTimes(1);

    onBack.mockClear();
    appMocks.exitApp.mockClear();
    listener?.();
    expect(onBack).not.toHaveBeenCalled();
    expect(appMocks.exitApp).not.toHaveBeenCalled();
  });

  it('removes a listener that resolves after cleanup and ignores late callbacks', async () => {
    setNativeRuntime(true);
    const remove = vi.fn(async () => {});
    let resolveListener: ((handle: { remove: () => Promise<void> }) => void) | undefined;
    let listener: (() => void) | undefined;
    appMocks.addListener.mockImplementation(
      (_event: string, callback: () => void) =>
        new Promise<{ remove: () => Promise<void> }>((resolve) => {
          listener = callback;
          resolveListener = resolve;
        }),
    );
    const onBack = vi.fn(() => true);

    const cleanup = registerNativeBackButton(onBack);
    cleanup();
    resolveListener?.({ remove });
    await Promise.resolve();
    await Promise.resolve();

    expect(remove).toHaveBeenCalledTimes(1);

    listener?.();
    expect(onBack).not.toHaveBeenCalled();
  });

  it('ignores listener registration failures', async () => {
    setNativeRuntime(true);
    appMocks.addListener.mockRejectedValue(new Error('App plugin missing'));

    const cleanup = registerNativeBackButton(() => true);
    await Promise.resolve();
    await Promise.resolve();

    expect(() => cleanup()).not.toThrow();
  });
});
