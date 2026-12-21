import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PwaInstallButton } from './PwaInstallButton';

interface BeforeInstallPromptLikeEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

function createInstallPromptEvent(
  options: {
    outcome?: 'accepted' | 'dismissed';
    promptError?: Error;
  } = {},
): {
  event: BeforeInstallPromptLikeEvent;
  prompt: ReturnType<typeof vi.fn>;
} {
  const prompt = options.promptError
    ? vi.fn(async () => {
        throw options.promptError;
      })
    : vi.fn(async () => {});
  const event = new Event('beforeinstallprompt', { cancelable: true });
  Object.assign(event, {
    prompt,
    userChoice: Promise.resolve({
      outcome: options.outcome ?? 'accepted',
      platform: 'web',
    }),
  });
  return { event: event as BeforeInstallPromptLikeEvent, prompt };
}

describe('PwaInstallButton', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('is hidden until the browser fires beforeinstallprompt', () => {
    render(<PwaInstallButton />);

    expect(
      screen.queryByRole('button', { name: 'Установить приложение' }),
    ).not.toBeInTheDocument();

    const { event } = createInstallPromptEvent();
    fireEvent(window, event);

    expect(event.defaultPrevented).toBe(true);
    expect(
      screen.getByRole('button', { name: 'Установить приложение' }),
    ).toBeInTheDocument();
  });

  it('calls prompt and hides the button after the installation choice', async () => {
    render(<PwaInstallButton />);
    const { event, prompt } = createInstallPromptEvent();
    fireEvent(window, event);

    fireEvent.click(
      screen.getByRole('button', { name: 'Установить приложение' }),
    );

    expect(prompt).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: 'Установить приложение' }),
      ).not.toBeInTheDocument();
    });
  });

  it('hides the button after appinstalled and ignores malformed events', () => {
    render(<PwaInstallButton />);

    const malformed = new Event('beforeinstallprompt', { cancelable: true });
    fireEvent(window, malformed);
    expect(malformed.defaultPrevented).toBe(false);
    expect(
      screen.queryByRole('button', { name: 'Установить приложение' }),
    ).not.toBeInTheDocument();

    const { event } = createInstallPromptEvent();
    fireEvent(window, event);
    expect(
      screen.getByRole('button', { name: 'Установить приложение' }),
    ).toBeInTheDocument();

    fireEvent(window, new Event('appinstalled'));
    expect(
      screen.queryByRole('button', { name: 'Установить приложение' }),
    ).not.toBeInTheDocument();
  });

  it('hides the button even when the browser prompt rejects', async () => {
    render(<PwaInstallButton />);
    const { event } = createInstallPromptEvent({
      promptError: new Error('prompt failed'),
    });
    fireEvent(window, event);

    fireEvent.click(
      screen.getByRole('button', { name: 'Установить приложение' }),
    );

    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: 'Установить приложение' }),
      ).not.toBeInTheDocument();
    });
  });

  it('stays hidden in the native runtime even if beforeinstallprompt fires', () => {
    const scopedWindow = window as Window & {
      Capacitor?: { isNativePlatform?: () => boolean };
    };
    scopedWindow.Capacitor = { isNativePlatform: () => true };
    try {
      render(<PwaInstallButton />);

      const { event } = createInstallPromptEvent();
      fireEvent(window, event);

      expect(
        screen.queryByRole('button', { name: 'Установить приложение' }),
      ).not.toBeInTheDocument();
    } finally {
      delete scopedWindow.Capacitor;
    }
  });
});
