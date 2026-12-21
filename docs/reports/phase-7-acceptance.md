# Отчёт по этапу 7 — «Финальная приёмка»

- **Дата:** 2026-12-22
- **Статус:** завершён (ожидает проверки оркестратором)
- **Коммит(ы):** `7fddf31` — `fix(phase-7): fix enharmonic UI defects and update README` (исправления дефектов, регрессионные тесты, E2E-сценарий, README); отчёт зафиксирован следующим локальным коммитом `docs(phase-7): add phase 7 acceptance report`
- **Команда запуска:** `/phase-7` (`.opencode/commands/phase-7.md`)
- **Итог:** все AC-1…AC-12 подтверждены (AC-10 — без smoke на Android-устройстве: в окружении нет устройства/AVD/эмулятора; ограничение зафиксировано ниже). `docs/SPEC.md`, `docs/PLAN.md`, `docs/PROGRESS.md` агентом реализации не изменялись.

## 1. Что сделано

- **P7-01. Полная верификация.** Проведены: `npm install`, smoke-проверка `npm run dev` и `npm run preview` (HTTP 200, заголовок «Круг гитариста»), `npm run typecheck`, `npm run lint`, `npm test -- --run`, `npm run test:coverage`, `npm run build`, `npm run test:e2e` (24 теста: 12 сценариев × 2 viewport, включая офлайн-перезагрузку, офлайн-навигацию по всем 5 разделам, manifest/иконки, native-сценарий, отсутствие внешних запросов и ошибок консоли), пересборка Android APK из чистого состояния (`npm run build` → `npx cap sync android` → `gradlew.bat clean assembleDebug`), проверка подписи `apksigner` и состава `aapt2 dump badging`. Дополнительно выполнен ручной браузерный аудит временным Playwright-скриптом вне репозитория: все 12 тональностей круга, переключатель F#↔Gb, матрица 9 звукорядов × 12 тоник в UI (108 комбинаций), 8 уроков с 16 заданиями, гриф (96 позиций), метроном (размеры и транспорт), метрики вёрстки 360×800 и 1280×800 для всех 5 разделов, консоль и сеть, контраст токенов.
- **P7-02. Аудит по спецификации.** Пройдены AC-1…AC-12 из `docs/SPEC.md` с доказательствами (таблица в разделе 5). Проверены границы раздела 8: только 5 разделов, 9 звукорядов, стандартный строй E A D G B E, 0–15 лады, единственный звук — метроном (Web Audio, осциллятор); нет бэкенда, аккаунтов, микрофона, сэмплов, внешних запросов, CDN и шрифтов; нет TODO/FIXME/lorem ipsum/заглушек/ошибочного «мексилидийский»; все зависимости из `package.json` используются; `git grep` по секретам — 0 находок; `android/local.properties`, keystore и сборочные артефакты не в git.
- **P7-03. Исправления и финальная сборка.** Найдены и исправлены 3 дефекта в рамках спецификации (подробности и RED→GREEN — в разделе 4):
  1. `src/features/circle/CircleScreen.tsx`: прогрессии строились от исходного `selectedTonic`, а не от нормализованного `circleTonic`; при переходе из «Ладов» с написанием вроде `A#`/`D#`/`G#`/`C#` панель круга показывала `Bb`/`Eb`/`Ab`/`Db`, а прогрессии — в старом написании (смешение энгармоник). Теперь прогрессии строятся от `circleTonic`.
  2. `src/features/modes/ModesScreen.tsx`: контекст «От той же тоники» выводил теоретическую ионийскую гамму с двойными знаками (например, для A# Phrygian: `A#–B#–C##–D#–E#–F##–G##`). Добавлен чистый помощник `getReferenceScale`/`formatReferenceScaleHint`: если у ионийской/эолийской гаммы от той же тоники появляются двойные знаки, показывается энгармонически эквивалентное написание без двойных знаков с явной пометкой (например, «Ионийский от той же высоты (энгармонически Bb): Bb–C–D–Eb–F–G–A.»).
  3. `src/features/modes/ModesScreen.tsx`: аккорды в «Применениях» заданы в C, но для выбранной тоники не C это не было подписано. Добавлена явная подпись «Обороты записаны римскими цифрами; аккорды приведены как пример для тоники C.»
  Пересобран финальный debug APK из чистого состояния; обновлён `README.md` (стадия, отчёт этапа 7, precache 10 записей, итоги проверок, актуальные путь/размер/SHA-256 APK, ограничения и команда запуска).
- **P7-04. Финальный отчёт.** Создан этот файл с таблицей AC-1…AC-12, доказательствами, путём и SHA-256 APK, известными ограничениями, остаточными рисками и итоговой командой запуска.

## 2. Изменённые и созданные файлы

Коммит `7fddf31`:

- `src/features/circle/CircleScreen.tsx` — прогрессии от нормализованного `circleTonic`.
- `src/features/circle/CircleScreen.test.tsx` — регрессионная проверка прогрессий при нормализации `A#` → `Bb`.
- `src/App.test.tsx` — интеграционная проверка перехода «Лады (A# Phrygian) → Круг (Bb)» с прогрессиями в Bb.
- `src/features/modes/ModesScreen.tsx` — энгармонический fallback для контекста «От той же тоники» без двойных знаков; подпись «пример для тоники C» в применениях.
- `src/features/modes/ModesScreen.test.tsx` — тест на отсутствие двойных знаков у A# Phrygian и проверка всех 9 × 12 карточек на двойные знаки в текстовых узлах; тест подписи «пример для тоники C».
- `e2e/critical.spec.ts` — E2E-сценарий «keeps enharmonic spellings consistent between modes and the circle».
- `README.md` — актуализированы стадия, ссылка на отчёт этапа 7, precache (10 записей), итоги проверок, APK, ограничения, команда запуска.

Новые файлы:

- `docs/reports/phase-7-acceptance.md` — этот отчёт.

Файлы `docs/SPEC.md`, `docs/PLAN.md`, `docs/PROGRESS.md` не изменялись (`git diff --name-only -- docs/SPEC.md docs/PLAN.md docs/PROGRESS.md` — пусто). Новых зависимостей нет.

## 3. Проверки

| Команда | Результат | Код выхода | Примечание |
|---------|-----------|------------|------------|
| `npm install` | PASS | 0 | `up to date, audited 583 packages`; 9 dev-advisories `npm audit`, `npm audit --omit=dev` — 0 |
| `npm run dev` (smoke, `127.0.0.1:5173`) | PASS | 0 | HTTP 200, `GET /` содержит «Круг гитариста»; процесс остановлен |
| `npm run preview` (smoke, `127.0.0.1:4173`) | PASS | 0 | HTTP 200, `GET /` содержит «Круг гитариста»; процесс остановлен |
| `npm run typecheck` | PASS | 0 | `tsc -b`, strict, включая `e2e/` и конфиги; 0 ошибок |
| `npm run lint` | PASS | 0 | `eslint .`; 0 замечаний |
| `npm test -- --run` | PASS | 0 | 31 файл, 652 теста (было 650; +2 регрессионных) |
| `npm run test:coverage` | PASS | 0 | all files: statements 98,47% (1036/1052), branches 95,71% (536/560), functions 99,65% (288/289), lines 98,43% (1008/1024); `src/domain/music` — 99,6 / 99,17 / 100 / 99,58; пороги 80/90 пройдены |
| `npm run build` (из удалённого `dist/`) | PASS | 0 | 63 модуля; `index.html` 0,89 kB, CSS 23,92 kB (gzip 4,68), JS 330,86 kB (gzip 98,87); PWA `generateSW`: precache 10 записей (409,43 KiB), `sw.js` и `workbox-9c191d2f.js` |
| `npm run test:e2e` | PASS | 0 | `npm run build && playwright test`: 24/24 (12 сценариев × `mobile-360x800` и `desktop-1280x800`), 11,9 с; каждый тест авто-фикстурой проверяет отсутствие внешних запросов, ошибок консоли и pageerror |
| `npx cap sync android` | PASS | 0 | Web-ассеты и конфиг скопированы; 1 плагин `@capacitor/app@9.0.3` |
| `android\gradlew.bat clean assembleDebug --no-daemon --console=plain` (с `JAVA_HOME` JDK 21 и `ANDROID_HOME`/`ANDROID_SDK_ROOT`) | PASS | 0 | Gradle 9.8.2, AGP 9.4.1; `BUILD SUCCESSFUL in 23s`, 94 задачи (86 выполнено, 8 up-to-date); APK создан |
| `apksigner verify --verbose app-debug.apk` | PASS | 0 | `Verifies`; APK Signature Scheme v2: true; debug-подпись (`CN=Android Debug`) |
| `aapt2 dump badging app-debug.apk` | PASS | 0 | package `ru.guitarcircle.app`, versionCode 1, versionName 1.0, label «Круг гитариста», launchable activity `ru.guitarcircle.app.MainActivity`, minSdk 26, targetSdk 37, compileSdk 37; permissions: `android.permission.INTERNET`, `ru.guitarcircle.app.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` |
| Сверка web-ассетов `dist/` и `android/app/src/main/assets/public/` по SHA-256 | PASS | 0 | SHA-256 всех JS/CSS-чанков совпадают (включая `index-C9nHc9u9.js` и `index-C_bJK3af.css`) |
| `adb devices -l`, `avdmanager list avd`, проверка `emulator.exe` | NOT VERIFIED / BLOCKED | — | Устройств нет (`List of devices attached` пуст), AVD нет, `emulator.exe` отсутствует — smoke-тест APK на Android не выполнялся |
| `npm audit` | INFO | 1 | 9 advisories: 4 moderate (`vite-plugin-pwa → workbox-build → glob/minimatch`) и 5 high (`@capacitor/cli → native-run → plist/xcode/simple-plist`), только dev-инструментарий; `npm audit --omit=dev` — 0; авто-исправление требует несовместимого понижения мажорных версий, не выполнялось |
| Ручной security/cleanliness-скан (`git grep` по шаблонам секретов, `console.log`, `TODO`/`FIXME`/`lorem ipsum`/«мексилидийск»; `git diff --check`; `git ls-files` на `local.properties`/keystore/`dist`/`node_modules`) | PASS | 0 | Реальных находок нет; `console.log` отсутствует; запрещённые слова — только в тесте-проверке `src/content/content.test.ts`; секреты/keystore/`local.properties` не в индексе; `git diff --check` чист (только предупреждения LF→CRLF) |
| Ручной браузерный аудит (временный Playwright-скрипт вне репозитория, production-preview, Chromium) | PASS | 0 | 360×800 и 1280×800: у всех 5 разделов `docOverflow = 0`, `clippedText = []`, `clippedControls = []`, `smallControls = []`, `unnamedButtons = []`, по одному `<h1>`; консольных ошибок и внешних запросов — 0; матрица режимов 108/108 без двойных знаков; круг 12/12 + F#↔Gb; уроки 8×2; гриф 96; метроном 2/4, 3/4, 4/4, 6/8 → 2/3/4/6 долей. Артефакты — во временном каталоге `C:\Users\Admin\AppData\Local\Temp\opencode\phase7-check\` (`report.json`, `recheck.json`, скриншоты) |

Итоговая сводка верификации (по `verification-loop`):

```text
Build:     PASS (web + debug APK; Gradle BUILD SUCCESSFUL)
Types:     PASS (0 errors)
Lint:      PASS (0 warnings)
Tests:     PASS (652/652 passed, 98.47% statements / 95.71% branches / 99.65% functions / 98.43% lines; E2E 24/24 passed)
Security:  PASS (0 real findings; 9 dev-tooling advisories documented, prod audit 0)
Diff:      7 файлов в 7fddf31 + отчёт; docs/SPEC.md, docs/PLAN.md, docs/PROGRESS.md не изменены
Overall:   READY для проверки оркестратором
Target:    VERIFIED для web/PWA в Chromium (360×800, 1280×800, офлайн через SW) и сборки/подписи APK; Android-устройство/эмулятор — NOT VERIFIED (нет устройства/AVD/эмулятора)
```

## 4. Доказательства TDD (RED → GREEN)

Навыки `tdd-workflow` и `verification-loop` загружены и соблюдались; для каждого дефекта сначала добавлялся падающий тест.

| Блок | RED (до исправления) | GREEN (после исправления) |
|------|----------------------|---------------------------|
| Прогрессии круга при нормализованном написании | `npx vitest run src/features/circle/CircleScreen.test.tsx src/App.test.tsx src/features/modes/ModesScreen.test.tsx` → 3 файла, 3 теста упали: `CircleScreen` — `Unable to find an element with the text: Bb–F–Gm–Eb`; `App` — `Expected element to have text content` для `Bb–F–Gm–Eb`; `ModesScreen` — не найдена подпись `пример ... тоники C`; exit 1 | `CircleScreen` использует `getProgression(circleTonic, ...)`; после добавления подписи в `ModesScreen` — те же 3 файла: 27 тестов пройдено, exit 0; позже добавлен E2E-сценарий, входит в 24/24 |
| Подпись аккордов «пример для тоники C» | В первом RED-прогоне тест `labels application chords as a C example when a different tonic is selected` упал: `Unable to find an element with the text: /пример .*тоники C/i`; exit 1 | Добавлен абзац-подпись в секцию «Применения»; `ModesScreen.test.tsx`: 9 тестов пройдено, exit 0 |
| Двойные знаки в контексте «От той же тоники» | Ручной браузерный аудит выявил 9 комбинаций `9 × 12` с двойными знаками в тексте карточки (A# Phrygian: `A#–B#–C##–D#–E#–F##–G##` и др.). Добавлены тест на A# Phrygian и проверка всех текстовых узлов карточки в матричном тесте: `npx vitest run src/features/modes/ModesScreen.test.tsx` → 2 теста упали (`expected ... not to match /[A-G]##/` и матричный тест), exit 1 | Добавлены `getReferenceScale` и `formatReferenceScaleHint` с энгармоническим fallback без двойных знаков; `ModesScreen.test.tsx`: 9 тестов пройдено, exit 0; повторный браузерный аудит: 108 комбинаций, `failures: []`, exit 0 |

## 5. Аудит критериев приёмки (AC-1…AC-12)

| ID | Статус | Доказательства |
|----|--------|----------------|
| AC-1 | PASS | `npm install` — exit 0; smoke `npm run dev` и `npm run preview` — HTTP 200; `npm run typecheck` — exit 0; `npm run lint` — exit 0; `npm test -- --run` — 31 файл, 652 теста, exit 0; `npm run test:coverage` — пороги 80/90 пройдены (98,47 / 95,71 / 99,65 / 98,43), exit 0; `npm run build` — exit 0; `npm run test:e2e` — 24/24, exit 0. |
| AC-2 | PASS | Разделы «Круг», «Как играть», «Лады», «Гриф», «Метроном» реализованы в `src/features/*` и `App.tsx`; заглушек нет (поиск `разработке|заглушк|placeholder` по `src` — только тесты/проверки). Контент: 9 карточек (`src/content/scales.ts`), 8 уроков и 16 заданий (`src/content/lessons.ts`), 4 прогрессии (`src/content/progressions.ts`), 11 аппликатур (`src/content/fingerings.ts`); проверено тестами `content.test.ts`/`fingerings.test.ts`, ручным аудитом (8 уроков × 2 задания с раскрытием ответа) и E2E. |
| AC-3 | PASS | Табличные тесты `scale-matrix.test.ts` (108 комбинаций 12×9 + структурные проверки, без двойных знаков), `scales.test.ts`, `notes.test.ts`, `keySignature.test.ts`, `circle.test.ts`, `chords.test.ts`, `fretboard.test.ts`, `index.test.ts`; UI-тесты `ModesScreen.test.tsx` (9×12, теперь включая все текстовые узлы карточки) и `FretboardScreen.test.tsx`/`FretboardDiagram.test.tsx` (9×12); ручной браузерный аудит 108/108 без двойных знаков и без `undefined/NaN/мексилид`, круг 12/12 и F#↔Gb без смешения; новый E2E «keeps enharmonic spellings consistent between modes and the circle». Найденные дефекты энгармоники исправлены (раздел 4). |
| AC-4 | PASS | `CircleScreen.test.tsx` (12 секторов, выбор, ключевые знаки, относительный минор, ступени, аккорды, 4 прогрессии, направление, F#↔Gb, энгармоническая граница, клавиатура, нормализация); `CircleDiagram.tsx` — 12 секторов с `<g role="button">`, roving tabindex, стрелки/Home/End/Enter/Space, ARIA-подписи; E2E `circle` (G, 1 диез, Em, G–D–Em–C, направление, клавиатурный переход к F#, F#→Gb, переход в «Лады»); ручной аудит всех 12 тональностей (ключевые знаки, относительный минор, I–V–vi–IV) и F#↔Gb; исправлено смешение прогрессий при нормализации `A#`→`Bb` (раздел 4). |
| AC-5 | PASS | `src/content/lessons.ts` — 8 уроков, по 2 задания с непустыми `answer` и `explanation` (тесты `content.test.ts`, сверка примеров с ядром); `LessonsScreen.test.tsx` (порядок, структура, показ/скрытие ответов, отметка, прогресс); `App.test.tsx` (сохранение и восстановление после перемонтирования, fallback при заблокированном `localStorage`); E2E `lessons` (ответ, отметка, «Пройдено 1 из 8» после reload); ручной аудит — все 8 уроков открываются, 16/16 ответов раскрываются. |
| AC-6 | PASS | `SCALE_CARDS` — 9 звукорядов с русским/английским названиями, характерной ступенью, описанием, 3 применениями; формулы из `SCALE_DEFINITIONS` (сверка с каноническими в `content.test.ts`); `FINGERING_PATTERNS` — 11 паттернов (7 ладов + 2×2 пентатоники), тест `fingerings.test.ts` проверяет все 12 тоник, диапазон 0–15, совпадение нот/ступеней с ядром, наличие тоники; `ModesScreen.test.tsx` (9×12, формулы, ноты, контексты, боксы, «Открыть на грифе»); ручной аудит 108/108 и браузерная проверка всех 108 комбинаций (0 ошибок). |
| AC-7 | PASS | `FretboardDiagram.tsx` — 6 струн × 16 позиций = 96 ячеек, компактный и полноэкранный режимы, тоника квадратной формой + ромбом + цветом + ARIA «тоника», подписи «ноты/ступени», roving tabindex, стрелки/Home/End/Enter/Space, клик/тап; `FretboardScreen.tsx` — выбор тоники/лада, переключатель подписей, сброс выбранной позиции, readout; `FretboardDiagram.test.tsx`/`FretboardScreen.test.tsx` (96 позиций, эталонные C Dorian, F#/Gb, пентатоники, 9×12); E2E `modes and fretboard` (D Dorian, 96 кнопок, выбор 6/10 → «D — 1 ступень», «Струна 6, лад 10 · тоника», «Ступени», сброс); ручной аудит — 96 кнопок, readout, degree, disabled reset; звука на грифе нет. |
| AC-8 | PASS | `metronomeLogic.test.ts` (19 тестов: BPM 40–240, clamp, размеры 2/4, 3/4, 4/4, 6/8 → 2/3/4/6 долей, акцент только на первую, tap tempo, 6/8 — шесть восьмых); `metronomeEngine.test.ts` (18 тестов: lookahead-планировщик 25 мс / 100 мс, точная сетка без дрейфа, частоты 1000/1600 Гц, громкость, повторный старт/стоп, очистка узлов/таймеров, `dispose`, ошибки); `MetronomeScreen.test.tsx` (10 тестов, включая ошибку Web Audio и размонтирование); E2E `metronome` (240 BPM, 6/8, акцент, старт/стоп, реальное продвижение активных долей); ручной аудит: min/max BPM 40/240, громкость 0/100, размеры 2/3/4/6, статусы «играет/остановлен»; поиск по `src` подтверждает отсутствие другого аудио (Web Audio/осциллятор только в метрономе). Реальный звук на акустике не прослушивался (см. раздел 8). |
| AC-9 | PASS | `e2e/pwa.spec.ts`: manifest (`name`, `short_name`, `description`, `start_url: /`, `display: standalone`, `theme_color`, `background_color`, `lang: ru`, иконки 192/512/maskable 512) и локальные PNG (сигнатура, размеры по IHDR); регистрация `/sw.js`, `clientsClaim`, precache 10 записей; офлайн-перезагрузка (`fromServiceWorker() === true`), офлайн-навигация по всем 5 разделам; `viewport-fit=cover`; native-сценарий (SW не регистрируется, `/sw.js` не запрашивается, кнопка установки скрыта). `PwaInstallButton.test.tsx`/`pwaClient.test.ts`/`usePwaUpdates.test.tsx`/`PwaNotices.test.tsx` покрывают `beforeinstallprompt`, скрытие без события и уведомление об обновлении; `dist/sw.js` не вызывает `skipWaiting()` автоматически (только по сообщению `SKIP_WAITING`). Реальный системный диалог установки и полный цикл обновления двумя сборками вручную не проверялись (раздел 8). |
| AC-10 | PASS | Debug APK пересобран из чистого состояния: `android/app/build/outputs/apk/debug/app-debug.apk`, 4 808 470 байт, SHA-256 `D406F99F0D6957C1BCAF5C9A36F30D97804A7F1DFD320221149B2F96725C8CC8`; `apksigner verify` — `Verifies`, APK Signature Scheme v2, debug; `aapt2 dump badging` — пакет `ru.guitarcircle.app`, label «Круг гитариста», `MainActivity`, minSdk 26, targetSdk 37, разрешения только `INTERNET` и сигнатурное `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`; web-ассеты в APK совпадают с `dist/` по SHA-256. Smoke на устройстве/эмуляторе — **NOT VERIFIED**: `adb devices` пуст, AVD и `emulator.exe` отсутствуют (условие «при наличии устройства/эмулятора» не выполнено); команды установки приведены в README и разделе 8. |
| AC-11 | PASS | E2E `responsive.spec.ts` на 360×800 и 1280×800: все 5 разделов без горизонтального переполнения, обрезаний и целей < 44×44 px; экран урока с раскрытым ответом и метроном 6/8; ручной аудит на обоих viewport: `docOverflow = 0`, `clippedText = []`, `clippedControls = []`, `smallControls = []`, `unnamedButtons = []`, по одному `<h1>`; контраст токенов (WCAG AA ≥ 4,5:1): текст/фон 15,81; muted/surface 8,78; accent/surface 8,17; accent-contrast/accent 8,80; focus/surface 12,71; клавиатурное управление и ARIA проверены RTL/E2E; `:focus-visible`, `prefers-reduced-motion`, safe-area insets и `touch-action` присутствуют в `styles.css`; ручной скринридер/axe не выполнялись (раздел 8). |
| AC-12 | PASS | `README.md` обновлён: запуск, команды проверок, сборка PWA, сборка и release-подпись APK, структура, ограничения, финальные результаты и путь/SHA-256 APK; `docs/SPEC.md`/`PLAN.md`/`PROGRESS.md` не изменялись. E2E-фикстура автоматически проверяет отсутствие внешних запросов, ошибок консоли и pageerror в каждом из 24 тестов; ручной аудит — 0 ошибок консоли/внешних запросов; `git grep` по `fetch/XMLHttpRequest/WebSocket/EventSource/sendBeacon/https?://` в `src` — внешних загрузок нет; границы раздела 8 соблюдены (5 разделов, 9 звукорядов, стандартный строй 0–15, только метроном, без сети/аккаунтов/микрофона/лишних ладов; новых зависимостей нет). |

## 6. Артефакты

- **APK (debug, финальная сборка из чистого состояния):**
  - путь: `F:\Projects\Guitar-trainer\android\app\build\outputs\apk\debug\app-debug.apk` (относительно репозитория: `android/app/build/outputs/apk/debug/app-debug.apk`; в git не коммитится);
  - размер: **4 808 470 байт** (≈ 4,59 MiB);
  - SHA-256: **`D406F99F0D6957C1BCAF5C9A36F30D97804A7F1DFD320221149B2F96725C8CC8`**;
  - подпись: debug, APK Signature Scheme v2 (`Verifies`), `CN=Android Debug`;
  - пакет/подпись/состав: `ru.guitarcircle.app`, «Круг гитариста», `MainActivity`, minSdk 26, targetSdk 37, permissions: `android.permission.INTERNET`, `ru.guitarcircle.app.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`;
  - web-ассеты в `assets/public/`: `index-C9nHc9u9.js`, `index-C_bJK3af.css`, `virtual_pwa-register-DD0eA2NQ.js`, `web-BfITwQKz.js`, `workbox-window.prod.es5-Bd17z0YL.js`, `manifest.webmanifest`, `sw.js`, `workbox-9c191d2f.js`, иконки 192/512/maskable 512; SHA-256 совпадают с `dist/`.
- **Web-сборка** (в git не коммитится): `dist/index.html` 0,89 kB; CSS `index-C_bJK3af.css` 23,92 kB (gzip 4,68); JS `index-C9nHc9u9.js` 330,86 kB (gzip 98,87), `virtual_pwa-register-DD0eA2NQ.js` 0,89 kB, `web-BfITwQKz.js` 0,92 kB, `workbox-window.prod.es5-Bd17z0YL.js` 5,65 kB; `dist/manifest.webmanifest` 0,61 kB; precache 10 записей (409,43 KiB).
- **Отчёт покрытия:** `coverage/` (генерируется `npm run test:coverage`, в git не коммитится).
- **Временные артефакты аудита (вне репозитория):** `C:\Users\Admin\AppData\Local\Temp\opencode\phase7-check\report.json`, `recheck.json`, скриншоты `phase7-360x800-*.png` и `phase7-1280x800-*.png`; логи `C:\Users\Admin\AppData\Local\Temp\opencode\phase7-coverage-final.log`, `phase7-e2e-final.log`, `phase7-gradle.log`; скрипты `phase7-audit.mjs`, `phase7-recheck.mjs`, `phase7-smoke.mjs`. В репозиторий не добавлялись.
- **Локальные (не коммитятся):** `android/local.properties`, `android/app/src/main/assets/` (генерируется `cap sync`), `android/app/build/`, Gradle-кэш.

## 7. Отклонения от плана и спецификации

- Отклонений по объёму и продуктовым требованиям нет; этап 7 выполнен в границах `docs/PLAN.md` и `docs/SPEC.md`. Новые функции вне спецификации не добавлялись, зависимости не менялись, `docs/SPEC.md`, `docs/PLAN.md`, `docs/PROGRESS.md` не редактировались.
- **Исправления в рамках спецификации:** нормализация прогрессий круга, энгармонический fallback без двойных знаков в контексте «От той же тоники», явная подпись «пример для тоники C» в применениях. Все три закрыты тестами (RED→GREEN) и не меняют продуктовых требований.
- **Трактовка AC-10:** критерий требует smoke-тест «при наличии устройства/эмулятора». В окружении устройств нет, поэтому APK проверен по сборке/подписи/составу, а smoke на Android честно зафиксирован как NOT VERIFIED (как и на этапе 6).
- **Трактовка AC-8/AC-9:** функциональность метронома и PWA проверена автотестами, моками и Playwright; реальное звучание на акустике, системный диалог установки и полный цикл обновления SW двумя сборками не проверялись вручную — перечислены в разделе 8.

## 8. Что не проверено и почему

- **Smoke-тест APK на реальном Android-устройстве или эмуляторе — NOT VERIFIED.** `adb devices -l` пуст, `avdmanager list avd` пуст, `emulator.exe` в SDK отсутствует. Не проверены вживую: запуск APK, локальный бандл в Android WebView без сети, иконка/splash, тёмная тема без белой вспышки, safe-area/статус-бар, аппаратная кнопка «Назад», Web Audio в WebView, поворот/сворачивание. Команды пользователю:
  ```powershell
  adb devices
  adb install -r android\app\build\outputs\apk\debug\app-debug.apk
  adb shell am start -n ru.guitarcircle.app/.MainActivity
  ```
  После установки отключите сеть на устройстве и пройдите 5 разделов; для проверки кнопки «Назад» используйте системную навигацию.
- **Реальный звук метронома на акустике/наушниках.** Headless Chromium без звукового вывода; проверены логика частот/огибающей/громкости и сетка без дрейфа на фейковом `AudioContext`, а также продвижение визуальных долей в реальном браузере (E2E). Насколько чисто звучит клик на реальных колонках, не оценивалось.
- **Системный диалог установки PWA и полный цикл обновления service worker (две сборки на одном origin).** Манифест, иконки, регистрация SW, precache, офлайн-перезагрузка и навигация проверены Playwright; кнопка `beforeinstallprompt` и баннеры обновления — RTL-тестами; сгенерированный `dist/sw.js` проверен на отсутствие автоматического `skipWaiting()` и наличие обработчика `SKIP_WAITING`. Реальный диалог установки в headless недоступен, сценарий «собрать новую версию → дождаться waiting SW → нажать „Обновить сейчас“» в E2E не воспроизводился.
- **Ручной аудит скринридером (NVDA/JAWS/VoiceOver) и автоматический axe.** Проверены семантика, роли, ARIA-подписи, клавиатура, roving tabindex, размеры целей ≥ 44 px, отсутствие переполнения/обрезаний, контраст токенов расчётом (WCAG AA) и скриншоты 360×800/1280×800; ручной скринридер и axe не запускались.
- **Release-сборка, release-подпись и публикация.** Не выполнялись: ключей пользователя нет, публикация не входит в этап (D-06); инструкция по `keytool` и `npx cap build android` — в README.
- **`npm audit`.** 9 advisories в dev-инструментарии (4 moderate + 5 high); `npm audit --omit=dev` — 0; автоисправление требует несовместимого понижения мажорных версий (`vite-plugin-pwa` 2.0.0 → 1.1.0, `@capacitor/cli` 9.2.0 → 0.0.113), не выполнялось, чтобы не менять зафиксированные версии; в рантайм-бандл и APK эти пакеты не входят.
- **Выделенный сканер секретов** (gitleaks/trufflehog) не настроен; использован локальный `git grep` по шаблонам (0 находок).

## 9. Риски и заметки для следующего этапа

- **Остаточные риски:**
  - без smoke-теста на Android остаётся риск отличий конкретного System WebView (локальный `https://localhost`, safe-area, Web Audio, splash/иконка); устраняется запуском APK на устройстве/эмуляторе по командам выше;
  - реальный звук метронома и системный диалог установки PWA не проверялись вручную;
  - 9 dev-advisories `npm audit` требуют отдельного решения при обновлении мажорных версий инструментов; на рантайм не влияют.
- **Если APK будет пересобран повторно**, SHA-256 изменится — актуальные путь/размер/SHA-256 нужно перезафиксировать в отчёте/README.
- **Покрытие:** все пороги пройдены (общее 98,47/95,71/99,65/98,43; ядро 99,6/99,17/100/99,58); непокрытые строки — защитные ветки (`chords.ts:56`, `storage.ts:79`, `platform.ts:17`, защитные `throw` в экранах, ветки движка метронома/`pwaClient`).
- **Итоговая команда запуска:** `npm install && npm run dev` (production-предпросмотр: `npm run build && npm run preview`; E2E: `npm run test:e2e`; APK: `npm run build && npx cap sync android && cd android && .\gradlew.bat assembleDebug`).
- **Оркестратору:** обновить статус этапа 7 в `docs/PLAN.md` и `docs/PROGRESS.md` (агентом реализации эти файлы не изменялись); при наличии устройства/эмулятора — выполнить smoke-тест APK и дополнить приёмку.

## 10. Доработка по замечаниям (заполняется при возврате этапа)

- **Дата:** —
- **Замечания оркестратора:** —
- **Что исправлено:** —
- **Проверки после доработки:** —
