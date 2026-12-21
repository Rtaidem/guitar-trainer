# Отчёт по этапу 5 — «Метроном, PWA и офлайн»

- **Дата:** 2026-12-21
- **Статус:** завершён (ожидает проверки оркестратором)
- **Коммит(ы):** `c39e343` — `feat(phase-5): add metronome, PWA and offline E2E` (код, тесты, PWA-конфигурация, иконки, E2E, README); отчёт зафиксирован следующим локальным коммитом `docs(phase-5): add phase 5 report`
- **Команда запуска:** `/phase-5` (`.opencode/commands/phase-5.md`)

## 1. Что сделано

- **P5-01. Чистая логика метронома.** Создан `src/features/metronome/metronomeLogic.ts` без импортов React и Web Audio: константы `BPM_MIN = 40`, `BPM_MAX = 240`, `DEFAULT_BPM = 120`, `TAP_TIMEOUT_MS = 2000`, `TAP_HISTORY_LIMIT = 8`; типы `TimeSignature` (`2/4`, `3/4`, `4/4`, `6/8`), `TimeSignatureOption`, `BeatMarker`; функции `getTimeSignature`, `getBeatCount`, `clampBpm` (округление, ограничение диапазона, безопасный fallback для нечисловых значений), `getSecondsPerBeat`, `buildBeatPattern` (акцент только на первой доле, отключаемый), `computeTapTempo` (среднее интервалов последней серии нажатий, сброс после паузы длиннее таймаута, ограничение 40–240 BPM, устойчивость к неубывающим/невалидным меткам). Для 6/8 — шесть долей (восьмых), акцент на первую, BPM относится к восьмой (D-03). Модульные табличные тесты — `metronomeLogic.test.ts` (19 тестов).
- **P5-02. Аудиодвижок и экран метронома.** Создан `src/features/metronome/metronomeEngine.ts`: класс `MetronomeEngine` с lookahead-планировщиком (`LOOKAHEAD_MS = 25`, `SCHEDULE_AHEAD_SECONDS = 0.1`, `START_DELAY_SECONDS = 0.05`, `CLICK_DURATION_SECONDS = 0.06`), осцилляторным кликом без сэмплов (синус `ACCENT_FREQUENCY = 1600` Гц для акцента и `BEAT_FREQUENCY = 1000` Гц для долей, короткая огибающая GainNode: атака 2 мс, экспоненциальный спад 60 мс, пик от громкости: 0,9 для акцента и 0,55 для обычной доли), очередь визуальных долей по аудио-времени, `setBpm`, `setTimeSignature`, `setAccentEnabled`, `setVolume`; `start()` возвращает `boolean`, возобновляет `AudioContext` из жеста пользователя через `resume()`, защищён от повторного запуска и дублирующих таймеров; `stop()` очищает интервал, очередь и запланированные узлы; `dispose()` закрывает контекст; ошибки создания/возобновления/закрытия контекста передаются в `onError` без необработанных исключений. `createBrowserAudioContext` поддерживает `AudioContext` и `webkitAudioContext`, при отсутствии Web Audio API бросает понятную ошибку. `setBpm` пересчитывает время следующей доли от последней запланированной (новый темп применяется со следующей доли), `setTimeSignature` сбрасывает счётчик долей и очередь визуализации. Создан `src/features/metronome/MetronomeScreen.tsx`: заголовок «Метроном», крупный вывод `N BPM`, слайдер 40–240 и кнопки ±1 BPM, `Tap tempo` с подсказкой, кнопка `Старт`/`Стоп` (`aria-pressed`), размеры `2/4`, `3/4`, `4/4`, `6/8` (SegmentedControl), переключатель «Акцент на первую долю» (по умолчанию включён), громкость 0–100% со слайдером, визуальные доли `<ol aria-label="Доли такта">` с `data-beat-index`, `data-accent`, `data-active`, `aria-current`, подписью «Доля 1, акцент» и текстом текущей доли, `role="status"` состояния, `role="alert"` при ошибке Web Audio API. `App.tsx` теперь рендерит `MetronomeScreen` вместо заглушки; `SectionPlaceholder`, его типы и стили удалены, все 5 разделов реализованы. Тесты: `metronomeEngine.test.ts` (18, фейковые `AudioContext` и таймеры, проверка точной сетки без дрейфа, 6/8, визуальных долей, повторного старта/стопа, очистки узлов, смены темпа/размера, громкости, ошибок, `dispose`) и `MetronomeScreen.test.tsx` (10, RTL с фейковым аудио-контекстом: значения по умолчанию, размеры, акцент, ограничение BPM, tap tempo, громкость, ошибка Web Audio API, старт/стоп с активными долями, очистка при размонтировании, отклонение `resume`). `App.test.tsx` обновлён: проверяет реальный экран метронома и кнопку установки PWA.
- **P5-03. PWA.** В `vite.config.ts` подключён `vite-plugin-pwa@2.0.0` (exact): `registerType: 'prompt'`, `injectRegister: false`, `includeManifestIcons: false` (чтобы не дублировать иконки в precache вместе с `globPatterns`), manifest с `name: «Круг гитариста»`, `short_name: «Круг»`, `description`, `lang: 'ru'`, `start_url: '/'`, `scope: '/'`, `display: 'standalone'`, `theme_color: '#1a1410'`, `background_color: '#12100e'`, иконками `icons/icon-192.png` (`purpose: 'any'`), `icons/icon-512.png` (`purpose: 'any'`), `icons/icon-maskable-512.png` (`purpose: 'maskable'`); Workbox `globPatterns: ['**/*.{js,css,html,ico,png,svg}']`, `cleanupOutdatedCaches: true`, `clientsClaim: true`; `devOptions.enabled: false`. Сгенерированы локальные PNG-иконки в `public/icons/` (192×192, 512×512, maskable 512×512 с рисунком в безопасной зоне) в стиле круга с древесно-янтарным акцентом; `index.html` использует локальные иконки вместо data-URI. Создан `src/pwa/pwaClient.ts`: `getPwaEnvironment()` (production через `import.meta.env.PROD`, native через `Capacitor.isNativePlatform()` — задел для этапа 6, наличие `serviceWorker`), `createPwaClient()` — регистрация только в production, не в native и при поддержке `serviceWorker`; `immediate: true`; проброс `onNeedRefresh`, `onOfflineReady`, `onRegisterError` в колбэки; `update()` вызывает `updateServiceWorker(true)` только по явному действию; `dispose()` отменяет колбэки и не регистрирует SW после размонтирования; ошибки загрузчика/регистрации передаются в `onError`. Создан `src/pwa/loadRegister.ts` (динамический импорт `virtual:pwa-register`), `src/pwa/usePwaUpdates.ts` (React-хук состояния `needRefresh`, `offlineReady`, `registrationError`, `applyUpdate`, `dismissNeedRefresh`, `dismissOfflineReady`), `src/pwa/PwaNotices.tsx` (баннеры «Доступна новая версия приложения… Обновите, когда будет удобно: текущая сессия не закроется сама» с кнопками «Обновить сейчас»/«Позже» и «Приложение готово к работе офлайн» с кнопкой «Понятно»), `src/components/PwaInstallButton.tsx` (слушает `beforeinstallprompt`, скрыт без события, вызывает `preventDefault`, `prompt()` и `userChoice`, скрывается после выбора и по `appinstalled`, игнорирует некорректные события) и `AppShell` с кнопкой установки в шапке; `App.tsx` подключил `usePwaUpdates` и `PwaNotices`. В `src/vite-env.d.ts` добавлены типы `vite-plugin-pwa/client`. Тесты: `pwaClient.test.ts` (10), `usePwaUpdates.test.tsx` (3), `PwaNotices.test.tsx` (4), `PwaInstallButton.test.tsx` (4), `loadRegister.test.ts` (1), плюс тест кнопки установки в `App.test.tsx`.
- **P5-04. Playwright E2E.** Установлен `@playwright/test@1.66.1` (exact) и Chromium 161.0.8219.4 через `npx playwright install chromium`. Добавлены `playwright.config.ts` (два проекта: `mobile-360x800` — 360×800 с touch, `desktop-1280x800` — 1280×800; `webServer`: `npm run preview -- --host 127.0.0.1 --port 4173 --strictPort`, `reuseExistingServer: false`; `serviceWorkers: 'allow'`; `workers: 1`), `tsconfig.e2e.json` (подключён в `tsconfig.json`, поэтому `npm run typecheck` проверяет и E2E), скрипт `test:e2e`: `npm run build && playwright test`. Созданы `e2e/fixtures.ts` (auto-фикстура собирает все запросы, ошибки консоли и необработанные исключения и после каждого теста требует отсутствия внешних запросов, ошибок консоли и pageerror), `e2e/helpers.ts` (`waitForServiceWorker`, `gotoSection`, `expectNoHorizontalOverflow` с проверкой горизонтального переполнения документа, выхода контролов за viewport и целей нажатия ≥ 44×44 px), `e2e/pwa.spec.ts` (валидность manifest, локальные PNG-иконки с проверкой сигнатуры и размеров 192/512/maskable, регистрация SW `/sw.js`, `clientsClaim`/контроль страницы, precache 9 записей в Cache Storage, уведомление «Офлайн-режим» и его закрытие, офлайн-перезагрузка с `fromServiceWorker() === true` и офлайн-навигация по всем 5 разделам), `e2e/critical.spec.ts` (круг: выбор G, ключевые знаки, прогрессия, смена направления, клавиатурный переход к F#, переключатель F#→Gb, переход в «Лады»; уроки: ответ, отметка, сохранение после перезагрузки; лады и гриф: D Dorian, переход, выбор позиции 6/10, «Ступени», сброс; метроном: 240 BPM клавиатурой, 6/8, акцент, старт/стоп, смена активных долей в реальном времени), `e2e/responsive.spec.ts` (все 5 разделов на двух viewport без горизонтального переполнения, обрезаний и мелких целей; экран урока с ответом и метроном 6/8; загрузка всех разделов без внешних запросов и ошибок консоли).
- **P5-05. README и отчёт.** Обновлён `README.md`: стадия, стек (vite-plugin-pwa, Playwright, Chromium), команды (`test:e2e`, установка браузера, dev без SW), структура новых файлов, разделы «Метроном (этап 5)» и «PWA и офлайн (этап 5)», статус этапа 5 «на проверке», границы продукта. Создан этот отчёт. `docs/SPEC.md`, `docs/PLAN.md`, `docs/PROGRESS.md` не изменялись.

## 2. Изменённые и созданные файлы

- `src/features/metronome/metronomeLogic.ts`, `metronomeLogic.test.ts` — чистая логика BPM, tap tempo, размеров, долей и акцентов; 19 тестов.
- `src/features/metronome/metronomeEngine.ts`, `metronomeEngine.test.ts` — Web Audio lookahead-движок, осцилляторный клик, визуальные доли, очистка; 18 тестов.
- `src/features/metronome/MetronomeScreen.tsx`, `MetronomeScreen.test.tsx` — экран метронома и 10 RTL-тестов.
- `src/pwa/pwaClient.ts`, `pwaClient.test.ts` — контроллер регистрации SW и уведомлений; 10 тестов.
- `src/pwa/loadRegister.ts`, `loadRegister.test.ts` — загрузка `registerSW` из `virtual:pwa-register`; 1 тест.
- `src/pwa/usePwaUpdates.ts`, `usePwaUpdates.test.tsx` — хук состояния PWA; 3 теста.
- `src/pwa/PwaNotices.tsx`, `PwaNotices.test.tsx` — баннеры обновления и офлайна; 4 теста.
- `src/components/PwaInstallButton.tsx`, `PwaInstallButton.test.tsx` — кнопка установки через `beforeinstallprompt`; 4 теста.
- `src/components/AppShell.tsx` — обёртка шапки и кнопка установки PWA.
- `src/App.tsx`, `src/App.test.tsx` — реальный `MetronomeScreen`, подключение PWA-хука и баннеров; обновлённые/новые тесты.
- `src/components/SectionPlaceholder.tsx` — удалён (все разделы реализованы).
- `src/lib/sections.ts` — удалены неиспользуемые типы/константы заглушек.
- `src/styles.css` — стили метронома, PWA-баннеров, шапки с кнопкой установки; удалены стили заглушек; адаптивность и reduced motion сохранены.
- `vite.config.ts` — `VitePWA` (manifest, Workbox precache, prompt-режим, production-only SW), `test.include` ограничен `src/**`, чтобы Vitest не подхватывал E2E.
- `index.html` — локальные PNG-иконки, meta theme-color и описание сохранены.
- `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/icon-maskable-512.png` — локальные иконки PWA (PNG, 7495 / 24620 / 23981 байт).
- `src/vite-env.d.ts` — добавлена ссылка на типы `vite-plugin-pwa/client`.
- `playwright.config.ts`, `tsconfig.e2e.json`, `e2e/fixtures.ts`, `e2e/helpers.ts`, `e2e/pwa.spec.ts`, `e2e/critical.spec.ts`, `e2e/responsive.spec.ts` — Playwright-конфигурация, общие фикстуры/хелперы и 10 E2E-сценариев (20 запусков на двух viewport).
- `package.json`, `package-lock.json` — добавлены dev-зависимости `vite-plugin-pwa@2.0.0` и `@playwright/test@1.66.1`, скрипт `test:e2e`.
- `tsconfig.json` — добавлена ссылка на `tsconfig.e2e.json`.
- `README.md` — актуализированы стадия, стек, команды, структура, описание метронома и PWA, статус этапа 5.
- `docs/reports/phase-5-metronome-pwa.md` — этот отчёт.

Файлы `docs/SPEC.md`, `docs/PLAN.md`, `docs/PROGRESS.md` не изменялись (проверено `git diff --name-only -- docs/SPEC.md docs/PLAN.md docs/PROGRESS.md` — пусто).

## 3. Проверки

| Команда | Результат | Код выхода | Примечание |
|---------|-----------|------------|------------|
| `npm run typecheck` | PASS | 0 | `tsc -b`, strict, включая `e2e/` и конфиги; ошибок нет |
| `npm run lint` | PASS | 0 | `eslint .`, замечаний нет |
| `npm test -- --run` | PASS | 0 | 26 файлов, 630 тестов (было 18 файлов / 560 тестов; +70) |
| `npm run test:coverage` | PASS | 0 | all files: statements 98,38% (972/988), branches 95,67% (509/532), functions 100% (269/269), lines 98,33% (947/963); `src/features/metronome` — 95,96 / 92,85 / 100 / 95,85; `src/pwa` — 98,07 / 86,11 / 100 / 98,07; `src/components` — 100 / 96,8 / 100 / 100; `src/domain/music` — 99,6 / 99,17 / 100 / 99,58; пороги 80/90 пройдены |
| `npm run build` | PASS | 0 | `tsc -b && vite build`: 55 модулей; `dist/manifest.webmanifest` 0,61 kB; `dist/index.html` 0,86 kB; CSS `index-C_bJK3af.css` 23,92 kB (gzip 4,68 kB); JS `index-DRcz-qQ9.js` 321,35 kB (gzip 95,28 kB), `virtual_pwa-register` 0,89 kB, `workbox-window` 5,65 kB (gzip 2,20 kB); PWA v2.0.0 `generateSW`: precache 9 записей (399,20 KiB), сгенерированы `dist/sw.js` и `dist/workbox-9c191d2f.js` |
| `npm run test:e2e` | PASS | 0 | `npm run build && playwright test`: 20 тестов (10 сценариев × 2 проекта: mobile-360x800, desktop-1280x800), 20 passed, 1 worker, 9,9 c; Chromium 161.0.8219.4; каждый тест автоматически проверяет отсутствие внешних запросов, ошибок консоли и pageerror; офлайн-перезагрузка `fromServiceWorker() === true`, офлайн-навигация по всем 5 разделам; manifest/иконки/иконки maskable; precache 9 записей; 6/8 и активные доли метронома в реальном времени; отсутствие переполнения/обрезаний/целей < 44×44 px на обоих viewport |
| Smoke `npm run dev` (временный Playwright-скрипт вне репозитория, `http://127.0.0.1:5173`) | PASS | 0 | 360×800: все 5 разделов открываются; `navigator.serviceWorker.getRegistrations()` → 0 (SW не регистрируется в dev); ошибок консоли — 0; внешних запросов — 0 |
| `npm audit --json` | INFO | 1 (найдены уязвимости) | 4 moderate, 0 high/critical: транзитивные `vite-plugin-pwa@2.0.0 → workbox-build → glob/minimatch` (инструменты сборки, не рантайм-зависимость; не исправлялось, чтобы не менять зафиксированные версии без решения оркестратора) |
| Ручной security/cleanliness-скан (`git grep` по шаблонам секретов, `console.log`, маркерам незавершённых задач, запрещённым заглушкам; `Select-String` по новым/изменённым файлам; `git diff --check`) | PASS | 0 | В новых и изменённых файлах нет совпадений с шаблонами секретов, нет `console.log`, нет маркеров незавершённых задач, нет запрещённых заглушек/ошибочного названия лада; `any` встречается только в значении `purpose: 'any'` манифеста PWA и в слове `any` комментария `src/content/types.ts`; совпадения шаблонов секретов — только существующие ложные срабатывания в отчётах этапов 1 и 4 (описание самих шаблонов в тексте проверок), не секреты. `git diff --check` — только предупреждения о переводе LF→CRLF |
| Android-сборка | NOT APPLICABLE | — | этап 6; Capacitor и Android в этап 5 не входят |

Итоговая сводка верификации (по `verification-loop`):

```text
Build:     PASS
Types:     PASS (0 errors)
Lint:      PASS (0 warnings)
Tests:     PASS (630/630 passed, 98.38% statements / 95.67% branches / 100% functions / 98.33% lines; E2E 20/20 passed)
Security:  PASS (0 real findings in changed/new files; existing false positives in phase-1/phase-4 reports documentation; 4 moderate dev-tooling npm advisories documented)
Diff:      39 файлов в c39e343 + отчёт; docs/SPEC.md, docs/PLAN.md, docs/PROGRESS.md не изменены
Overall:   READY для приёмки оркестратором
Target:    VERIFIED для локального production-preview (Chromium 161, 360×800 и 1280×800, офлайн через service worker); реальное звуковое устройство и установка PWA вручную не проверялись
```

## 4. Доказательства TDD (RED → GREEN)

Навыки `tdd-workflow` и `verification-loop` загружены и соблюдались; для логики, движка, экрана и PWA-компонентов тесты писались до реализации.

| Блок | RED (до реализации) | GREEN (после реализации) |
|------|---------------------|--------------------------|
| Логика метронома (`metronomeLogic`) | `npx vitest run src/features/metronome/metronomeLogic.test.ts` → `Failed to resolve import "./metronomeLogic"`, 0 тестов, exit 1 | после `metronomeLogic.ts` — 19 тестов пройдено, exit 0 |
| Движок метронома (`metronomeEngine`) | `npx vitest run src/features/metronome/metronomeEngine.test.ts` → `Failed to resolve import "./metronomeEngine"`, 0 тестов, exit 1 | первый прогон: 17 passed, 1 failed — тест ожидал обычную частоту у всех кликов после первого в 6/8, но после полных шести долей седьмой клик снова акцентный; ожидание теста уточнено (частота акцента на кликах 0 и 6), реализация не менялась; после этого 18 тестов пройдено, exit 0 |
| Экран метронома (`MetronomeScreen`) | `npx vitest run src/features/metronome/MetronomeScreen.test.tsx` → `Failed to resolve import "./MetronomeScreen"`, 0 тестов, exit 1 | первый прогон: 8 passed, 2 failed — (1) тест tap tempo использовал `mockReturnValueOnce` для `performance.now`, который также вызывается внутренними планировщиками React, из-за чего значения «съедались»; тест переведён на управляемые часы через `mockImplementation`; (2) `getByRole('status')` находил ещё `<output>` (у него неявная роль `status`); статусу метронома добавлен `aria-label="Состояние метронома"`, тест ищет по имени. После исправления теста и доступного имени — 10 тестов пройдено, exit 0 |
| Интеграция метронома в `App` | `npx vitest run src/App.test.tsx -t "metronome"` → `Unable to find an accessible element with the role "button" and name "Старт"` (показывалась заглушка), exit 1 | после замены ветки на `MetronomeScreen`, удаления заглушки и обновления тестов — `App.test.tsx`: 9 тестов пройдено, exit 0 |
| Контроллер PWA (`pwaClient`) | `npx vitest run src/pwa/pwaClient.test.ts` → `Failed to resolve import "./pwaClient"`, 0 тестов, exit 1 | после `pwaClient.ts` — 10 тестов пройдено, exit 0 |
| PWA-хук, баннеры, кнопка установки | `npx vitest run src/pwa/usePwaUpdates.test.tsx src/pwa/PwaNotices.test.tsx src/components/PwaInstallButton.test.tsx` → 3 failed suites, `Failed to resolve import`, 0 тестов, exit 1 | после реализации файлов и добавления `VitePWA` в `vite.config.ts` (нужен для разрешения `virtual:pwa-register` в Vitest) — 11 тестов пройдено, exit 0. Отдельный `loadRegister.test.ts` сначала упал на импорте виртуального модуля в Vitest (`TypeError: The argument 'filename' must be a file URL...`); тест переведён на `vi.mock('virtual:pwa-register', ...)`, после чего 1 тест пройден, exit 0 |
| E2E (Playwright) | Тесты написаны после сборки PWA-конфигурации; первый прогон `npm run test:e2e`: 16 passed, 4 failed — (1) клик Playwright по центру bounding box SVG-сектора F# перехватывался корневым `<svg>` (не дефект UI: реальные `<path>` кликабельны); сценарий переведён на клавиатурную навигацию `ArrowRight` по секторам (дополнительно проверяет доступность с клавиатуры); (2) `getByText('240 BPM')` находил 3 элемента (лид, вывод, подсказка) — заменено на точный локатор `exact: true`. После исправлений тестов — 20 тестов пройдено на обоих viewport, exit 0 | `npm run test:e2e`: 20 passed, exit 0; PWA/офлайн-сценарии зелёные |
| Полный набор | — | `npm test -- --run`: 26 файлов, 630 тестов, exit 0; `npm run test:coverage`: пороги пройдены, exit 0; `npm run test:e2e`: 20/20, exit 0 |

## 5. Артефакты

- APK: не применимо для этапа 5.
- Иконки PWA (в репозитории): `public/icons/icon-192.png` (192×192, 7495 байт), `public/icons/icon-512.png` (512×512, 24620 байт), `public/icons/icon-maskable-512.png` (512×512, 23981 байт). Сгенерированы локальным временным Node-скриптом `C:\Users\Admin\AppData\Local\Temp\opencode\generate-icons.mjs` (в репозиторий не добавлялся); PNG проверяются E2E по сигнатуре и размерам.
- Сборка web (в git не коммитится): `dist/index.html`, `dist/manifest.webmanifest`, `dist/sw.js`, `dist/workbox-9c191d2f.js`, `dist/assets/index-C_bJK3af.css`, `dist/assets/index-DRcz-qQ9.js`, `dist/assets/virtual_pwa-register-myzMR4fj.js`, `dist/assets/workbox-window.prod.es5-Bd17z0YL.js`, `dist/icons/*`.
- Отчёт покрытия: `coverage/` (генерируется `npm run test:coverage`, в git не коммитится).
- E2E-артефакты: `test-results/` и `playwright-report/` не коммитятся (в `.gitignore`); успешный прогон не сохранял трейсы; при первом (красном) прогоне трейсы создавались во временном `test-results/` и не добавлялись в git.
- Временные скрипты вне репозитория: `C:\Users\Admin\AppData\Local\Temp\opencode\generate-icons.mjs`, `dev-smoke.mjs`, `check-sw.mjs`. В репозиторий не добавлялись.

## 6. Отклонения от плана и спецификации

- Отклонений по объёму и продуктовым требованиям нет; этап 5 выполнен в границах `docs/PLAN.md` и `docs/SPEC.md`. Capacitor и Android не затрагивались; ядро `src/domain/music` не изменялось; новых продуктовых разделов и звуков нет.
- **Принятые трактовки и решения:**
  - «Акцент на первую долю» реализован как включённый по умолчанию переключатель: по умолчанию первая доля выше и громче, при желании пользователь может отключить акцент; для 6/8 акцент также только на первую долю (D-03).
  - Для 6/8 BPM — частота восьмой; в UI явно показана подсказка «шесть восьмых… BPM — частота восьмой».
  - В UI добавлены кнопки ±1 BPM помимо слайдера 40–240 (удобство и доступность); это не меняет диапазон и логику.
  - Регистрация service worker выполняется только в production и дополнительно отключается при `window.Capacitor?.isNativePlatform?.() === true` (без добавления зависимости Capacitor) — выполнено требование FR-7 о native-режиме и подготовлен этап 6. В `npm run dev` SW не регистрируется (подтверждено smoke-скриптом).
  - `registerType: 'prompt'` и `clientsClaim: true`: `clientsClaim` позволяет первому SW сразу контролировать страницу после установки (офлайн-перезагрузка без дополнительного онлайн-перезапуска), при этом `skipWaiting` не включён автоматически — новый SW ждёт явного сообщения `SKIP_WAITING` после нажатия «Обновить сейчас», поэтому состояние сессии само не сбрасывается.
  - `includeManifestIcons: false` и `globPatterns` без `webmanifest`: manifest и иконки попадают в precache по одному разу (9 записей вместо 13 с дублями), при этом все ассеты, manifest и три иконки в precache присутствуют и проверены E2E.
  - Баннеры PWA выводятся в обычном потоке над оболочкой (не фиксированным оверлеем), чтобы не перекрывать контент и нижнюю навигацию на 360×800; кнопка установки размещена в шапке и скрыта, пока нет `beforeinstallprompt`.
  - При смене темпа во время воспроизведения новый интервал применяется со следующей доли (от последней запланированной); при смене размера счётчик долей и очередь визуализации сбрасываются. Это отражено в тестах движка.
  - Заглушка `SectionPlaceholder` и её типы/стили удалены, так как все 5 разделов реализованы; `App.tsx` рендерит `MetronomeScreen`.
  - E2E-клик по SVG-сектору F# заменён на клавиатурный переход `ArrowRight` (реальные `<path>` секторов кликабельны; Playwright кликает по центру bounding box группы, который может попадать в промежуток между кольцами). Это не ослабление проверки: выбранный сектор и панель F#/Gb проверяются, плюс подтверждена клавиатурная доступность круга.
  - `npm audit`: 4 moderate-предупреждения в цепочке сборки `vite-plugin-pwa → workbox-build → glob/minimatch`; не исправлялись автоматически, чтобы не менять зафиксированные версии без решения оркестратора. В рантайм-бандл и SW-рантайм эти пакеты не входят как клиентский код (Workbox-рантайм собирается в `sw.js`).

## 7. Что не проверено и почему

- **Реальный звук метронома (акустика).** В headless Chromium звук отключён (`--mute-audio`), запись/анализ звукового выхода не выполнялись. Проверены: логика частот/огибающей/громкости и точная сетка интервалов на фейковом `AudioContext` в unit-тестах, а также работа планировщика и визуальных долей в реальном браузере (активные доли меняются в реальном времени в E2E, что зависит от хода `AudioContext.currentTime`). Насколько чисто звучит клик на реальных колонках/наушниках, вручную не оценивалось.
- **Полный цикл обновления service worker в браузере (два билда).** UI-уведомление, вызов `updateServiceWorker(true)` по кнопке и отсутствие авто-перезагрузки проверены unit/RTL-тестами (`pwaClient`, `usePwaUpdates`, `PwaNotices`), а сгенерированный `dist/sw.js` проверен на отсутствие автоматического `skipWaiting` и наличие обработки сообщения `SKIP_WAITING`. Сценарий «собрать новую версию, дождаться waiting SW, увидеть баннер, нажать „Обновить сейчас“ и получить новую версию» в E2E не воспроизводился — требует двух последовательных сборок на одном origin; это кандидат на этап 7 при необходимости.
- **Реальный диалог установки PWA в Chrome.** Событие `beforeinstallprompt` в RTL-тестах и тесте `App` эмулируется; E2E проверяет manifest, иконки, service worker и офлайн, но не нажимает системный диалог установки (в headless он недоступен). Ручная установка на устройство/в браузер не выполнялась.
- **Физическое мобильное устройство, скринридеры и axe.** Вёрстка, отсутствие горизонтального переполнения, обрезаний и целей < 44×44 px проверены в Chromium на 360×800 и 1280×800; клавиатурное управление кругом, фокус и ARIA-атрибуты проверены RTL/E2E. Ручной аудит контраста, проверка NVDA/JAWS/VoiceOver и автоматический axe не выполнялись; реальный тач на устройстве не проверялся.
- **Capacitor/Android.** Не входят в этап 5; проверка `Capacitor.isNativePlatform()` в `pwaClient` покрыта unit-тестом с заглушкой, реальная native-среда будет проверена на этапе 6.
- **Выделенный сканер секретов** (gitleaks/trufflehog) в проекте не настроен; использован локальный `git grep`/`Select-String`-скан по шаблонам с ручной оценкой существующих ложных срабатываний в отчётах этапов 1 и 4.

## 8. Риски и заметки для следующего этапа

### Публичное API и точки расширения

- **`src/features/metronome/metronomeLogic.ts`:** `BPM_MIN`, `BPM_MAX`, `DEFAULT_BPM`, `TAP_TIMEOUT_MS`, `TAP_HISTORY_LIMIT`, `TIME_SIGNATURES`, типы `TimeSignature`, `TimeSignatureOption`, `BeatMarker`; функции `getTimeSignature`, `getBeatCount`, `clampBpm`, `getSecondsPerBeat`, `buildBeatPattern`, `computeTapTempo`.
- **`src/features/metronome/metronomeEngine.ts`:** константы `LOOKAHEAD_MS`, `SCHEDULE_AHEAD_SECONDS`, `START_DELAY_SECONDS`, `CLICK_DURATION_SECONDS`, `ACCENT_FREQUENCY`, `BEAT_FREQUENCY`; `createBrowserAudioContext()`; класс `MetronomeEngine` (`start(): boolean`, `stop()`, `dispose()`, `setBpm`, `setTimeSignature`, `setAccentEnabled`, `setVolume`, `isRunning`). Для будущих экранов/тестов можно использовать движок напрямую; он не зависит от React.
- **`src/features/metronome/MetronomeScreen.tsx`:** пропс `createAudioContext?: () => AudioContext` для инъекции в тестах; в `App` используется реализация по умолчанию.
- **`src/pwa/pwaClient.ts`:** `getPwaEnvironment()` (проверяет `import.meta.env.PROD`, `Capacitor.isNativePlatform()`, наличие `serviceWorker`), `createPwaClient(callbacks, environment, loadRegister)` → `{ update(), dispose() }`; типы `PwaRegisterOptions`, `RegisterServiceWorker`, `LoadRegisterServiceWorker`, `PwaClientCallbacks`, `PwaEnvironment`, `PwaClient`.
- **`src/pwa/usePwaUpdates.ts`:** хук `usePwaUpdates(options?)` с опциональной инъекцией `environment`/`loadRegister`; возвращает `needRefresh`, `offlineReady`, `registrationError`, `applyUpdate`, `dismissNeedRefresh`, `dismissOfflineReady`. `PwaNotices` — презентационный компонент; `PwaInstallButton` — самостоятельный компонент в шапке `AppShell`.
- **`vite.config.ts`:** PWA-настройки (manifest, `workbox.globPatterns`, `clientsClaim: true`, `registerType: 'prompt'`, `devOptions.enabled: false`). При добавлении новых типов ассетов расширьте `globPatterns`, чтобы они попали в precache. Манифест использует абсолютные пути `/icons/...` и `start_url: '/'` — при смене base или для Capacitor (если когда-либо понадобится SW в native) это нужно согласовать; сейчас в native SW отключён.
- **`e2e/`:** `fixtures.ts` экспортирует `test`/`expect` с auto-фикстурой диагностики (внешние запросы, ошибки консоли, pageerror); новые E2E-сценарии стоит импортировать из `./fixtures`, чтобы автоматически получать эти проверки. `helpers.ts` содержит `waitForServiceWorker`, `gotoSection`, `expectNoHorizontalOverflow` (переполнение, обрезание, цели ≥ 44 px). `playwright.config.ts` использует порт `4173` с `--strictPort` и `reuseExistingServer: false`; при занятом порте прогон упадёт — освободите порт.

### Заметки для этапа 6 (Capacitor/Android)

- `pwaClient` уже пропускает регистрацию SW при `Capacitor.isNativePlatform() === true`; `PwaInstallButton` в native-среде не получит `beforeinstallprompt` и не отобразится. При интеграции Capacitor стоит явно проверить это в native и при необходимости скрыть кнопку установки по `Capacitor.isNativePlatform()`.
- `dist/` содержит `manifest.webmanifest`, `sw.js` и локальные иконки; `webDir: 'dist'` подхватит их, но в native SW не регистрируется, а ассеты должны работать из встроенного бандла. Проверьте, что Capacitor не требует относительных путей для иконок manifest (сейчас пути абсолютные `/icons/...`) — при необходимости используйте `base` или отдельную native-конфигурацию, не ломая PWA-сборку.
- `npm run test:e2e` собирает production-бандл и использует preview; после `cap sync` регрессию web-тестов и E2E стоит прогнать повторно (это требование P6-05).
- На чистой машине для E2E нужен `npx playwright install chromium`; в текущем окружении Chromium 161 установлен в пользовательский кэш `ms-playwright`.
- `npm audit` показывает 4 moderate-предупреждения в dev-цепочке `vite-plugin-pwa → workbox-build → glob/minimatch`; при обновлении `vite-plugin-pwa` проверьте, что API `registerType: 'prompt'`/`virtual:pwa-register` и структура precache не изменились, и перезапустите E2E.

### Ограничения и покрытие

- В `src/features/metronome/MetronomeScreen.tsx` (строки 95, 106) и `MetronomeEngine`/`MetronomeLogic`/`pwaClient` остались отдельные защитные ветки (например, ранний выход при отсутствии контекста/движка, недостижимые значения вне диапазона), не влияющие на пороги; покрытие затронутых модулей выше 92% (кроме ветвей `pwaClient` — 80,95%, что выше порога 80%).
- `docs/PROGRESS.md` на начало работы соответствовал фактическому состоянию репозитория (этапы 1–4 приняты, следующий — этап 5); расхождений не обнаружено.
- `README.md` указывает статус этапа 5 «на проверке»; после приёмки оркестратор обновит `docs/PLAN.md`/`docs/PROGRESS.md` и при необходимости статус в README.

## 9. Доработка по замечаниям (заполняется при возврате этапа)

- **Дата:** —
- **Замечания оркестратора:** —
- **Что исправлено:** —
- **Проверки после доработки:** —
