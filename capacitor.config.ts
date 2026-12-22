import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'ru.guitarcircle.app',
  appName: 'Круг гитариста',
  webDir: 'dist',
  backgroundColor: '#0d0f12',
  android: {
    backgroundColor: '#0d0f12',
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
