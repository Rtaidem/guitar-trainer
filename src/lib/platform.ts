type CapacitorGlobal = {
  readonly isNativePlatform?: () => boolean;
};

type NativeWindow = Window & {
  readonly Capacitor?: CapacitorGlobal;
  readonly androidBridge?: unknown;
};

/**
 * Detects whether the web bundle runs inside the Capacitor native container.
 * The Capacitor 9 Android bridge exposes `window.androidBridge`; older
 * runtimes and tests expose `window.Capacitor.isNativePlatform()`.
 */
export function isNativePlatform(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  const scopedWindow = window as NativeWindow;
  const capacitor = scopedWindow.Capacitor;
  if (typeof capacitor?.isNativePlatform === 'function') {
    return capacitor.isNativePlatform() === true;
  }
  return scopedWindow.androidBridge !== undefined;
}
