import { useEffect, useRef, useState } from 'react';
import { loadRegisterServiceWorker } from './loadRegister';
import {
  createPwaClient,
  getPwaEnvironment,
  type LoadRegisterServiceWorker,
  type PwaClient,
  type PwaEnvironment,
} from './pwaClient';

export interface UsePwaUpdatesOptions {
  readonly environment?: PwaEnvironment;
  readonly loadRegister?: LoadRegisterServiceWorker;
}

export interface PwaUpdatesState {
  readonly needRefresh: boolean;
  readonly offlineReady: boolean;
  readonly registrationError: boolean;
  readonly applyUpdate: () => void;
  readonly dismissNeedRefresh: () => void;
  readonly dismissOfflineReady: () => void;
}

export function usePwaUpdates(
  options: UsePwaUpdatesOptions = {},
): PwaUpdatesState {
  const [needRefresh, setNeedRefresh] = useState(false);
  const [offlineReady, setOfflineReady] = useState(false);
  const [registrationError, setRegistrationError] = useState(false);
  const clientRef = useRef<PwaClient | null>(null);

  const environment = options.environment ?? getPwaEnvironment();
  const loadRegister = options.loadRegister ?? loadRegisterServiceWorker;
  const { isProduction, isNative, hasServiceWorker } = environment;

  useEffect(() => {
    const client = createPwaClient(
      {
        onNeedRefresh: () => setNeedRefresh(true),
        onOfflineReady: () => setOfflineReady(true),
        onError: () => setRegistrationError(true),
      },
      { isProduction, isNative, hasServiceWorker },
      loadRegister,
    );
    clientRef.current = client;
    return () => {
      client.dispose();
      if (clientRef.current === client) {
        clientRef.current = null;
      }
    };
  }, [isProduction, isNative, hasServiceWorker, loadRegister]);

  return {
    needRefresh,
    offlineReady,
    registrationError,
    applyUpdate: () => {
      void clientRef.current?.update();
    },
    dismissNeedRefresh: () => setNeedRefresh(false),
    dismissOfflineReady: () => setOfflineReady(false),
  };
}
