import { afterEach, describe, expect, it } from 'vitest';
import { isNativePlatform } from './platform';

type NativeWindow = Window & {
  Capacitor?: { isNativePlatform?: () => boolean };
  androidBridge?: unknown;
};

describe('isNativePlatform', () => {
  afterEach(() => {
    const scopedWindow = window as NativeWindow;
    delete scopedWindow.Capacitor;
    delete scopedWindow.androidBridge;
  });

  it('returns false without a native runtime', () => {
    expect(isNativePlatform()).toBe(false);
  });

  it('uses the Capacitor global when present', () => {
    (window as NativeWindow).Capacitor = { isNativePlatform: () => true };
    expect(isNativePlatform()).toBe(true);

    (window as NativeWindow).Capacitor = { isNativePlatform: () => false };
    expect(isNativePlatform()).toBe(false);
  });

  it('treats the Capacitor 9 androidBridge as native', () => {
    (window as NativeWindow).androidBridge = {};
    expect(isNativePlatform()).toBe(true);
  });

  it('prefers the Capacitor global over androidBridge when both exist', () => {
    (window as NativeWindow).androidBridge = {};
    (window as NativeWindow).Capacitor = { isNativePlatform: () => false };
    expect(isNativePlatform()).toBe(false);
  });
});
