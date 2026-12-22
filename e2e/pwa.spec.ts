import { expect, test } from './fixtures';
import { getBasePath, gotoSection, waitForServiceWorker } from './helpers';

interface ManifestIcon {
  readonly src: string;
  readonly sizes: string;
  readonly type: string;
  readonly purpose?: string;
}

interface WebAppManifest {
  readonly name: string;
  readonly short_name: string;
  readonly description: string;
  readonly start_url: string;
  readonly display: string;
  readonly theme_color: string;
  readonly background_color: string;
  readonly lang: string;
  readonly icons: readonly ManifestIcon[];
}

test('skips the service worker and install button in the Capacitor native runtime', async ({
  page,
  baseURL,
}) => {
  const swPath = `${getBasePath(baseURL)}sw.js`;
  const swRequests: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === swPath) {
      swRequests.push(request.url());
    }
  });
  await page.addInitScript(() => {
    // Capacitor 9 exposes the Android bridge before the web bundle runs.
    (window as unknown as { androidBridge?: unknown }).androidBridge = {};
  });

  await page.goto('./');
  await page.waitForLoadState('networkidle');

  const registrations = await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) {
      return -1;
    }
    const existing = await navigator.serviceWorker.getRegistrations();
    return existing.length;
  });
  expect(registrations).toBe(0);
  expect(swRequests).toEqual([]);

  await page.evaluate(() => {
    const event = new Event('beforeinstallprompt', { cancelable: true });
    Object.assign(event, {
      prompt: () => Promise.resolve(),
      userChoice: Promise.resolve({ outcome: 'accepted', platform: 'web' }),
    });
    window.dispatchEvent(event);
  });
  await expect(
    page.getByRole('button', { name: 'Установить приложение' }),
  ).toHaveCount(0);

  await expect(
    page.getByRole('heading', { level: 1, name: 'Тюнер' }),
  ).toBeVisible();
});

test.describe('PWA and offline', () => {
  test('serves a valid manifest with local PNG icons', async ({
    page,
    request,
    baseURL,
  }) => {
    await page.goto('./');

    const manifestHref = await page
      .locator('link[rel="manifest"]')
      .getAttribute('href');
    expect(manifestHref).toBeTruthy();

    const manifestUrl = new URL(manifestHref ?? '', baseURL).toString();
    const response = await request.get(manifestUrl);
    expect(response.ok()).toBe(true);
    const manifest = (await response.json()) as WebAppManifest;

    expect(manifest.name).toBe('Круг гитариста');
    expect(manifest.short_name.length).toBeGreaterThan(0);
    expect(manifest.description.length).toBeGreaterThan(10);
    expect(manifest.start_url).toBe(getBasePath(baseURL));
    expect(manifest.display).toBe('standalone');
    expect(manifest.theme_color).toBe('#0d0f12');
    expect(manifest.background_color).toBe('#0d0f12');
    expect(manifest.lang).toBe('ru');

    expect(manifest.icons.map((icon) => icon.sizes)).toEqual(
      expect.arrayContaining(['192x192', '512x512']),
    );
    const maskable = manifest.icons.find((icon) =>
      icon.purpose?.split(' ').includes('maskable'),
    );
    expect(maskable).toBeTruthy();
    expect(maskable?.sizes).toBe('512x512');
    expect(maskable?.type).toBe('image/png');

    for (const icon of manifest.icons) {
      const iconResponse = await request.get(
        new URL(icon.src, baseURL).toString(),
      );
      expect(iconResponse.ok(), `icon ${icon.src}`).toBe(true);
      expect(iconResponse.headers()['content-type']).toContain('image/png');
      const bytes = await iconResponse.body();
      expect(Array.from(bytes.subarray(0, 8))).toEqual([
        137, 80, 78, 71, 13, 10, 26, 10,
      ]);
      const width = bytes.readUInt32BE(16);
      const height = bytes.readUInt32BE(20);
      expect(`${width}x${height}`).toBe(icon.sizes);
      expect(icon.type).toBe('image/png');
    }

    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
      'content',
      manifest.theme_color,
    );

    await expect(page.locator('meta[name="viewport"]')).toHaveAttribute(
      'content',
      /viewport-fit=cover/,
    );
  });

  test('registers the service worker and precaches the app shell', async ({
    page,
  }) => {
    await page.goto('./');
    await waitForServiceWorker(page);

    const info = await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.ready;
      const cacheNames = await caches.keys();
      const urls: string[] = [];
      for (const name of cacheNames) {
        const cache = await caches.open(name);
        const requests = await cache.keys();
        urls.push(...requests.map((item) => item.url));
      }
      return {
        activeScript: registration.active?.scriptURL ?? null,
        controlled: Boolean(navigator.serviceWorker.controller),
        cacheNames,
        urls,
      };
    });

    expect(info.activeScript).toMatch(/\/sw\.js$/);
    expect(info.controlled).toBe(true);
    expect(info.cacheNames.length).toBeGreaterThan(0);

    const offlineNotice = page.getByRole('status', { name: 'Офлайн-режим' });
    await expect(offlineNotice).toContainText(
      'Приложение готово к работе офлайн.',
    );
    await offlineNotice.getByRole('button', { name: 'Понятно' }).click();
    await expect(offlineNotice).toHaveCount(0);

    const urls = info.urls.join('\n');
    expect(urls).toContain('/index.html');
    expect(urls).toContain('/manifest.webmanifest');
    expect(urls).toContain('/icons/icon-192.png');
    expect(urls).toContain('/icons/icon-512.png');
    expect(urls).toContain('/icons/icon-maskable-512.png');
    expect(urls).toMatch(/\/assets\/index-[^/]+\.js/);
    expect(urls).toMatch(/\/assets\/index-[^/]+\.css/);
  });

  test('reloads and navigates all six sections while offline', async ({
    page,
    context,
  }) => {
    await page.goto('./');
    await waitForServiceWorker(page);

    await context.setOffline(true);
    const reloadResponse = await page.reload();
    expect(reloadResponse?.fromServiceWorker()).toBe(true);
    expect(await page.evaluate(() => navigator.onLine)).toBe(false);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Тюнер' }),
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Включить микрофон' }),
    ).toBeVisible();
    await gotoSection(page, 'Круг');
    await expect(
      page.getByRole('region', { name: 'Тональность C' }),
    ).toBeVisible();

    await gotoSection(page, 'Как играть');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Как играть' }),
    ).toBeVisible();
    await expect(page.getByRole('list', { name: 'Главы' })).toBeVisible();
    await expect(page.getByRole('list', { name: 'Главы' }).getByRole('listitem')).toHaveCount(8);

    await gotoSection(page, 'Лады');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Лады' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 2, name: 'Ионийский (Ionian)' }),
    ).toBeVisible();

    await gotoSection(page, 'Гриф');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Гриф' }),
    ).toBeVisible();
    await expect(
      page.getByRole('group', { name: 'Гриф: C, Ионийский' }),
    ).toBeVisible();

    await gotoSection(page, 'Метроном');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Метроном' }),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'Старт' })).toBeVisible();

    await gotoSection(page, 'Тюнер');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Тюнер' }),
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Включить микрофон' }),
    ).toBeVisible();
  });
});
