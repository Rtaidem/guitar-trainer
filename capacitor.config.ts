import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'ru.guitarcircle.app',
  appName: 'Круг гитариста',
  webDir: 'dist',
  backgroundColor: '#12100e',
  android: {
    backgroundColor: '#12100e',
  },
  plugins: {
    SystemBars: {
      insetsHandling: 'native',
      initialViewportFitValueHint: 'cover',
      style: 'DARK',
      hidden: false,
      animation: 'NONE',
    },
  },
};

export default config;
