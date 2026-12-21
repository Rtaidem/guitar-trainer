import { useEffect, useState } from 'react';
import { isNativePlatform } from '../lib/platform';
import { Button } from './ui/Button';

interface BeforeInstallPromptEvent extends Event {
  readonly prompt: () => Promise<void>;
  readonly userChoice: Promise<{
    readonly outcome: 'accepted' | 'dismissed';
    readonly platform: string;
  }>;
}

function isInstallPromptEvent(event: Event): event is BeforeInstallPromptEvent {
  const candidate = event as Partial<BeforeInstallPromptEvent>;
  return (
    typeof candidate.prompt === 'function' &&
    typeof candidate.userChoice?.then === 'function'
  );
}

export function PwaInstallButton() {
  const [promptEvent, setPromptEvent] =
    useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if (isNativePlatform()) {
      return;
    }
    const handleBeforeInstallPrompt = (event: Event): void => {
      if (!isInstallPromptEvent(event)) {
        return;
      }
      event.preventDefault();
      setPromptEvent(event);
    };
    const handleInstalled = (): void => {
      setPromptEvent(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt,
      );
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  if (!promptEvent) {
    return null;
  }

  const handleInstall = async (): Promise<void> => {
    try {
      await promptEvent.prompt();
      await promptEvent.userChoice;
    } catch {
      /* The browser may reject a prompt if the app is already installed. */
    } finally {
      setPromptEvent(null);
    }
  };

  return (
    <Button
      variant="secondary"
      className="pwa-install-button"
      onClick={() => {
        void handleInstall();
      }}
    >
      Установить приложение
    </Button>
  );
}
