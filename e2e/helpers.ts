import { expect, type Page } from '@playwright/test';
import { normalizeBasePath } from '../basePath';

export function getBasePath(baseURL: string | undefined): string {
  return normalizeBasePath(baseURL ? new URL(baseURL).pathname : undefined);
}

export async function waitForServiceWorker(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  const controlled = await page.evaluate(() =>
    Boolean(navigator.serviceWorker.controller),
  );
  if (!controlled) {
    await page.reload();
  }
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
}

export async function gotoSection(page: Page, label: string): Promise<void> {
  const nav = page.getByRole('navigation', { name: 'Разделы приложения' });
  await nav.getByRole('button', { name: label, exact: true }).click();
}

export async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const metrics = await page.evaluate(() => {
    const viewport = window.innerWidth;
    const docOverflow = document.documentElement.scrollWidth - viewport;
    const controls = Array.from(
      document.querySelectorAll<HTMLElement>(
        'button, input, select, textarea, a[href], [role="button"]',
      ),
    ).filter((element) => {
      const style = getComputedStyle(element);
      if (style.display === 'none' || style.visibility === 'hidden') {
        return false;
      }
      const rect = element.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    });

    const clipped = controls
      .filter((element) => {
        if (element.closest('.fretboard__scroll')) {
          return false;
        }
        const rect = element.getBoundingClientRect();
        return rect.left < -0.5 || rect.right > viewport + 0.5;
      })
      .map(
        (element) =>
          element.getAttribute('aria-label') ??
          element.textContent?.trim() ??
          element.className,
      );

    const smallTargets = controls
      .filter((element) => {
        const rect = element.getBoundingClientRect();
        return rect.width < 43.5 || rect.height < 43.5;
      })
      .map(
        (element) =>
          `${element.getAttribute('aria-label') ?? element.textContent?.trim() ?? element.className} (${Math.round(element.getBoundingClientRect().width)}x${Math.round(element.getBoundingClientRect().height)})`,
      );

    return { viewport, docOverflow, clipped, smallTargets };
  });

  expect(metrics.docOverflow, 'document horizontal overflow').toBeLessThanOrEqual(
    0,
  );
  expect(metrics.clipped, 'controls clipped horizontally').toEqual([]);
  expect(metrics.smallTargets, 'tap targets smaller than 44x44').toEqual([]);
}
