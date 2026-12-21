# Отчёт по этапу 1 — «Фундамент и ядро теории музыки»

- **Дата:** 2026-12-21
- **Статус:** завершён
- **Коммит(ы):** `79f6f55` — `feat(phase-1): add foundation and music theory core` (код, тесты, конфигурация, README); отчёт зафиксирован следующим локальным коммитом `docs(phase-1): add phase 1 report`
- **Команда запуска:** `/phase-1` (`.opencode/commands/phase-1.md`)

## 1. Что сделано

- **P1-01. Каркас проекта.** Создан проект Vite 8 + React 19 + TypeScript 6 (strict): `package.json`, `package-lock.json`, `vite.config.ts`, `tsconfig.json` / `tsconfig.app.json` / `tsconfig.node.json`, `eslint.config.js` (ESLint 10 flat config + typescript-eslint + react-hooks), Vitest 5 + React Testing Library + jsdom + `@vitest/coverage-v8`, `src/test/setup.ts`. Скрипты: `dev`, `build`, `preview`, `typecheck`, `lint`, `test`, `test:coverage`. Порог покрытия: 80% глобально, 90% для `src/domain/music/**`.
- **P1-02. Структура каталогов и заглушка приложения.** Созданы `src/domain/music/`, `src/content/`, `src/features/`, `src/components/`, `src/lib/`, `src/test/`. `src/App.tsx` показывает `AppPlaceholder` с названием «Круг гитариста» и честным текстом о стадии этапа 1; кнопок и ложных функций нет. Тёмная минимальная тема без внешних шрифтов и сетевых ресурсов, локальная data-URI иконка.
- **P1-03. Модель нот.** `src/domain/music/notes.ts`: `SpelledNote` (буква + альтерация −2…+2), `PitchClass`, `Letter`, `Accidental`, `Interval`, парсинг/валидация (`parseNote`, `tryParseNote`), форматирование, pitch class, точное и энгармоническое сравнение, `accidentalCount`, `noteFromPitchClass` с предпочтением `sharp | flat`, именованные интервалы `INTERVALS`, транспозиция по интервалу (`transposeByInterval`, с сохранением буквы и отказом при выходе за двойную альтерацию) и хроматическая транспозиция (`transposeChromatic`). API различает `F#`/`Gb`, `C#`/`Db`, `B#`/`C`, `E#`/`F`.
- **P1-04. Круг.** `src/domain/music/keySignature.ts` и `src/domain/music/circle.ts`: 12 секторов в порядке квинт `C, G, D, A, E, B, F#/Gb, Db, Ab, Eb, Bb, F`; ключевые знаки выводятся из написания ионийской гаммы (`C` — без знаков, `F#` — 6 диезов, `Gb` — 6 бемолей, `C#` — 7 диезов, `Cb` — 7 бемолей), русские подписи; относительные миноры, включая `D#m/Ebm`; `getCircleEntries('sharp' | 'flat')` переключает сектор `F# ↔ Gb` согласованно с ключевыми знаками и относительным минором; соседи `dominant`/`subdominant`; `getCircleStep` возвращает строгий шаг по интервалу, изменение ключевых знаков (±1) и отдельно энгармоническую подстановку для отображения на круге (`F# → C#`, слот `Db`, `enharmonicReplacement: true`; `Gb → Cb`, слот `B`, `enharmonicReplacement: true`; `Gb → Db` — просто −1 бемоль).
- **P1-05. Аккорды и прогрессии.** `src/domain/music/chords.ts`: диатонические трезвучия I–ii–iii–IV–V–vi–vii° строятся из ступеней ионийской гаммы (корень, терция, квинта) с проверкой качества по интервалам; имена `C`, `Dm`, `Bdim` и римские цифры `I … vii°`; прогрессии `I–V–vi–IV`, `I–IV–V`, `ii–V–I`, `I–vi–ii–V` с транспозицией во все тональности, включая раздельные написания `F#`/`Gb`, `C#`/`Db`.
- **P1-06. Звукоряды.** `src/domain/music/scales.ts`: 9 звукорядов строго по `docs/SPEC.md` (7 ладов + мажорная/минорная пентатоника) с формулами полутонов и ступеней, построение от любой тоники по формулам (без списков нот по тональностям); выбор написания для всех 12 высот без двойных знаков (`getScaleSpellingOptions`, `getBestScaleSpellings`, `chooseScaleTonic`, `getScaleForPitchClass`); при равенстве числа знаков доступны альтернативы (`alternatives`), по умолчанию выбирается диезное написание (`F#`), переключатель `flat` даёт `Gb`; два способа получения лада — от той же тоники (`buildScale`) и от родительской мажорной гаммы (`getModeFromParentMajor`, `getModeParentMajor`), а также `getModeAlterations`.
- **P1-07. Гриф.** `src/domain/music/fretboard.ts`: стандартный строй `E2 A2 D3 G3 B3 E4` (MIDI 40, 45, 50, 55, 59, 64), струны 6→1 (индексы 0→5), открытые струны + лады 1–15 = 16 позиций на струну, 96 позиций; для каждой позиции MIDI, pitch class, написанная нота, октава, признак вхождения в звукоряд, ступень или `null`, признак тоники. Написание нот согласовано с ядром звукорядов, включая энгармонические случаи (например, открытая струна B в `Gb` Ionian — это `Cb4`, а не `B3`).
- **P1-08. Тесты ядра.** 9 тестовых файлов, 481 тест: `notes.test.ts`, `scales.test.ts`, `scale-matrix.test.ts` (таблица 12 высот × 9 звукорядов: 108 эталонных строк + структурные проверки + проверки равенств написания), `keySignature.test.ts`, `circle.test.ts`, `chords.test.ts`, `fretboard.test.ts`, `App.test.tsx`, `index.test.ts` (публичный barrel). Покрытие `src/domain/music` 99,6% statements / 99,17% branches / 100% functions / 99,58% lines.
- **P1-09. README и отчёт.** Обновлён `README.md` (стадия, стек, команды, структура, краткое описание ядра, статусы, границы). Создан этот отчёт.

