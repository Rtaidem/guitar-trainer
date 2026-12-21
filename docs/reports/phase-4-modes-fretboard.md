# Отчёт по этапу 4 — «Лады и интерактивный гриф»

- **Дата:** 2026-12-21
- **Статус:** завершён (ожидает проверки оркестратором)
- **Коммит(ы):** `218c974` — `feat(phase-4): add modes reference and interactive fretboard` (код, тесты, стили, README); отчёт зафиксирован следующим локальным коммитом `docs(phase-4): add phase 4 report`
- **Команда запуска:** `/phase-4` (`.opencode/commands/phase-4.md`)

## 1. Что сделано

- **P4-01. Экран «Лады».** Создан `src/features/modes/ModesScreen.tsx`. Список всех 9 звукорядов (`ScalePicker`, порядок и русские названия из `SCALE_CARDS`), выбор тоники по 12 высотам (`TonicPicker`, по умолчанию диезное написание из ядра `chooseScaleTonic(..., 'sharp')`), переключатель написания для всех равноправных вариантов `alternatives.length > 1` (D-08: `F#/Gb` Ionian и majorPentatonic, `C#/Db` Mixolydian, `D#/Eb` Aeolian и minorPentatonic, `G#/Ab` Dorian, `A#/Bb` Phrygian). Карточка звукоряда показывает русское и английское названия, формулу ступеней и полутонов из `SCALE_DEFINITIONS`, ноты и ступени из `buildScaleDetails` для выбранной тоники, характерную ступень и её описание, описание звучания, 3 применения из контента (римские цифры, аккорды в C, пояснение). Два контекста получения лада разведены в отдельные карточки: «От той же тоники» (`C Ionian → C Dorian`, изменённые ступени из `getModeAlterations`, ноты ионийского от той же тоники) и «От родительской мажорной гаммы» (`Bb Ionian → C Dorian`, ступень и ноты из `getModeFromParentMajor`). Для пентатоник контекст (а) сравнивает с ионийским/эолийским от той же тоники (убраны ступени 4 и 7 / 2 и b6), а контекст (б) честно поясняет, что пентатоника не является ладом мажорной гаммы. Аппликатуры берутся из `getFingeringsForScale` и разрешаются `resolveFingering`; для пентатоник — переключатель «Бокс 1 / Бокс 2», для ладов — один позиционный паттерн. Компактный `FretboardDiagram` показывает паттерн с отмеченной тоникой; кнопка «Открыть на грифе» передаёт тонику и звукоряд.
- **P4-02. Общий компонент грифа.** Создан `src/components/FretboardDiagram.tsx`: 6 струн × (открытая струна + лады 1–15) = 96 ячеек, строки 1→6 сверху вниз, колонка 0 отделена порожком. Режимы `compact` (для карточки лада, неинтерактивный, 32 px) и `full` (тренажёр, интерактивные кнопки 44×44 px). Активные ячейки либо берутся из переданных разрешённых аппликатур (`cells`, структурно совместимы с `ResolvedFingeringCell`, поля `degree`, `isTonic`, `noteName` используются напрямую), либо вычисляются из `getFretboard` (все ноты лада). Подписи переключаются между нотами и ступенями; написание нот берётся из ядра (`position.note` / `ResolvedFingeringCell.noteName`) и не смешивает F#/Gb. Тоника выделена цветом **и** формой: квадратная ячейка с ромбом (`fretboard__tonic-mark`) против кружков остальных ступеней, плюс `aria-label` содержит «тоника» и «ступень 1». Выбранная позиция получает `aria-pressed`, класс `--selected` и кольцо фокуса. Внутренний скролл — у `.fretboard__scroll`.
- **P4-03. Экран «Гриф».** Создан `src/features/fretboard/FretboardScreen.tsx`: выбор звукоряда и тоники теми же `ScalePicker`/`TonicPicker`, переключатель «Ноты / Ступени», кнопка «Сбросить подсветку» (снимает выделение выбранной позиции и очищает её описание; при отсутствии выбора неактивна), 96 позиций из `getFretboard`, подсветка нот лада, отображение ноты и ступени по нажатию/тапу и с клавиатуры (например, «C — 1 ступень», «Струна 6, лад 8 · тоника»; для ноты вне лада — «F# — вне звукоряда»). Реализован roving tabindex: в порядке табуляции одна ячейка, стрелки перемещают фокус по ладам и струнам, Home/End — к 0/15 ладу, Enter/Space активируют позицию, клик/тап тоже. На мобильном гриф прокручивается горизонтально внутри своего блока, страница не переполняется. Экран принимает `selectedTonic`/`selectedScaleId` из общего состояния `App` (из круга и карточек ладов), тоника нормализуется в допустимое для звукоряда написание без двойных знаков (например, `Db` + фригийский → `C#`).
- **Общая логика и состояние.** Создан `src/lib/scaleSelection.ts`: `TONIC_PITCH_CLASSES`, `resolveTonicForScale`, `getTonicChoices`, `getSpellingAlternatives`, `selectPitchClassTonic`. `App.tsx` теперь хранит `selectedTonic` и `selectedScaleId` (по умолчанию `C`, `ionian`), передаёт их в «Лады» и «Гриф»; «Открыть на грифе» из карточки лада обновляет оба значения; переход из круга сохраняет выбранный звукоряд; навигация между разделами сохраняет состояние. Для безопасности общего состояния `CircleScreen` нормализует служебные написания ладов/грифа (например, `A#` → `Bb`, `C#` → `Db`) к ключу круга при отображении, чтобы панель круга не падала на ключевых знаках с двойными знаками и не смешивала энгармоники. Новых зависимостей нет, ядро `src/domain/music` не изменялось.
- **P4-04. Тесты.** Добавлены `src/lib/scaleSelection.test.ts` (8), `src/components/FretboardDiagram.test.tsx` (8, включая эталонные C Dorian, F#/Gb, компактные аппликатуры, клавиатуру и матрицу 9 × 12), `src/features/modes/ModesScreen.test.tsx` (7, включая C Dorian/D Dorian и оба контекста, F#/Gb и остальные пары D-08, пентатоники с двумя боксами, «Открыть на грифе», нормализацию и матрицу 9 × 12), `src/features/fretboard/FretboardScreen.test.tsx` (7, включая 96 позиций из ядра, ноты/ступени, выбор и сброс позиции, клавиатуру, смену тоники/лада, нормализацию, приём состояния, матрицу 9 × 12). Обновлены `src/App.test.tsx` (8 тестов: оболочка, навигация, честная заглушка только метронома, переходы круг → лады/гриф, лады → гриф, общее состояние и безопасная нормализация на круге, прогресс уроков и fallback) и `src/features/circle/CircleScreen.test.tsx` (+1 тест нормализации). Всего 560 тестов (было 527, +33).
- **P4-05. README и отчёт.** Обновлён `README.md` (стадия, ссылка на отчёт этапа 4, структура новых файлов, краткое описание разделов «Лады» и «Гриф», статус этапа 4 «на проверке»). Создан этот отчёт. `docs/SPEC.md`, `docs/PLAN.md`, `docs/PROGRESS.md` не изменялись.

## 2. Изменённые и созданные файлы

- `src/lib/scaleSelection.ts`, `src/lib/scaleSelection.test.ts` — выбор тоники по 12 высотам, равноправные написания, нормализация без двойных знаков; модульные тесты.
- `src/components/FretboardDiagram.tsx`, `src/components/FretboardDiagram.test.tsx` — общий гриф 6 × 16, компактный и полноэкранный режимы, тоника цветом и формой, подписи, roving tabindex, клавиатура и тач; тесты.
- `src/components/ScalePicker.tsx`, `src/components/TonicPicker.tsx` — общие переключатели звукоряда, тоники и написания для экранов «Лады» и «Гриф».
- `src/features/modes/ModesScreen.tsx`, `src/features/modes/ModesScreen.test.tsx` — экран «Лады» и его тесты.
- `src/features/fretboard/FretboardScreen.tsx`, `src/features/fretboard/FretboardScreen.test.tsx` — экран «Гриф» и его тесты.
- `src/App.tsx`, `src/App.test.tsx` — общее состояние `selectedScaleId`, реальные экраны «Лады» и «Гриф» вместо заглушек, переход из карточки лада на гриф; обновлённые интеграционные тесты.
- `src/features/circle/CircleScreen.tsx`, `src/features/circle/CircleScreen.test.tsx` — нормализация написаний, приходящих из ладов/грифа, к ключам круга; тест.
- `src/styles.css` — стили переключателей, карточки звукоряда, контекстов, применений, компактного/полноэкранного грифа, панели и статуса выбора; адаптивность и reduced motion наследуются.
- `README.md` — актуализированы стадия, структура, разделы «Лады»/«Гриф», статус этапа 4 и ссылка на отчёт.
- `docs/reports/phase-4-modes-fretboard.md` — этот отчёт.

Файлы `docs/SPEC.md`, `docs/PLAN.md`, `docs/PROGRESS.md` не изменялись (проверено `git diff --name-only -- docs/SPEC.md docs/PLAN.md docs/PROGRESS.md` — пусто). `package.json` и `package-lock.json` не менялись — новых зависимостей нет.

## 3. Проверки

| Команда | Результат | Код выхода | Примечание |
|---------|-----------|------------|------------|
| `npm run typecheck` | PASS | 0 | `tsc -b`, strict, ошибок нет |
| `npm run lint` | PASS | 0 | `eslint .`, замечаний нет |
| `npm test -- --run` | PASS | 0 | 18 файлов, 560 тестов (было 14 файлов / 527 тестов; +33) |
| `npm run test:coverage` | PASS | 0 | all files: statements 99,24% (660/665), branches 96,61% (371/384), functions 100% (190/190), lines 99,22% (642/647); `src/components` 100 / 93,61 / 100 / 100; `src/features/modes` 95,12 / 90,62 / 100 / 95; `src/features/fretboard` 96,42 / 91,66 / 100 / 96,29; `src/lib` 98,63 / 96,87 / 100 / 98,59 (непокрыта только существующая SSR-ветка `storage.ts:79`); `src/domain/music` — 99,6 / 99,17 / 100 / 99,58; пороги 80/90 пройдены |
| `npm run build` | PASS | 0 | `tsc -b && vite build`: 45 модулей; `dist/index.html` 0,94 kB (gzip 0,57 kB), CSS 20,17 kB (gzip 4,16 kB), JS 306,89 kB (gzip 90,67 kB) |
| Проверка вёрстки в headless Chrome 159.0.8154.110 (CDP, `vite preview` на `127.0.0.1:4173`) | PASS | 0 | 360×800: все 5 разделов `documentElement.scrollWidth` = 360 = `innerWidth`, переполнений 0, кнопок < 44×44 px — 0. «Лады»: компактный гриф 96 ячеек, внутренний скролл 294/595 px внутри viewport (left 33, right 327). «Гриф»: 96 кнопок, внутренний скролл 294/831 px, тоник 8 и 8 маркеров формы. 1280×800: `scrollWidth` = 1265 ≤ 1280 (вертикальная полоса прокрутки), переполнений 0, целей < 44 px — 0, внутренний скролл не требуется (935/935). Сценарии: C Dorian, F#→Gb + мажорная пентатоника (бокс 2, 96 ячеек, 3 тоники/3 маркера), переход «Лады → Гриф» с сохранением состояния (Gb, мажорная пентатоника), C Ionian + «Ступени» + выбор позиции 6/8 → «C — 1 ступень», «Струна 6, лад 8 · тоника»; после переключения на Gb выбранная позиция показывает «C — вне звукоряда». Консольных сообщений — 0, исключений — 0, сетевых запросов — только локальные `http://127.0.0.1:4173/` и его `/assets/*` (3 уникальных URL) |
| `npm run test:e2e` | NOT APPLICABLE | — | Playwright и скрипт `test:e2e` относятся к этапу 5; на этапе 4 воротами не требуются |
| Android-сборка | NOT APPLICABLE | — | этап 6 |
| Ручной security/cleanliness-скан (PowerShell `Select-String` по изменённым и новым файлам, `git diff` по документам и зависимостям) | PASS | — | В новых и изменённых файлах нет `console.log`, `TODO`/`FIXME`, `lorem ipsum`, ошибочного написания «мексилидийский», секретов по шаблонам (`sk-…`, `api_key=…`, `BEGIN … PRIVATE KEY`); TypeScript `any` не добавлен; `docs/SPEC.md`/`PLAN.md`/`PROGRESS.md` и `package*.json` без изменений. Существующее ложное срабатывание шаблона секретов в `docs/reports/phase-1-foundation.md` (перечисление самих шаблонов) не относится к этапу |

Итоговая сводка верификации (по `verification-loop`):

```text
Build:     PASS
Types:     PASS (0 errors)
Lint:      PASS (0 warnings)
Tests:     PASS (560/560 passed, 99.24% statements / 96.61% branches / 100% functions / 99.22% lines)
Security:  PASS (0 real findings in changed/new files; existing false positive in phase-1 report documentation)
Diff:      код, тесты, стили, README + отчёт; новые зависимости отсутствуют
Overall:   READY для приёмки оркестратором
Target:    NOT APPLICABLE (локальный этап; layout-smoke выполнен в headless Chrome на 360×800 и 1280×800)
```

## 4. Доказательства TDD (RED → GREEN)

Навыки `tdd-workflow` и `verification-loop` загружены и соблюдались; тесты писались до реализации соответствующих модулей.

| Блок | RED (до реализации) | GREEN (после реализации) |
|------|---------------------|--------------------------|
| Выбор тоники и написаний (`scaleSelection`) | `npx vitest run src/lib/scaleSelection.test.ts` → `Failed to resolve import "./scaleSelection" from "src/lib/scaleSelection.test.ts"`, 0 тестов, exit 1 | после `src/lib/scaleSelection.ts` — 8 тестов пройдено, exit 0 |
| Общий гриф `FretboardDiagram` | `npx vitest run src/components/FretboardDiagram.test.tsx` → `Failed to resolve import "./FretboardDiagram"`, 0 тестов, exit 1 | после `FretboardDiagram.tsx` и стилей — 8 тестов пройдено, exit 0 |
| Экран «Лады» | `npx vitest run src/features/modes/ModesScreen.test.tsx` → `Failed to resolve import "./ModesScreen"`, 0 тестов, exit 1 | первый прогон после реализации: 4 passed, 3 failed — (1) ожидание теста для Bb Phrygian ошибочно содержало `Fb` вместо `F` (верно: Bb–Cb–Db–Eb–F–Gb–Ab); (2) ожидание порядка нот в контексте родительской гаммы было `Bb–C–D–…`, а ядро `getModeFromParentMajor` возвращает ноты лада от его тоники (`C–D–Eb–F–G–A–Bb`; для D Dorian — `D–E–F–G–A–B–C`), тест приведён к ядру без ослабления (набор нот и оба контекста проверяются); (3) regex `/##|bb/` по `container.textContent` ложно ловил склейку `Bb` + `b7` = `Bbb7`, проверка переведена на отдельные значения нот и подписи ячеек. После исправлений теста — 7 тестов пройдено, exit 0 |
| Экран «Гриф» | `npx vitest run src/features/fretboard/FretboardScreen.test.tsx` → `Failed to resolve import "./FretboardScreen"`, 0 тестов, exit 1 | первый прогон: 6 passed, 1 failed — тест передавал `Gb` + `Mixolydian`, но ядро по правилу минимума знаков выбирает `F#` Mixolydian (5 диезов против 7 бемолей у Gb), поэтому состояние нормализовалось в F#; тест переведён на явное состояние `Gb` + `Lydian` (Gb — единственное лучшее написание), проверка приёма явной тоники и звукоряда сохранена. После исправления — 7 тестов пройдено, exit 0 |
| Интеграция `App` и нормализация круга | `npx vitest run src/App.test.tsx src/features/circle/CircleScreen.test.tsx` → 4 failed, 13 passed: 3 теста `App` не находили группы «Тоника»/«Звукоряд», так как ещё показывались заглушки; тест `CircleScreen` падал с `Error: No standard key signature for A# major` на состоянии A# из ладов | после замены веток `App` на реальные экраны, общего состояния тоники/звукоряда и нормализации `normalizeCircleTonic` в `CircleScreen` — 17 тестов пройдено, exit 0 |
| Полный набор | — | `npm test -- --run`: 18 файлов, 560 тестов, exit 0; `npm run test:coverage`: пороги пройдены, exit 0; `npm run build`: exit 0 |

## 5. Артефакты

- APK: не применимо для этапа 4.
- Сборка web: `dist/index.html` (0,94 kB), `dist/assets/index-DgQA3Vhk.css` (20,17 kB, gzip 4,16 kB), `dist/assets/index-C7IDmJdn.js` (306,89 kB, gzip 90,67 kB); `dist/` в git не коммитится.
- Отчёт покрытия: `coverage/` (генерируется `npm run test:coverage`, в git не коммитится).
- Временные артефакты проверки вёрстки (вне репозитория): `C:\Users\Admin\AppData\Local\Temp\opencode\phase4-check\report.json`, скриншоты `phase4-360x800-modes-dorian.png`, `phase4-360x800-modes-fingering.png`, `phase4-360x800-fretboard.png`, `phase4-360x800-fretboard-gb.png`, `phase4-1280x800-modes-dorian.png`, `phase4-1280x800-modes-fingering.png`, `phase4-1280x800-fretboard.png`, `phase4-1280x800-fretboard-gb.png`; скрипт `C:\Users\Admin\AppData\Local\Temp\opencode\phase4-layout-check.mjs`. В репозиторий не добавлялись.

## 6. Отклонения от плана и спецификации

- Отклонений по объёму и продуктовым требованиям нет; этап 4 выполнен в границах `docs/PLAN.md` и `docs/SPEC.md`. Метроном, PWA, Capacitor и Android не затрагивались. Ядро `src/domain/music` не изменялось.
- **Принятые трактовки:**
  - «Сброс подсветки» на экране «Гриф» трактуется как снятие выделения выбранной позиции и очистка её описания (нота/ступень/струна/лад); подсветка нот выбранного лада остаётся, так как она определяется тоникой и звукорядом. Это отражено в подсказке на экране и в README.
  - Тоника выбирается по 12 высотам; для каждого звукоряда показываются лучшие написания из ядра. Если явное написание пришло из круга/режима и входит в лучшие для нового звукоряда, оно сохраняется (например, `Gb` Ionian, `A#` Phrygian); если требует двойных знаков или не минимально по числу знаков — нормализуется к лучшему написанию ядра (например, `Db` Phrygian → `C#`, `Gb` Mixolydian → `F#`).
  - Переключатель «Написание тоники» показывается для всех `alternatives.length > 1` (решение D-08), по умолчанию — диезное написание из ядра.
  - Для пентатоник два контекста адаптированы: «От той же тоники» сравнивает мажорную пентатонику с ионийским, минорную — с эолийским (какие ступени убраны); «От родительской мажорной гаммы» поясняет, что пентатоника не является ладом мажорной гаммы. Ядро `getModeFromParentMajor` принимает только `ModeId`.
  - В контексте «От родительской мажорной гаммы» ноты показываются в порядке `getModeFromParentMajor` — начиная с тоники лада (например, для C Dorian: `C–D–Eb–F–G–A–Bb`), а не в порядке родительской гаммы; родительская тоника и ступень указаны явно.
  - В `CircleScreen` добавлена локальная нормализация написаний, приходящих из ладов/грифа, к ключам круга (`A#` → `Bb`, `C#` → `Db` и т.п.), чтобы общее состояние не приводило к ошибке ключевых знаков с двойными знаками и не смешивало энгармоники. Круг по-прежнему принимает и различает `F#`/`Gb` через собственный переключатель.
  - Порядок нот в тестах при первом GREEN-прогоне исправлялся там, где ожидания теста противоречили ядру/музыкальной теории (Bb Phrygian, порядок нот производного лада, склейка текста DOM) — проверки не ослаблялись, реализация не подменялась заглушками.

## 7. Что не проверено и почему

- `npm run test:e2e` — не проверялось: Playwright и скрипт `test:e2e` по плану появляются на этапе 5; на этапе 4 воротами не требуются.
- Проверка вёрстки выполнена временным headless-Chrome/CDP-скриптом на production-preview (360×800 и 1280×800, все 5 разделов и ключевые состояния «Лады»/«Гриф»), а не полноценными Playwright-сценариями и не на физическом мобильном устройстве; эмуляция мобильного viewport не заменяет проверку реального тача. Скриншоты просмотрены выборочно (C Dorian 360, гриф C 360/1280, компактная аппликатура 1280), не все возможные состояния и прокрутки.
- Ручная проверка скринридером (NVDA/JAWS/VoiceOver) и автоматический аудит доступности (axe) не выполнялись; клавиатура, ARIA-роли, roving tabindex, размеры целей ≥ 44 px и контраст токенов проверены RTL-тестами, DOM-метриками и визуально по скриншотам.
- Выделенный сканер секретов (gitleaks/trufflehog) в проекте не настроен; использован локальный поиск по шаблонам с ручной оценкой (в изменённых/новых файлах находок нет).
- Метроном, PWA/офлайн, Android-сборка — не входят в этап 4 и не проверялись. Звук на грифе отсутствует по спецификации, поэтому аудиопроверка не требовалась.

## 8. Риски и заметки для следующего этапа

### Публичное API и точки расширения

- **`src/App.tsx`:** состояние `selectedTonic: SpelledNote`, `selectedScaleId: ScaleId` (по умолчанию `ionian`), `activeSection`, `completedLessonIds`. Обработчики: `handleOpenSectionWithTonic(section, tonic)` (из круга; тонику меняет, звукоряд сохраняет), `handleOpenFretboard(tonic, scaleId)` (из карточки лада; меняет и тонику, и звукоряд). Ветки `modes`/`fretboard` теперь рендерят реальные экраны; ветка `metronome` пока остаётся `SectionPlaceholder section="metronome"`.
- **`src/components/FretboardDiagram.tsx`:** экспортирует `FretboardDiagram`, типы `FretboardDiagramCell`, `FretboardCellRef`, `FretboardLabelMode` (`'note' | 'degree'`), `FretboardDiagramVariant` (`'compact' | 'full'`). Пропсы: `fretboard: Fretboard` (ядро `getFretboard`), `labelMode`, `variant`, `cells?: readonly FretboardDiagramCell[]` (если не задано — все `inScale` позиции; `ResolvedFingeringCell` подходит структурно), `interactive`, `selectedPosition`, `onSelectPosition(position: FretPosition)`, `ariaLabel`. Компактный режим рендерит `span`-ячейки, полноэкранный интерактивный — 96 кнопок с roving tabindex. Стабильные data-атрибуты для будущих Playwright-селекторов: `data-fretboard-cell`, `data-string` (1–6), `data-fret` (0–15), `data-active`, `data-tonic`, `data-degree`, `data-selected`; маркер тоники — `.fretboard__tonic-mark`.
- **`ScalePicker` / `TonicPicker`:** общие компоненты; `ScalePicker` — группа `role="group" aria-label="Звукоряд"` (9 кнопок с `aria-pressed`); `TonicPicker` — группа `"Тоника"` (12 кнопок с `aria-pressed`, у активной кнопки подпись текущего написания) и при `alternatives.length > 1` группа `"Написание тоники"` (`SegmentedControl`). Используются на обоих экранах, дублирования нет.
- **`src/lib/scaleSelection.ts`:** `TONIC_PITCH_CLASSES`, `resolveTonicForScale(tonic, scaleId)`, `getTonicChoices(scaleId)`, `getSpellingAlternatives(tonic, scaleId)`, `selectPitchClassTonic(current, pitchClass, scaleId)`. Чистые функции без React; подходят для повторного использования на этапах 5–7.
- **`src/features/circle/CircleScreen.tsx`:** локальная `normalizeCircleTonic` через `CIRCLE_SLOTS`; если на этапе 5 понадобится общий помощник, его можно вынести в ядро с тестом.
- **`src/features/modes/ModesScreen.tsx`:** состояния экрана — локальный индекс бокса (`boxIndex`, сбрасывается при смене звукоряда); при выборе тоники/звукоряда нормализует тонику и синхронизирует её в `App`. Пропсы: `selectedTonic`, `selectedScaleId`, `onSelectTonic`, `onSelectScale`, `onOpenFretboard`.
- **`src/features/fretboard/FretboardScreen.tsx`:** локальные состояния — `labelMode` (`'note'` по умолчанию) и `selectedCell: FretboardCellRef | null`; выбранная позиция хранится координатами (струна/лад), поэтому описание автоматически пересчитывается при смене тоники/звукоряда. Пропсы: `selectedTonic`, `selectedScaleId`, `onSelectTonic`, `onSelectScale`.

### Заметки и ограничения

- В `src/features/modes/ModesScreen.tsx` (строки 41, 72) и `src/features/fretboard/FretboardScreen.tsx` (строка 42) остались непокрытые защитные `throw` для невозможных отсутствующих карточек/паттернов — аналогично существующим защитным веткам этапов 1–3; на покрытие порогов не влияет.
- `src/components/SectionPlaceholder.tsx` и `src/lib/sections.ts` по-прежнему содержат типы/этапы для `modes`/`fretboard`, хотя маршруты их больше не используют; на этапе 5 при замене метронома их можно почистить, не меняя поведение.
- Все новые стили — в `src/styles.css` (секции `Modes`, `Fretboard screen`, `Fretboard diagram`); на 360 px компактный и полноэкранный грифы прокручиваются внутри `.fretboard__scroll`, страница не переполняется. При добавлении контента в карточку лада стоит сохранять `min-width: 0` у grid/flex-детей.
- `README.md` указывает статус этапа 4 «на проверке»; после приёмки оркестратору нужно обновить `docs/PLAN.md`/`docs/PROGRESS.md` и при необходимости статус в README.
- `docs/PROGRESS.md` на начало работы соответствовал фактическому состоянию репозитория (этапы 1–3 приняты, текущий фокус — этап 4); расхождений не обнаружено.

## 9. Доработка по замечаниям (заполняется при возврате этапа)

- **Дата:** —
- **Замечания оркестратора:** —
- **Что исправлено:** —
- **Проверки после доработки:** —
