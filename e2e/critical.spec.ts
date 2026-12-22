import { expect, test } from './fixtures';
import { expectNoHorizontalOverflow, gotoSection } from './helpers';

test.describe('Critical scenarios', () => {
  test('circle: selects major keys, shows degrees, switches direction and spelling, opens modes', async ({
    page,
  }) => {
    await page.goto('./');
    await gotoSection(page, 'Круг');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Круг' }),
    ).toBeVisible();

    const gMajor = page.getByRole('button', {
      name: /^G мажор, параллельный минор Em/,
    });
    await expect(gMajor).toHaveAccessibleName(/ступень V \(G\)$/);
    await gMajor.click();
    const panel = page.getByRole('region', { name: 'Тональность G' });
    await expect(panel).toBeVisible();
    await expect(panel.getByText('1 диез')).toBeVisible();
    await expect(panel.locator('.key-facts')).toContainText('Параллельный минор');
    await expect(panel.getByText('Em', { exact: true }).first()).toBeVisible();
    await expect(panel.getByText('G–D–Em–C')).toBeVisible();
    await expect(
      page.getByRole('button', {
        name: /^E минор \(Em\), параллельный мажор G, ступень vi \(Em\)$/,
      }),
    ).toBeVisible();

    await page
      .getByRole('button', { name: 'Против часовой — кварты вверх' })
      .click();
    await expect(
      panel.getByRole('region', { name: 'Шаг по кругу' }),
    ).toContainText(/субдоминанта \(IV\)/i);

    await gMajor.focus();
    for (let step = 0; step < 5; step += 1) {
      await page.keyboard.press('ArrowRight');
    }
    const fSharpSector = page.getByRole('button', {
      name: /^F# мажор, параллельный минор D#m, ступень I \(F#\)$/,
    });
    await expect(fSharpSector).toHaveAttribute('aria-pressed', 'true');
    const sharpPanel = page.getByRole('region', { name: 'Тональность F#' });
    await expect(sharpPanel.getByText('6 диезов')).toBeVisible();
    await expect(
      page.getByRole('button', {
        name: /^Db мажор, параллельный минор Bbm, ступень V \(C#\)$/,
      }),
    ).toBeVisible();

    const spellingGroup = sharpPanel.getByRole('group', {
      name: 'Написание тональности',
    });
    await spellingGroup.getByRole('button', { name: 'Gb' }).click();
    const flatPanel = page.getByRole('region', { name: 'Тональность Gb' });
    await expect(flatPanel.getByText('6 бемолей')).toBeVisible();
    await expect(flatPanel.getByText('Ebm', { exact: true }).first()).toBeVisible();
    await expect(
      page.getByRole('button', {
        name: /^B мажор, параллельный минор G#m, ступень IV \(Cb\)$/,
      }),
    ).toBeVisible();

    await flatPanel.getByRole('button', { name: 'Открыть лады' }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Лады' }),
    ).toBeVisible();
    await expect(page.getByText('Тоника Gb')).toBeVisible();
  });

  test('circle: shows the seven modes of the selected key and opens a mode', async ({
    page,
  }) => {
    await page.goto('./');
    await gotoSection(page, 'Круг');
    const modes = page.getByRole('list', { name: 'Лады тональности' });
    await expect(modes.getByRole('button')).toHaveCount(7);
    await expect(modes).toContainText('C · Ионийский (Ionian)');
    await expect(modes).toContainText('D · Дорийский (Dorian)');
    await expect(modes).toContainText('B · Локрийский (Locrian)');
    await expect(
      modes.getByRole('button', {
        name: 'C Ионийский (Ionian), ступень 1, ваша тональность',
      }),
    ).toHaveAttribute('aria-current', 'true');
    await expect(
      page.getByRole('heading', { level: 3, name: 'Лады гаммы C major' }),
    ).toBeVisible();
    await expect(modes).not.toContainText(/характерная ступень/i);

    await modes
      .getByRole('button', { name: 'D Дорийский (Dorian), ступень 2' })
      .click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Лады' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 2, name: 'Дорийский (Dorian)' }),
    ).toBeVisible();
    await expect(
      page
        .getByRole('group', { name: 'Тоника' })
        .getByRole('button', { name: 'D', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  test('circle: selecting A minor shows correct degrees and opens A Aeolian', async ({
    page,
  }) => {
    await page.goto('./');
    await gotoSection(page, 'Круг');

    await page
      .getByRole('button', {
        name: /^A минор \(Am\), параллельный мажор C/,
      })
      .click();

    const panel = page.getByRole('region', { name: 'Тональность Am' });
    await expect(panel).toBeVisible();
    await expect(panel.locator('.key-facts')).toContainText('Параллельный мажор');
    await expect(panel.locator('.key-facts')).toContainText('C');
    const mainDegrees = panel.getByRole('list', {
      name: 'Главные ступени тональности',
    });
    await expect(mainDegrees).toContainText('VI');
    await expect(mainDegrees).toContainText('пониженная шестая (b6)');
    await expect(mainDegrees).not.toContainText('III');
    await expect(panel).toContainText(
      'Характерная ступень натурального минора — пониженная шестая (b6): F (VI)',
    );
    await expect(panel).toContainText('становится мажорной (E, V)');
    await expect(
      panel.getByRole('article', { name: 'i–VI–III–VII' }),
    ).toContainText('Am–F–C–G');
    await expect(
      panel.getByRole('region', { name: 'Шаг по кругу' }),
    ).toContainText('Em (1 диез)');

    for (const name of [
      /^A минор \(Am\), параллельный мажор C, ступень i \(Am\)$/,
      /^C мажор, параллельный минор Am, ступень III \(C\)$/,
      /^D минор \(Dm\), параллельный мажор F, ступень iv \(Dm\)$/,
      /^F мажор, параллельный минор Dm, ступень VI \(F\)$/,
      /^E минор \(Em\), параллельный мажор G, ступень v \(Em\)$/,
      /^G мажор, параллельный минор Em, ступень VII \(G\)$/,
    ]) {
      await expect(page.getByRole('button', { name })).toBeVisible();
    }
    await expect(
      page.getByRole('button', { name: /^A минор \(Am\), параллельный мажор C/ }),
    ).toHaveAttribute('aria-pressed', 'true');

    await panel.getByRole('button', { name: 'Открыть лады' }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Лады' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 2, name: 'Эолийский (Aeolian)' }),
    ).toBeVisible();
    await expect(page.getByText('Тоника A')).toBeVisible();
  });

  test('keeps enharmonic spellings consistent between modes and the circle', async ({
    page,
  }) => {
    await page.goto('./');
    await gotoSection(page, 'Лады');
    await page
      .getByRole('group', { name: 'Звукоряд' })
      .getByRole('button', { name: 'Фригийский', exact: true })
      .click();
    await page
      .getByRole('group', { name: 'Тоника' })
      .getByRole('button', { name: 'A#', exact: true })
      .click();

    const contexts = page.getByRole('region', {
      name: 'Два контекста получения',
    });
    const sameTonic = contexts.getByRole('region', {
      name: 'От той же тоники',
    });
    await expect(sameTonic).toContainText('энгармонически Bb');
    await expect(sameTonic).not.toContainText('##');
    await expect(page.locator('.scale-card')).not.toContainText('##');

    await gotoSection(page, 'Круг');
    const panel = page.getByRole('region', { name: 'Тональность Bb' });
    await expect(
      panel.getByRole('article', { name: 'I–V–vi–IV' }),
    ).toContainText('Bb–F–Gm–Eb');
    await expect(panel).not.toContainText(/A#|E#|##/);
  });

  test('guide: opens chapters as articles, moves through chapters and returns to the list', async ({
    page,
  }) => {
    await page.goto('./');
    await gotoSection(page, 'Как играть');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Как играть' }),
    ).toBeVisible();
    await expect(page.getByText('Теория и применение')).toBeVisible();
    await expect(page.getByText(/Пройдено/)).toHaveCount(0);

    const chapters = page.getByRole('list', { name: 'Главы' });
    await expect(chapters.getByRole('listitem')).toHaveCount(8);

    await chapters
      .getByRole('button', { name: /Что такое кварто-квинтовый круг/ })
      .click();
    await expect(page.getByText('Глава 1 из 8')).toBeVisible();
    const article = page.getByRole('article', {
      name: 'Что такое кварто-квинтовый круг',
    });
    await expect(article).toBeVisible();
    await expect(article).toContainText('Am');
    await expect(page.getByRole('button', { name: 'Показать ответ' })).toHaveCount(0);

    await page
      .getByRole('button', { name: 'Следующая глава: Почему порядок именно такой' })
      .click();
    await expect(
      page.getByRole('heading', { level: 2, name: 'Почему порядок именно такой' }),
    ).toBeVisible();
    await expect(page.getByText('Глава 2 из 8')).toBeVisible();

    await page
      .getByRole('button', { name: 'Предыдущая глава: Что такое кварто-квинтовый круг' })
      .click();
    await expect(page.getByText('Глава 1 из 8')).toBeVisible();

    await page.getByRole('button', { name: 'К списку глав' }).click();
    await expect(page.getByRole('list', { name: 'Главы' })).toBeVisible();

    await page
      .getByRole('button', { name: /Что такое лады/ })
      .click();
    const scaleTable = page.getByRole('region', {
      name: 'Девять звукорядов приложения: формулы и характерные ступени',
    });
    await expect(scaleTable.locator('tbody tr')).toHaveCount(9);
  });

  test('modes and fretboard: explores D Dorian and selects a position', async ({
    page,
  }) => {
    await page.goto('./');
    await gotoSection(page, 'Лады');

    const scaleGroup = page.getByRole('group', { name: 'Звукоряд' });
    await scaleGroup.getByRole('button', { name: 'Дорийский' }).click();
    const tonicGroup = page.getByRole('group', { name: 'Тоника' });
    await tonicGroup.getByRole('button', { name: 'D', exact: true }).click();
    await expect(
      page.locator('[aria-label="Ноты звукоряда"] strong'),
    ).toHaveText(['D', 'E', 'F', 'G', 'A', 'B', 'C']);

    const fingering = page.getByRole('region', { name: 'Аппликатура' });
    const formula = page.getByRole('region', { name: 'Формула звукоряда' });
    const fingeringBox = await fingering.boundingBox();
    const formulaBox = await formula.boundingBox();
    expect(fingeringBox).not.toBeNull();
    expect(formulaBox).not.toBeNull();
    expect(
      (fingeringBox?.y ?? Number.POSITIVE_INFINITY) <
        (formulaBox?.y ?? Number.NEGATIVE_INFINITY),
      'Аппликатура should be above the scale details',
    ).toBe(true);

    await expect(page.getByText('Позиция 1: тоника на 6-й струне')).toBeVisible();
    await expect(
      page.getByRole('group', { name: 'Позиция аппликатуры' }),
    ).toHaveCount(0);
    await expect(
      page.getByRole('group', { name: 'Бокс аппликатуры' }),
    ).toHaveCount(0);

    await page.getByRole('button', { name: 'Открыть на грифе' }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Гриф' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 2, name: 'D · Дорийский' }),
    ).toBeVisible();
    const diagram = page.getByRole('group', { name: 'Гриф: D, Дорийский' });
    await expect(diagram).toBeVisible();

    const cell = diagram.locator(
      'button[data-fretboard-cell][data-string="6"][data-fret="10"]',
    );
    await cell.click();
    const readout = page.locator('.fretboard-readout');
    await expect(readout).toContainText('D — 1 ступень');
    await expect(readout).toContainText('Струна 6, лад 10 · тоника');

    await page
      .getByRole('group', { name: 'Подписи на грифе' })
      .getByRole('button', { name: 'Ступени' })
      .click();
    await expect(cell).toHaveText('1');

    await page.getByRole('button', { name: 'Сбросить подсветку' }).click();
    await expect(readout).toContainText('Нажмите на лад');
    await expect(
      page.getByRole('button', { name: 'Сбросить подсветку' }),
    ).toBeDisabled();
  });

  test('theme: switches between dark and light themes, persists the choice and updates theme-color', async ({
    page,
  }) => {
    await page.goto('./');
    await expect(page.getByRole('banner')).not.toContainText(
      'Офлайн-тренажёр для гитаристов',
    );
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
      'content',
      '#0d0f12',
    );

    await page.getByRole('button', { name: 'Включить светлую тему' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
      'content',
      '#f6f5f2',
    );
    await expect(
      page.getByRole('button', { name: 'Включить тёмную тему' }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => getComputedStyle(document.documentElement).backgroundColor,
      ),
    ).toBe('rgb(246, 245, 242)');
    await expectNoHorizontalOverflow(page);

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(
      page.getByRole('button', { name: 'Включить тёмную тему' }),
    ).toBeVisible();

    await page.getByRole('button', { name: 'Включить тёмную тему' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
      'content',
      '#0d0f12',
    );
    expect(
      await page.evaluate(
        () => getComputedStyle(document.documentElement).backgroundColor,
      ),
    ).toBe('rgb(13, 15, 18)');
  });

  test('scrolls to the top when opening a section or a guide chapter', async ({
    page,
  }) => {
    await page.goto('./');
    await gotoSection(page, 'Как играть');

    const list = page.getByRole('list', { name: 'Главы' });
    await list.getByRole('button', { name: /Что такое лады/ }).click();
    await expect(
      page.getByRole('heading', { level: 2, name: 'Что такое лады' }),
    ).toBeVisible();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

    await page
      .getByRole('button', { name: 'Следующая глава: Два способа получить лад' })
      .click();
    await expect(
      page.getByRole('heading', { level: 2, name: 'Два способа получить лад' }),
    ).toBeVisible();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    await gotoSection(page, 'Лады');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Лады' }),
    ).toBeVisible();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('modes: switches between five pentatonic boxes', async ({ page }) => {
    await page.goto('./');
    await gotoSection(page, 'Лады');
    await page
      .getByRole('group', { name: 'Звукоряд' })
      .getByRole('button', { name: 'Мажорная пентатоника' })
      .click();

    const boxes = page.getByRole('group', { name: 'Бокс аппликатуры' });
    await expect(boxes.getByRole('button')).toHaveCount(5);
    await expect(boxes.getByRole('button', { name: 'Бокс 1' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    const fingering = page.getByRole('region', { name: 'Аппликатура' });
    await expect(fingering).toContainText('Бокс 1: тоника на 6-й струне');

    await boxes.getByRole('button', { name: 'Бокс 5' }).click();
    await expect(fingering).toContainText('Бокс 5: тоника на 2-й струне');
    await expect(boxes.getByRole('button', { name: 'Бокс 5' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('tuner: switches modes, bass string count, calibration and success sound', async ({
    page,
  }) => {
    await page.goto('./');
    await gotoSection(page, 'Тюнер');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Тюнер' }),
    ).toBeVisible();

    const modeGroup = page.getByRole('group', { name: 'Режим тюнера' });
    await expect(modeGroup.getByRole('button')).toHaveCount(3);
    await expect(page.getByRole('combobox', { name: 'Строй' })).toHaveValue(
      'guitar-standard',
    );
    await expect(
      page.getByRole('group', { name: 'Струна' }).getByRole('button'),
    ).toHaveCount(7);

    await modeGroup.getByRole('button', { name: 'Хроматический' }).click();
    await expect(page.getByRole('combobox', { name: 'Строй' })).toHaveCount(0);
    await expect(page.getByRole('group', { name: 'Струна' })).toHaveCount(0);

    await modeGroup.getByRole('button', { name: 'Бас-гитара' }).click();
    const counts = page.getByRole('group', { name: 'Количество струн' });
    await expect(counts.getByRole('button')).toHaveCount(2);
    await expect(page.getByRole('combobox', { name: 'Строй' })).toHaveValue(
      'bass4-standard',
    );
    await counts.getByRole('button', { name: '5 струн' }).click();
    await expect(page.getByRole('combobox', { name: 'Строй' })).toHaveValue(
      'bass5-standard',
    );
    await expect(
      page.getByRole('group', { name: 'Струна' }).getByRole('button'),
    ).toHaveCount(6);
    await expect(
      page.getByRole('button', { name: 'Струна 5: B0' }),
    ).toBeVisible();

    const a4 = page.getByRole('slider', { name: 'Калибровка A4, Гц' });
    await expect(a4).toHaveValue('440');
    await page
      .getByRole('button', { name: 'Увеличить A4 на 1 Гц' })
      .click();
    await expect(a4).toHaveValue('441');
    await expect(page.getByText('441 Гц', { exact: true })).toBeVisible();

    const successSound = page.getByRole('button', {
      name: /Звук при настройке/,
    });
    await expect(successSound).toHaveAttribute('aria-pressed', 'true');
    await successSound.click();
    await expect(successSound).toHaveAttribute('aria-pressed', 'false');
  });

  test('metronome: controls work and visual beats advance in real time', async ({
    page,
  }) => {
    await page.goto('./');
    await gotoSection(page, 'Метроном');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Метроном' }),
    ).toBeVisible();

    const tempo = page.getByRole('slider', { name: 'Темп, BPM' });
    await expect(tempo).toHaveValue('120');
    await tempo.focus();
    await page.keyboard.press('End');
    await expect(page.getByText('240 BPM', { exact: true })).toBeVisible();

    const signatureGroup = page.getByRole('group', { name: 'Размер' });
    await signatureGroup.getByRole('button', { name: '6/8' }).click();
    const beats = page.getByRole('list', { name: 'Доли такта' });
    await expect(beats.getByRole('listitem')).toHaveCount(6);
    await expect(beats.locator('[data-accent="true"]')).toHaveCount(1);
    await expect(
      beats.locator('[data-beat-index="0"]'),
    ).toHaveAttribute('data-accent', 'true');

    const accentButton = page.getByRole('button', {
      name: 'Акцент на первую долю',
    });
    await accentButton.click();
    await expect(accentButton).toHaveAttribute('aria-pressed', 'false');
    await expect(beats.locator('[data-accent="true"]')).toHaveCount(0);
    await accentButton.click();
    await expect(accentButton).toHaveAttribute('aria-pressed', 'true');
    await expect(beats.locator('[data-accent="true"]')).toHaveCount(1);

    await page.getByRole('button', { name: 'Старт' }).click();
    await expect(page.getByRole('button', { name: 'Стоп' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.getByText('Метроном играет')).toBeVisible();

    const activeBeat = page.locator('.metronome-beat[data-active="true"]');
    await expect(activeBeat).toHaveCount(1);
    const seen = new Set<string>();
    for (let attempt = 0; attempt < 25 && seen.size < 2; attempt += 1) {
      const index = await activeBeat.getAttribute('data-beat-index');
      if (index !== null) {
        seen.add(index);
      }
      await page.waitForTimeout(60);
    }
    expect(seen.size).toBeGreaterThanOrEqual(2);

    await page.getByRole('button', { name: 'Стоп' }).click();
    await expect(page.getByRole('button', { name: 'Старт' })).toBeVisible();
    await expect(page.getByText('Метроном остановлен')).toBeVisible();
    await expect(activeBeat).toHaveCount(0);
  });
});