## 2. Изменённые и созданные файлы

- `package.json`, `package-lock.json` — зависимости и скрипты, зафиксированные версии (Vite 8.4.5, React 19.3.1, TypeScript 6.0.3, Vitest 5.1.2, ESLint 10.17.0 и др.).
- `vite.config.ts` — плагин React, настройки Vitest (jsdom, setup, покрытие v8, пороги).
- `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json` — strict TypeScript, проверка приложения и конфига.
- `eslint.config.js` — flat config ESLint для TS/TSX.
- `index.html` — оболочка на русском, метаданные, локальная data-URI иконка.
- `src/main.tsx` — вход React (`StrictMode` + `createRoot`).
- `src/styles.css` — минимальные стили тёмной темы без внешних ресурсов.
- `src/App.tsx`, `src/components/AppPlaceholder.tsx` — корневой компонент и честная заглушка стадии.
- `src/App.test.tsx`, `src/test/setup.ts`, `src/vite-env.d.ts` — RTL-тест заглушки и настройка тестов.
- `src/content/.gitkeep`, `src/features/.gitkeep`, `src/lib/.gitkeep` — зарезервированные каталоги этапов 2+.
- `src/domain/music/notes.ts` (+ `notes.test.ts`) — модель нот, интервалы, транспозиция.
- `src/domain/music/scales.ts` (+ `scales.test.ts`, `scale-matrix.test.ts`) — звукоряды, написание, производные лады.
- `src/domain/music/keySignature.ts` (+ `keySignature.test.ts`) — ключевые знаки.
- `src/domain/music/circle.ts` (+ `circle.test.ts`) — круг, относительные миноры, соседи и шаги.
- `src/domain/music/chords.ts` (+ `chords.test.ts`) — диатонические аккорды и прогрессии.
- `src/domain/music/fretboard.ts` (+ `fretboard.test.ts`) — гриф 0–15.
- `src/domain/music/index.ts` (+ `index.test.ts`) — публичный API ядра.
- `README.md` — документация проекта.
- `docs/reports/phase-1-foundation.md` — этот отчёт.

Файлы `docs/SPEC.md`, `docs/PLAN.md`, `docs/PROGRESS.md` не изменялись.

## 3. Проверки

