import { test as base, expect } from '@playwright/test';

export interface Diagnostics {
  readonly consoleErrors: string[];
  readonly pageErrors: string[];
  readonly requests: string[];
  readonly localOrigin: string;
}

function isAllowedUrl(url: string, localOrigin: string): boolean {
  if (url.startsWith('data:') || url.startsWith('blob:')) {
    return true;
  }
  try {
    return new URL(url).origin === localOrigin;
  } catch {
    return false;
  }
}

export const test = base.extend<{ diagnostics: Diagnostics }>({
  diagnostics: [
    async ({ page, baseURL }, use) => {
      const localOrigin = new URL(
        baseURL ?? 'http://127.0.0.1:4173',
      ).origin;
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];
      const requests: string[] = [];

      page.on('console', (message) => {
        if (message.type() === 'error') {
          consoleErrors.push(message.text());
        }
      });
      page.on('pageerror', (error) => {
        pageErrors.push(error.message);
      });
      page.on('request', (request) => {
        requests.push(request.url());
      });

      await use({
        consoleErrors,
        pageErrors,
        requests,
        localOrigin,
      });

      const externalRequests = requests.filter(
        (url) => !isAllowedUrl(url, localOrigin),
      );
      expect(externalRequests, 'external network requests').toEqual([]);
      expect(consoleErrors, 'browser console errors').toEqual([]);
      expect(pageErrors, 'uncaught page errors').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
