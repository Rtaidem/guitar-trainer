export interface PwaRegisterOptions {
  readonly immediate?: boolean;
  readonly onNeedRefresh?: () => void;
  readonly onOfflineReady?: () => void;
  readonly onNeedReload?: () => void;
  readonly onRegisteredSW?: (
    swScriptUrl: string,
    registration: ServiceWorkerRegistration | undefined,
  ) => void;
  readonly onRegisterError?: (error: unknown) => void;
}

export type UpdateServiceWorker = (reloadPage?: boolean) => Promise<void>;

export type RegisterServiceWorker = (
  options?: PwaRegisterOptions,
) => UpdateServiceWorker;

export type LoadRegisterServiceWorker = () => Promise<RegisterServiceWorker>;

export interface PwaClientCallbacks {
  readonly onNeedRefresh: () => void;
  readonly onOfflineReady: () => void;
  readonly onError?: (error: unknown) => void;
}

export interface PwaEnvironment {
  readonly isProduction: boolean;
  readonly isNative: boolean;
  readonly hasServiceWorker: boolean;
}

export interface PwaClient {
  readonly update: () => Promise<void>;
  readonly dispose: () => void;
}

type CapacitorGlobal = {
  readonly Capacitor?: {
    readonly isNativePlatform?: () => boolean;
  };
};

function isNativeRuntime(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  const scopedWindow = window as Window & CapacitorGlobal;
  return scopedWindow.Capacitor?.isNativePlatform?.() === true;
}

export function getPwaEnvironment(): PwaEnvironment {
  return {
    isProduction: import.meta.env.PROD,
    isNative: isNativeRuntime(),
    hasServiceWorker:
      typeof navigator !== 'undefined' && 'serviceWorker' in navigator,
  };
}

export function createPwaClient(
  callbacks: PwaClientCallbacks,
  environment: PwaEnvironment,
  loadRegister: LoadRegisterServiceWorker,
): PwaClient {
  const enabled =
    environment.isProduction &&
    !environment.isNative &&
    environment.hasServiceWorker;

  if (!enabled) {
    return {
      update: async () => {},
      dispose: () => {},
    };
  }

  let disposed = false;
  let updateServiceWorker: UpdateServiceWorker | undefined;

  void loadRegister()
    .then((register) => {
      if (disposed) {
        return;
      }
      updateServiceWorker = register({
        immediate: true,
        onNeedRefresh: () => {
          if (!disposed) {
            callbacks.onNeedRefresh();
          }
        },
        onOfflineReady: () => {
          if (!disposed) {
            callbacks.onOfflineReady();
          }
        },
        onRegisterError: (error) => {
          if (!disposed) {
            callbacks.onError?.(error);
          }
        },
      });
    })
    .catch((error: unknown) => {
      if (!disposed) {
        callbacks.onError?.(error);
      }
    });

  return {
    update: async () => {
      if (updateServiceWorker) {
        await updateServiceWorker(true);
      }
    },
    dispose: () => {
      disposed = true;
      updateServiceWorker = undefined;
    },
  };
}