| Команда | Результат | Код выхода | Примечание |
|---------|-----------|------------|------------|
| `npm install` | PASS | 0 | 232 пакета, `found 0 vulnerabilities` |
| `npm run typecheck` | PASS | 0 | `tsc -b`, strict, ошибок нет |
| `npm run lint` | PASS | 0 | `eslint .`, замечаний нет |
| `npm test -- --run` | PASS | 0 | 9 файлов, 481 тест пройден |
| `npm run test:coverage` | PASS | 0 | statements 99,6% (252/253), branches 99,17% (120/121), functions 100% (69/69), lines 99,59% (244/245); `src/domain/music` — 99,6 / 99,17 / 100 / 99,58; пороги 80/90 пройдены |
| `npm run build` | PASS | 0 | `tsc -b && vite build`: 17 модулей, `dist/index.html` 0,94 kB, CSS 0,66 kB, JS 219,27 kB (gzip 68,72 kB) |
| `npm run preview` (smoke) | PASS | 0 | запуск на `127.0.0.1:4173`, `GET /` → HTTP 200, заголовок «Круг гитариста» найден; процесс остановлен |
| `npm run dev` (smoke) | PASS | 0 | запуск на `127.0.0.1:5173`, `GET /` → HTTP 200, заголовок найден, `/src/main.tsx` → HTTP 200; процесс остановлен |
| `npm run test:e2e` | NOT APPLICABLE | — | Playwright не входит в этап 1 (по плану — этап 5); скрипт пока не определён |
| Android-сборка | NOT APPLICABLE | — | этап 6 |
| Ручной security/cleanliness-скан | PASS | — | в файлах проекта нет совпадений с шаблонами секретов (`sk-…`, `api_key=…`, `BEGIN … PRIVATE KEY`, `_auth=`), нет `console.log`, `TODO`, `FIXME`, `lorem ipsum` и ошибочного написания миксолидийского; `docs/SPEC.md`/`PLAN.md`/`PROGRESS.md` без изменений |

Итоговая сводка верификации (по `verification-loop`):

```text
Build:     PASS
Types:     PASS (0 errors)
Lint:      PASS (0 warnings)
Tests:     PASS (481/481 passed, 99.6% statements / 99.17% branches / 100% functions / 99.59% lines)
Security:  PASS (0 findings in project files)
Diff:      34 файла в коммите 79f6f55 + отчёт
Overall:   READY для приёмки оркестратором
Target:    NOT APPLICABLE (локальный этап без развёртывания; dev/preview smoke выполнен)
```

## 4. Доказательства TDD (RED → GREEN)

Навыки `tdd-workflow` и `verification-loop` загружены и соблюдались; тесты писались до кода модулей.

| Блок | RED (до реализации) | GREEN (после реализации) |
|------|---------------------|--------------------------|
| Заглушка приложения | `npm test -- --run` → `Failed to resolve import "./App" from "src/App.test.tsx"`, exit 1 | после `App.tsx`/`AppPlaceholder.tsx` — 1 файл, 1 тест пройден, exit 0 |
| Модель нот | `npx vitest run src/domain/music/notes.test.ts` → `Failed to resolve import "./notes"`, exit 1 | 85 тестов пройдено (позже добавлены 2 теста на нестроковый ввод и `Cx`, итого 87), exit 0 |
| Звукоряды и матрица 12 × 9 | `npx vitest run src/domain/music/scales.test.ts src/domain/music/scale-matrix.test.ts` → `Failed to resolve import "./scales"`, exit 1 | после первой реализации 2 теста упали из-за ошибочного ожидания порядка нот в тесте (`D Dorian` — это вращение `C major`, а не тот же порядок); ожидание исправлено на сравнение множеств/сортировку без ослабления проверки, затем 264 теста пройдено, exit 0 |
| Ключевые знаки и круг | `npx vitest run src/domain/music/keySignature.test.ts src/domain/music/circle.test.ts` → `Failed to resolve import "./circle"` / `"./keySignature"`, exit 1 | 80 тестов пройдено, exit 0 |
| Аккорды и прогрессии | `npx vitest run src/domain/music/chords.test.ts` → `Failed to resolve import "./chords"`, exit 1 | 39 тестов пройдено, exit 0 |
| Гриф 0–15 | `npx vitest run src/domain/music/fretboard.test.ts` → `Failed to resolve import "./fretboard"`, exit 1 | 9 тестов пройдено, exit 0 |
| Публичный API (`index.ts`) | barrel-тест добавлен после сборки экспорта; импорт из `./index` выполняется | итоговый прогон: 9 файлов, 481 тест, exit 0 |

