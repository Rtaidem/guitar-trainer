import { describe, expect, it, vi } from 'vitest';

const { registerSW } = vi.hoisted(() => ({ registerSW: vi.fn() }));
vi.mock('virtual:pwa-register', () => ({ registerSW }));

import { loadRegisterServiceWorker } from './loadRegister';

describe('loadRegisterServiceWorker', () => {
  it('returns the registerSW function from the PWA virtual module', async () => {
    const register = await loadRegisterServiceWorker();
    expect(register).toBe(registerSW);
  });
});
