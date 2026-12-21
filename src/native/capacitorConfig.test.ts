import { describe, expect, it } from 'vitest';
import appConfig from '../../capacitor.config';

describe('capacitor.config.ts', () => {
  it('targets the Android app id, Russian name and built web bundle', () => {
    expect(appConfig.appId).toBe('ru.guitarcircle.app');
    expect(appConfig.appName).toBe('Круг гитариста');
    expect(appConfig.webDir).toBe('dist');
  });

  it('uses the dark application background and system bar style', () => {
    expect(appConfig.backgroundColor).toBe('#12100e');
    expect(appConfig.android?.backgroundColor).toBe('#12100e');
    expect(appConfig.plugins?.SystemBars).toMatchObject({
      insetsHandling: 'native',
      initialViewportFitValueHint: 'cover',
      style: 'DARK',
      hidden: false,
    });
  });
});
