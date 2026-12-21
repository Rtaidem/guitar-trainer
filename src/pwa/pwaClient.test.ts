import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createPwaClient,
  getPwaEnvironment,
  type PwaClientCallbacks,
  type PwaRegisterOptions,
  type RegisterServiceWorker,
  type UpdateServiceWorker,
} from './pwaClient';

function createCallbacks(): PwaClientCallbacks {
  return {
    onNeedRefresh: vi.fn(),
    onOfflineReady: vi.fn(),
    onError: vi.fn(),
  };
}

const productionEnvironment = {
  isProduction: true,
  isNative: false,
  hasServiceWorker: true,
};

type CapacitorWindow = Window & {
  Capacitor?: { isNativePlatform?: () => boolean };
};

function setCapacitor(value: CapacitorWindow['Capacitor']): void {
  const scopedWindow = window as CapacitorWindow;
  if (value === undefined) {
    delete scopedWindow.Capacitor;
  } else {
    scopedWindow.Capacitor = value;
  }
}

describe('getPwaEnvironment', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    setCapacitor(undefined);
  });

  it('reports the test environment as non-production', () => {
    const environment = getPwaEnvironment();
    expect(environment.isProduction).toBe(false);
    expect(environment.isNative).toBe(false);
    expect(environment.hasServiceWorker).toBe(
      'serviceWorker' in navigator,
    );
  });

  it('detects the Capacitor native runtime', () => {
    setCapacitor({ isNativePlatform: () => true });
    expect(getPwaEnvironment().isNative).toBe(true);

    setCapacitor({ isNativePlatform: () => false });
    expect(getPwaEnvironment().isNative).toBe(false);

    setCapacitor({});
    expect(getPwaEnvironment().isNative).toBe(false);
  });
});

describe('createPwaClient', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('does not register the service worker outside production', async () => {
    const loadRegister = vi.fn();
    const callbacks = createCallbacks();
    const client = createPwaClient(
      callbacks,
      { ...productionEnvironment, isProduction: false },
      loadRegister,
    );

    await client.update();
    client.dispose();
    await Promise.resolve();

    expect(loadRegister).not.toHaveBeenCalled();
    expect(callbacks.onNeedRefresh).not.toHaveBeenCalled();
  });

  it('does not register the service worker in the native runtime', async () => {
    const loadRegister = vi.fn();
    const client = createPwaClient(
      createCallbacks(),
      { ...productionEnvironment, isNative: true },
      loadRegister,
    );
    await client.update();
    client.dispose();
    await Promise.resolve();
    expect(loadRegister).not.toHaveBeenCalled();
  });

  it('does not register the service worker when serviceWorker is unavailable', async () => {
    const loadRegister = vi.fn();
    const client = createPwaClient(
      createCallbacks(),
      { ...productionEnvironment, hasServiceWorker: false },
      loadRegister,
    );
    await client.update();
    client.dispose();
    await Promise.resolve();
    expect(loadRegister).not.toHaveBeenCalled();
  });

  it('registers in production, forwards prompts and triggers updates', async () => {
    const updateSW = vi.fn(async () => {});
    let capturedOptions: PwaRegisterOptions | undefined;
    const register: RegisterServiceWorker = vi.fn((options) => {
      capturedOptions = options;
      return updateSW;
    });
    const loadRegister = vi.fn(async () => register);
    const callbacks = createCallbacks();

    const client = createPwaClient(
      callbacks,
      productionEnvironment,
      loadRegister,
    );
    await Promise.resolve();
    await Promise.resolve();

    expect(loadRegister).toHaveBeenCalledTimes(1);
    expect(register).toHaveBeenCalledTimes(1);
    expect(capturedOptions?.immediate).toBe(true);

    capturedOptions?.onNeedRefresh?.();
    expect(callbacks.onNeedRefresh).toHaveBeenCalledTimes(1);
    capturedOptions?.onOfflineReady?.();
    expect(callbacks.onOfflineReady).toHaveBeenCalledTimes(1);
    const registrationError = new Error('register failed');
    capturedOptions?.onRegisterError?.(registrationError);
    expect(callbacks.onError).toHaveBeenCalledWith(registrationError);

    await client.update();
    expect(updateSW).toHaveBeenCalledWith(true);

    client.dispose();
    capturedOptions?.onNeedRefresh?.();
    expect(callbacks.onNeedRefresh).toHaveBeenCalledTimes(1);
    await client.update();
    expect(updateSW).toHaveBeenCalledTimes(1);
  });

  it('registers synchronously when the loader resolves synchronously', async () => {
    const updateSW: UpdateServiceWorker = vi.fn(async () => {});
    const register: RegisterServiceWorker = vi.fn(() => updateSW);
    const callbacks = createCallbacks();
    const client = createPwaClient(
      callbacks,
      productionEnvironment,
      async () => register,
    );
    await Promise.resolve();
    await Promise.resolve();
    await client.update();
    expect(updateSW).toHaveBeenCalledWith(true);
    client.dispose();
  });

  it('does not register if disposed before loading finishes', async () => {
    let resolveLoader: ((register: RegisterServiceWorker) => void) | undefined;
    const loadRegister = vi.fn(
      () =>
        new Promise<RegisterServiceWorker>((resolve) => {
          resolveLoader = resolve;
        }),
    );
    const register: RegisterServiceWorker = vi.fn();
    const callbacks = createCallbacks();
    const client = createPwaClient(
      callbacks,
      productionEnvironment,
      loadRegister,
    );

    client.dispose();
    resolveLoader?.(register);
    await Promise.resolve();
    await Promise.resolve();

    expect(register).not.toHaveBeenCalled();
    expect(callbacks.onError).not.toHaveBeenCalled();
  });

  it('reports loader failures through onError', async () => {
    const failure = new Error('chunk failed');
    const callbacks = createCallbacks();
    const loadRegister = vi.fn(async () => {
      throw failure;
    });
    const client = createPwaClient(
      callbacks,
      productionEnvironment,
      loadRegister,
    );
    await Promise.resolve();
    await Promise.resolve();
    expect(callbacks.onError).toHaveBeenCalledWith(failure);
    client.dispose();
  });

  it('reports synchronous registration failures through onError', async () => {
    const failure = new Error('register threw');
    const callbacks = createCallbacks();
    const register: RegisterServiceWorker = () => {
      throw failure;
    };
    const client = createPwaClient(callbacks, productionEnvironment, async () => register);
    await Promise.resolve();
    await Promise.resolve();
    expect(callbacks.onError).toHaveBeenCalledWith(failure);
    client.dispose();
  });
});