## 5. Артефакты

- APK: не применимо для этапа 1.
- Сборка web: `dist/index.html`, `dist/assets/index-C8g1LqcJ.css` (0,66 kB), `dist/assets/index-BrR5bl4I.js` (219,27 kB, gzip 68,72 kB); `dist/` в git не коммитится.
- Отчёт покрытия: `coverage/` (генерируется `npm run test:coverage`, в git не коммитится).
- Скриншоты/Playwright-отчёты: не создавались (не входят в этап 1).

## 6. Отклонения от плана и спецификации

- Отклонений по объёму и продуктовым требованиям нет; этап 1 выполнен в границах `docs/PLAN.md`.
- **Версия TypeScript:** в `package.json` зафиксирован TypeScript `6.0.3`, а не самая последняя `7.1.2`, потому что актуальный `typescript-eslint@8.77.0` имеет peer-ограничение `typescript >=4.8.4 <6.1.0`. Версия React, Vite, Vitest, ESLint и остальных библиотек — актуальные стабильные на 2026-12-21, API сверялись через Context7.
- **Скрипт `test:e2e`:** не добавлялся, так как по плану этапа 1 Playwright не обязателен (подключается на этапе 5); README это явно фиксирует.
- **Ошибочное ожидание в тесте:** при первом GREEN-прогоне тестов звукорядов ожидание для `D Dorian` сравнивало массивы в порядке обхода вместо множества нот; это была ошибка теста, а не реализации, исправлена до зелёного без изменения требований.
- **Защитная ветка в `chords.ts`:** строка 56 (`throw` для невозможного диатонического трезвучия) не покрыта тестами, так как недостижима для мажорной гаммы; это единственная непокрытая строка/ветка ядра (остальное покрытие — 99,6% / 99,17%).

## 7. Что не проверено и почему

- `npm run test:e2e` — не проверялось: Playwright и E2E-сценарии относятся к этапу 5, на этапе 1 не требуются воротами.
- Проверка вёрстки на 360×800 и 1280×800, доступность полноценного UI, отсутствие ошибок в консоли браузера и сетевых запросов в реальном браузере — не проверялись, так как полноценного UI на этапе 1 нет (только статичная заглушка); проверка через HTTP smoke выполнена для dev/preview (HTTP 200). Реальная браузерная проверка запланирована на этапы 3–5.
- Android-сборка (Capacitor/APK), PWA/manifest/service worker, метроном и звук — не входят в этап 1, не проверялись.
- Ручной аудит музыкальной теории в UI — UI ещё не реализован; теория проверена автотестами (матрица 12 × 9, эталонные примеры, аккорды, прогрессии, гриф).
- Проверка на реальном устройстве/эмуляторе — не применимо к этапу 1.

## 8. Риски и заметки для следующего этапа

### Публичное API ядра (`src/domain/music/index.ts`)

**Типы:** `Accidental`, `AccidentalPreference`, `Interval`, `Letter`, `PitchClass`, `SpelledNote`; `BuiltScale`, `ModeDegree`, `ModeFromParentMajor`, `ModeId`, `ScaleDefinition`, `ScaleFamily`, `ScaleId`, `ScaleNote`, `ScaleSpellingOption`; `KeySignature`, `KeySignatureType`; `CircleDirection`, `CircleEntry`, `CircleSlot`, `CircleStep`, `KeyInfo`, `KeyRelation`; `Chord`, `ChordQuality`, `DegreeNumber`, `Progression`, `ProgressionDefinition`, `ProgressionId`; `FretPosition`, `Fretboard`, `FretboardString`, `GuitarString`.

