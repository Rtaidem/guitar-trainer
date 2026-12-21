import { App } from '@capacitor/app';
import { isNativePlatform } from '../lib/platform';

/**
 * Registers the Android hardware back button handler in the native runtime.
 * The callback returns true when it handled the press; otherwise the app exits.
 * Returns a cleanup function that removes the native listener.
 */
export function registerNativeBackButton(onBack: () => boolean): () => void {
  if (!isNativePlatform()) {
    return () => {};
  }

  let disposed = false;
  let removeListener: (() => Promise<void>) | undefined;

  void App.addListener('backButton', () => {
    if (disposed) {
      return;
    }
    if (!onBack()) {
      void App.exitApp().catch(() => {
        /* Exiting is best-effort; the system closes the activity anyway. */
      });
    }
  })
    .then((handle) => {
      if (disposed) {
        void handle.remove();
        return;
      }
      removeListener = () => handle.remove();
    })
    .catch(() => {
      /* A missing native plugin must not break the web UI. */
    });

  return () => {
    disposed = true;
    const remove = removeListener;
    removeListener = undefined;
    void remove?.();
  };
}
