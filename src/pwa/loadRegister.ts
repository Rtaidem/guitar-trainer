import type { RegisterServiceWorker } from './pwaClient';

export async function loadRegisterServiceWorker(): Promise<RegisterServiceWorker> {
  const { registerSW } = await import('virtual:pwa-register');
  return registerSW;
}