**Константы и функции:**
- `notes.ts`: `LETTERS`, `NATURAL_PITCH_CLASS`, `INTERVALS`, `parseNote`, `tryParseNote`, `formatNote`, `notePitchClass`, `notesEqual`, `notesEnharmonic`, `accidentalCount`, `noteFromPitchClass`, `transposeByInterval`, `transposeChromatic`.
- `scales.ts`: `SCALE_IDS`, `MODE_IDS`, `SCALE_DEFINITIONS`, `isModeId`, `getScaleDefinition`, `buildScaleDetails`, `buildScale`, `getScaleSpellingOptions`, `getBestScaleSpellings`, `chooseScaleTonic`, `getScaleForPitchClass`, `getModeFromParentMajor`, `getModeParentMajor`, `getModeAlterations`.
- `keySignature.ts`: `getKeySignature`.
- `circle.ts`: `CIRCLE_SLOTS`, `getCircleIndexForPitchClass`, `getRelativeMinor`, `getRelativeMinorName`, `getCircleEntries`, `getKeyInfo`, `getCircleStep`.
- `chords.ts`: `DIATONIC_ROMAN_NUMERALS`, `getDiatonicChords`, `PROGRESSION_IDS`, `PROGRESSION_DEFINITIONS`, `getProgression`, `getProgressions`.
- `fretboard.ts`: `GUITAR_TUNING`, `MAX_FRET`, `getFretboard`.

### Решения по написанию нот

- `SpelledNote` хранит букву и альтерацию; API допускает двойные знаки (−2…+2) для явных запросов (`buildScale(Gb, 'dorian')`, `buildScale(C#, 'lydian')`), но выбор для 12 высот всегда фильтрует варианты с двойными знаками и минимизирует суммарное число знаков.
- При равенстве числа знаков кандидаты возвращаются в `getScaleSpellingOptions` / `getBestScaleSpellings` / `BuiltScale.alternatives`; по умолчанию `chooseScaleTonic` выбирает диезное написание (`F#`, `C#`, `D#`, `G#`, `A#`), а `preference: 'flat'` — бемольное (`Gb`, `Db`, `Eb`, `Ab`, `Bb`). Равенства в матрице 12 × 9: `C#/Db` Mixolydian, `D#/Eb` Aeolian, `D#/Eb` minorPentatonic, `F#/Gb` Ionian, `F#/Gb` majorPentatonic, `G#/Ab` Dorian, `A#/Bb` Phrygian. Это шире, чем только `F#/Gb`, поэтому UI этапов 3–4 стоит показывать переключатель по `alternatives` там, где их две (как минимум для `F#/Gb` по спецификации).
- Ключевые знаки вычисляются из ионийской гаммы; стандартные ключи от `Cb` (7 бемолей) до `C#` (7 диезов) поддержаны, тональности с двойными знаками (`G# major` и т.п.) отклоняются с ошибкой.
- Шаг по кругу (`getCircleStep`) различает строгий теоретический шаг и отображение в слоте круга: `F#` по часовой стрелке даёт строгий `C#` (7 диезов, `signatureDelta: +1`), но слот круга показывает `Db` (`circleSpelling: 'Db'`, `enharmonicReplacement: true`); `Gb` против часовой — строгий `Cb` (7 бемолей), слот `B` (`enharmonicReplacement: true`); `Gb` по часовой — просто `Db` (−1 бемоль).
- Имена уменьшённых трезвучий в поле `name`: `Bdim`, `E#dim` и т.п.; римская цифра — `vii°`. Этап 3 может отображать `name` или строить своё отображение из `root`/`quality`.
- На грифе ноты вне выбранного звукоряда подписываются с ориентацией на знаки звукоряда (при равенстве — на ключевые знаки родительской мажорной гаммы); октава считается по букве и альтерации, поэтому энгармонические записи вроде `Cb4` и `B#3` корректны.

### Заметки для этапа 2 и далее

- Этап 2 может импортировать формулы через `getScaleDefinition` / `SCALE_DEFINITIONS` и проверять аппликатуры через `buildScaleDetails` и `getModeFromParentMajor` / `getModeParentMajor`; контент пока не создавался.
- Открытый вопрос для оркестратора (не блокер): спецификация упоминает переключатель написания при равенстве для `F#/Gb`; в матрице есть ещё равенства `C#/Db`, `D#/Eb`, `G#/Ab`, `A#/Bb` в отдельных ладах. Ядро уже отдаёт все равноправные варианты в `alternatives`; на этапе 4 нужно решить, показывать ли переключатель для всех равенств или только для `F#/Gb`.
- `docs/PROGRESS.md` на начало работы соответствовал фактическому состоянию репозитория (расхождений не обнаружено).

## 9. Доработка по замечаниям (заполняется при возврате этапа)

- **Дата:** —
- **Замечания оркестратора:** —
- **Что исправлено:** —
- **Проверки после доработки:** —
