import { expect, test } from './fixtures';
import {
  expectNoHorizontalOverflow,
  gotoSection,
} from './helpers';

const SECTIONS = [
  { label: 'Тюнер', heading: 'Тюнер' },
  { label: 'Круг', heading: 'Круг' },
  { label: 'Лады', heading: 'Лады' },
  { label: 'Гриф', heading: 'Гриф' },
  { label: 'Метроном', heading: 'Метроном' },
  { label: 'Как играть', heading: 'Как играть' },
] as const;

test.describe('Responsive layout', () => {
  test('all six sections fit the viewport without horizontal overflow', async ({
    page,
  }) => {
    await page.goto('./');
    const nav = page.getByRole('navigation', { name: 'Разделы приложения' });
    const navButtons = nav.getByRole('button');
    await expect(navButtons).toHaveCount(6);
    await expect(navButtons).toHaveText(['', '', '', '', '', '']);
    expect(
      await navButtons.evaluateAll((buttons) =>
        buttons.map((button) => button.getAttribute('aria-label')),
      ),
    ).toEqual(['Тюнер', 'Круг', 'Лады', 'Гриф', 'Метроном', 'Как играть']);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Тюнер' }),
    ).toBeVisible();

    for (const section of SECTIONS) {
      await gotoSection(page, section.label);
      await expect(
        page.getByRole('heading', { level: 1, name: section.heading }),
      ).toBeVisible();
      await expectNoHorizontalOverflow(page);
    }
  });

  test('suppresses the native blue tap highlight on controls and circle sectors', async ({
    page,
  }) => {
    await page.goto('./');
    await gotoSection(page, 'Круг');

    const styles = await page.evaluate(() => {
      const value = (element: Element | null) =>
        element
          ? getComputedStyle(element).getPropertyValue(
              '-webkit-tap-highlight-color',
            )
          : 'missing';
      return {
        html: value(document.documentElement),
        button: value(document.querySelector('button')),
        circleSector: value(document.querySelector('.circle-key')),
      };
    });

    expect(styles.html).toBe('rgba(0, 0, 0, 0)');
    expect(styles.button).toBe('rgba(0, 0, 0, 0)');
    expect(styles.circleSector).toBe('rgba(0, 0, 0, 0)');
  });

  test('centers main content and brand in the desktop column', async ({
    page,
  }) => {
    for (const width of [900, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('./');
      await gotoSection(page, 'Круг');

      const metrics = await page.evaluate(() => {
        const main = document.querySelector('main');
        const brand = document.querySelector('.app-brand');
        const nav = document.querySelector('nav');
        const screenHeader = main?.querySelector('.screen-header');
        if (!main || !brand || !nav) {
          throw new Error('Missing layout elements');
        }
        const rect = (element: Element) => element.getBoundingClientRect();
        const mainRect = rect(main);
        const navRect = rect(nav);
        const brandRect = rect(brand);
        const viewport = document.documentElement.clientWidth;
        return {
          mainLeft: mainRect.left,
          mainRight: mainRect.right,
          navRight: navRect.right,
          brandLeft: brandRect.left,
          contentLeft: screenHeader
            ? rect(screenHeader).left
            : mainRect.left + 24,
          gapLeft: mainRect.left - navRect.right,
          gapRight: viewport - mainRect.right,
          overflow: document.documentElement.scrollWidth - viewport,
        };
      });

      expect(
        metrics.navRight,
        `nav vs main at ${width}px`,
      ).toBeLessThanOrEqual(metrics.mainLeft);
      expect(metrics.gapLeft, `left gutter at ${width}px`).toBeGreaterThanOrEqual(
        0,
      );
      expect(
        Math.abs(metrics.gapLeft - metrics.gapRight),
        `main gutters at ${width}px`,
      ).toBeLessThanOrEqual(2);
      expect(
        Math.abs(metrics.brandLeft - metrics.contentLeft),
        `brand alignment at ${width}px`,
      ).toBeLessThanOrEqual(2);
      expect(metrics.overflow, `overflow at ${width}px`).toBeLessThanOrEqual(0);
    }
  });

  test('guide chapter with table and metronome states fit the viewport', async ({
    page,
  }) => {
    await page.goto('./');

    await gotoSection(page, 'Как играть');
    await page
      .getByRole('button', { name: /Что такое лады/ })
      .click();
    await expect(
      page.getByRole('heading', { level: 2, name: 'Что такое лады' }),
    ).toBeVisible();
    const tableRegion = page.getByRole('region', {
      name: 'Девять звукорядов приложения: формулы и характерные ступени',
    });
    await expect(tableRegion).toBeVisible();
    await expectNoHorizontalOverflow(page);

    const scrollable = await tableRegion.evaluate(
      (element) => element.scrollWidth > element.clientWidth,
    );
    if (page.viewportSize()?.width === 360) {
      expect(scrollable).toBe(true);
    }

    await gotoSection(page, 'Лады');
    await expect(
      page.getByRole('group', { name: 'Позиция аппликатуры' }),
    ).toHaveCount(0);
    await expect(
      page.getByRole('group', { name: 'Бокс аппликатуры' }),
    ).toHaveCount(0);
    await expectNoHorizontalOverflow(page);

    await page
      .getByRole('group', { name: 'Звукоряд' })
      .getByRole('button', { name: 'Мажорная пентатоника' })
      .click();
    await expect(
      page.getByRole('group', { name: 'Бокс аппликатуры' }).getByRole('button'),
    ).toHaveCount(5);
    await expectNoHorizontalOverflow(page);

    await gotoSection(page, 'Метроном');
    await page
      .getByRole('group', { name: 'Размер' })
      .getByRole('button', { name: '6/8' })
      .click();
    await expectNoHorizontalOverflow(page);
  });

  test('loads every section without external requests or console errors', async ({
    page,
  }) => {
    await page.goto('./');
    for (const section of SECTIONS) {
      await gotoSection(page, section.label);
      await expect(
        page.getByRole('heading', { level: 1, name: section.heading }),
      ).toBeVisible();
    }
  });
});
