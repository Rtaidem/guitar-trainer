import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  usePwaUpdates,
  type UsePwaUpdatesOptions,
} from './usePwaUpdates';
import type {
  PwaRegisterOptions,
  RegisterServiceWorker,
} from './pwaClient';

function Harness({ options }: { readonly options?: UsePwaUpdatesOptions }) {
  const state = usePwaUpdates(options);
  return (
    <div>
      <span data-testid="need-refresh">{String(state.needRefresh)}</span>
      <span data-testid="offline-ready">{String(state.offlineReady)}</span>
      <span data-testid="registration-error">
        {String(state.registrationError)}
      </span>
      <button type="button" onClick={state.applyUpdate}>
        apply
      </button>
      <button type="button" onClick={state.dismissNeedRefresh}>
        dismiss-refresh
      </button>
      <button type="button" onClick={state.dismissOfflineReady}>
        dismiss-offline
      </button>
    </div>
  );
}

const productionEnvironment = {
  isProduction: true,
  isNative: false,
  hasServiceWorker: true,
};

describe('usePwaUpdates', () => {
  it('exposes update and offline notifications only in production', async () => {
    const updateSW = vi.fn(async () => {});
    let captured: PwaRegisterOptions | undefined;
    const register: RegisterServiceWorker = vi.fn((options) => {
      captured = options;
      return updateSW;
    });
    const loadRegister = vi.fn(async () => register);

    render(
      <Harness
        options={{
          environment: productionEnvironment,
          loadRegister,
        }}
      />,
    );
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(loadRegister).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('need-refresh')).toHaveTextContent('false');
    expect(screen.getByTestId('offline-ready')).toHaveTextContent('false');

    act(() => {
      captured?.onNeedRefresh?.();
    });
    expect(screen.getByTestId('need-refresh')).toHaveTextContent('true');
    fireEvent.click(screen.getByRole('button', { name: 'dismiss-refresh' }));
    expect(screen.getByTestId('need-refresh')).toHaveTextContent('false');

    act(() => {
      captured?.onOfflineReady?.();
    });
    expect(screen.getByTestId('offline-ready')).toHaveTextContent('true');
    fireEvent.click(screen.getByRole('button', { name: 'dismiss-offline' }));
    expect(screen.getByTestId('offline-ready')).toHaveTextContent('false');

    fireEvent.click(screen.getByRole('button', { name: 'apply' }));
    expect(updateSW).toHaveBeenCalledWith(true);

    act(() => {
      captured?.onRegisterError?.(new Error('failed'));
    });
    expect(screen.getByTestId('registration-error')).toHaveTextContent('true');
  });

  it('does nothing when service worker registration is disabled', async () => {
    const loadRegister = vi.fn();
    render(
      <Harness
        options={{
          environment: { ...productionEnvironment, isProduction: false },
          loadRegister,
        }}
      />,
    );
    await act(async () => {
      await Promise.resolve();
    });

    expect(loadRegister).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'apply' }));
    expect(screen.getByTestId('need-refresh')).toHaveTextContent('false');
  });

  it('disposes the PWA client on unmount', async () => {
    const updateSW = vi.fn(async () => {});
    let captured: PwaRegisterOptions | undefined;
    const register: RegisterServiceWorker = vi.fn((options) => {
      captured = options;
      return updateSW;
    });
    const { unmount } = render(
      <Harness
        options={{
          environment: productionEnvironment,
          loadRegister: async () => register,
        }}
      />,
    );
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    unmount();
    act(() => {
      captured?.onNeedRefresh?.();
    });
    expect(updateSW).not.toHaveBeenCalled();
  });
});
