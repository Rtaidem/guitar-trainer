import { expect, test } from './fixtures';
import {
  expectNoHorizontalOverflow,
  gotoSection,
} from './helpers';

const SECTIONS = [
  { label: 'Круг', heading: 'Круг' },
  { label: 'Как играть', heading: 'Как играть' },
  { label: 'Лады', heading: 'Лады' },
  { label: 'Гриф', heading: 'Гриф' },
  { label: 'Метроном', heading: 'Метроном' },
] as const;

test.describe('Responsive layout', () => {
  test('all five sections fit the viewport without horizontal overflow', async ({
    page,
  }) => {
    await page.goto('./');

    for (const section of SECTIONS) {
      await gotoSection(page, section.label);
      await expect(
        page.getByRole('heading', { level: 1, name: section.heading }),
      ).toBeVisible();
      await expectNoHorizontalOverflow(page);
    }

    const nav = page.getByRole('navigation', { name: 'Разделы приложения' });
    await expect(nav.getByRole('button')).toHaveCount(5);
  });

  test('lesson details and metronome states fit the viewport', async ({
    page,
  }) => {
    await page.goto('./');

    await gotoSection(page, 'Как играть');
    await page
      .getByRole('button', { name: /Зачем нужен кварто-квинтовый круг/ })
      .click();
    await page
      .getByRole('article', { name: 'Задание 1' })
      .getByRole('button', { name: 'Показать ответ' })
      .click();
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
