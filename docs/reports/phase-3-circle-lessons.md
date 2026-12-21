# Отчёт по этапу 3 — «Оболочка, интерактивный круг и уроки»

- **Дата:** 2026-12-21
- **Статус:** завершён (ожидает проверки оркестратором)
- **Коммит(ы):** `2fcdd9b` — `feat(phase-3): add app shell, interactive circle and lessons` (код, тесты, стили, README); отчёт зафиксирован следующим локальным коммитом `docs(phase-3): add phase 3 report`
- **Команда запуска:** `/phase-3` (`.opencode/commands/phase-3.md`)

## 1. Что сделано

- **P3-01. Оболочка и навигация.** Созданы `src/components/AppShell.tsx`, `src/components/SectionIcon.tsx`, `src/lib/sections.ts` и `src/components/SectionPlaceholder.tsx`. Пять разделов (`circle`, `lessons`, `modes`, `fretboard`, `metronome`) с подписями «Круг», «Как играть», «Лады», «Гриф», «Метроном». На мобильном — фиксированная нижняя навигация, на ширине от 900 px — боковая колонка. Активный раздел отмечается `aria-current="page"` и визуально. Landmarks: один `<header>` (banner) с названием «Круг гитариста», `<nav aria-label="Разделы приложения">`, `<main id="main-content">`. Для «Лады» и «Гриф» — честная заглушка «Раздел в разработке. Он появится на этапе 4» с передачей выбранной тональности; для «Метронома» — заглушка «Раздел в разработке. Он появится на этапе 5»; ложных кнопок в заглушках нет. `AppPlaceholder` этапа 1 удалён как заменённый оболочкой.
- **P3-02. Дизайн-система.** `src/styles.css` переписан на токены тёмной темы с древесно-янтарным акцентом (`--color-bg`, `--color-surface`, `--color-border`, `--color-text`, `--color-accent`, `--color-focus`, `--space-*`, `--radius-*`, `--tap-min: 44px`, `--transition-fast`), системный шрифт, видимый `:focus-visible` (включая SVG-секторы круга), цели нажатия не меньше 44×44 px, поддержка `prefers-reduced-motion`, safe-area insets. Созданы базовые UI-компоненты `src/components/ui/Button.tsx`, `Card.tsx`, `SegmentedControl.tsx`; навигация реализована в `AppShell`.
- **P3-03. Хранилище прогресса.** Создан `src/lib/storage.ts`: версионированный ключ `guitar-circle:progress:v1`, схема `{ version: 1, completedLessonIds: LessonId[] }`, валидация JSON и фильтрация неизвестных/дублирующихся ID в каноническом порядке уроков, безопасное определение `window.localStorage` с проверкой записью, fallback в память при отсутствии/исключении хранилища (включая ошибки `getItem`/`setItem` и заблокированный `localStorage`). API: `createProgressStore(storageOverride?)`, `load()`, `save(state)`, `setLessonCompleted(id, completed)`, константы `PROGRESS_STORAGE_KEY`, `PROGRESS_SCHEMA_VERSION`.
- **P3-04. Экран «Круг».** Созданы `src/features/circle/CircleScreen.tsx` и `CircleDiagram.tsx`. SVG-круг с 12 секторами (внешнее кольцо — мажорные тональности, внутреннее — относительные миноры), клик/тап по сектору, roving tabindex и клавиатура (`ArrowRight`/`ArrowDown`, `ArrowLeft`/`ArrowUp`, `Home`, `End`, `Enter`, `Space`), ARIA-подписи вида «C мажор, относительный минор Am» и `aria-pressed`. Переключатель направления: «По часовой — квинты вверх» / «Против часовой — кварты вверх» (`aria-pressed`); меняет подпись шага и порядок тональностей по кругу. Панель деталей: тоника, ключевые знаки, относительный минор, главные ступени I/IV/V/vi, семь диатонических аккордов, карточка шага по кругу (с корректной формулировкой на энгармонической границе: `F# → C# (7 диезов; на круге — Db, энгармоническая замена)`, `Gb → Db (5 бемолей)`), порядок по кругу, все 4 прогрессии из `PROGRESSION_CATALOG` с аккордами выбранной тональности через `getProgression`, кнопки «Открыть лады» и «Открыть гриф». Для сектора F#/Gb — переключатель написания в панели деталей (по умолчанию F#); панель F# и панель Gb не смешивают написания (`getDiatonicChords`, `getKeyInfo`, `getProgression`, круг и шаг строятся от выбранного `SpelledNote`). Все данные теории берутся из ядра этапа 1, контент прогрессий — из этапа 2.
- **P3-05. Экран «Как играть».** Создан `src/features/lessons/LessonsScreen.tsx`: список 8 уроков в порядке `order` с прогрессом (`<progress>` и «Пройдено N из 8»), экран урока (цель, объяснение, правило, пример на круге, задания), для каждого задания кнопка «Показать ответ» / «Скрыть ответ» с `aria-expanded` и `aria-controls`, независимое раскрытие ответов, кнопка отметки урока «Отметить урок пройденным» / «Урок пройден» (`aria-pressed`), возврат «К списку уроков». В `App.tsx` прогресс загружается из `progressStore` при старте и сохраняется при каждой отметке; восстановление после перемонтирования/перезагрузки проверено тестом.
- **P3-06. Тесты.** Созданы `src/lib/storage.test.ts` (9 тестов), `src/features/circle/CircleScreen.test.tsx` (8 тестов), `src/features/lessons/LessonsScreen.test.tsx` (5 тестов); `src/App.test.tsx` переписан (6 интеграционных тестов оболочки, навигации, заглушек, передачи тоники, сохранения/восстановления прогресса и fallback при заблокированном `localStorage`). Проверена вёрстка в headless Chrome 159.0.8154.110 на 360×800 и 1280×800 (подробности в разделах 3 и 5).
- **P3-07. README и отчёт.** Обновлён `README.md` (стадия, структура, статус этапа 3 «на проверке», ссылка на отчёт); создан этот отчёт. `docs/SPEC.md`, `docs/PLAN.md`, `docs/PROGRESS.md` не изменялись.

## 2. Изменённые и созданные файлы

- `src/App.tsx` — корневое состояние приложения (активный раздел, выбранная тональность, прогресс уроков) и переключение экранов/заглушек.
- `src/App.test.tsx` — интеграционные RTL-тесты оболочки, навигации, заглушек, передачи тоники, прогресса и fallback.
- `src/styles.css` — дизайн-токены, темы, компоненты, адаптивная оболочка, круг, уроки, заглушки, reduced motion.
- `src/components/AppShell.tsx` — оболочка с landmark-элементами и навигацией по 5 разделам.
- `src/components/SectionIcon.tsx` — локальные inline SVG-иконки разделов (без внешних ресурсов).
- `src/components/SectionPlaceholder.tsx` — честные заглушки разделов этапов 4–5.
- `src/components/ui/Button.tsx`, `Card.tsx`, `SegmentedControl.tsx` — базовые компоненты дизайн-системы.
- `src/components/AppPlaceholder.tsx` — удалён (заменён оболочкой этапа 3).
- `src/features/circle/CircleScreen.tsx` — экран «Круг» с деталями, направлением, F#/Gb и переходами.
- `src/features/circle/CircleDiagram.tsx` — интерактивный SVG-круг с клавиатурой и ARIA.
- `src/features/circle/CircleScreen.test.tsx` — тесты выбора сектора, деталей C/G, F#/Gb, границы, направления, клавиатуры, переходов.
- `src/features/lessons/LessonsScreen.tsx` — список уроков, экран урока, задания с ответами, отметка о прохождении.
- `src/features/lessons/LessonsScreen.test.tsx` — тесты списка, структуры урока, показа/скрытия ответов, отметки и восстановления прогресса.
- `src/lib/storage.ts` — версионированное хранилище прогресса с fallback в память.
- `src/lib/storage.test.ts` — тесты сохранения, восстановления, валидации, повреждённых данных, недоступного хранилища и блокированного `localStorage`.
- `src/lib/sections.ts` — метаданные 5 разделов, типы `SectionId`, `PlaceholderSectionId`, этапы заглушек.
- `src/features/.gitkeep`, `src/lib/.gitkeep` — удалены, каталоги наполнены.
- `README.md` — актуализированы стадия, структура и статус этапа 3.
- `docs/reports/phase-3-circle-lessons.md` — этот отчёт.

Файлы `docs/SPEC.md`, `docs/PLAN.md`, `docs/PROGRESS.md` не изменялись (проверено `git diff --name-only -- docs/SPEC.md docs/PLAN.md docs/PROGRESS.md` — пусто). Новых зависимостей нет, `package.json`/`package-lock.json` не менялись.

## 3. Проверки

| Команда | Результат | Код выхода | Примечание |
|---------|-----------|------------|------------|
| `npm run typecheck` | PASS | 0 | `tsc -b`, strict, ошибок нет |
| `npm run lint` | PASS | 0 | `eslint .`, замечаний нет |
| `npm test -- --run` | PASS | 0 | 14 файлов, 527 тестов (было 500; добавлено 27) |
| `npm run test:coverage` | PASS | 0 | all files: statements 99,58% (478/480), branches 99,14% (232/234), functions 100% (136/136), lines 99,57% (465/467); `src/features/circle` и `src/features/lessons` — 100% по всем метрикам; `src/lib` — 98,27 / 96,15 / 100 / 98,24 (не покрыта ветка `typeof window === 'undefined'` в `storage.ts:79`, недостижимая в jsdom); `src/domain/music` — 99,6 / 99,17 / 100 / 99,58; пороги 80/90 пройдены |
| `npm run build` | PASS | 0 | `tsc -b && vite build`: 39 модулей, `dist/index.html` 0,94 kB (gzip 0,58 kB), CSS 13,18 kB (gzip 3,08 kB), JS 264,33 kB (gzip 81,33 kB) |
| Проверка вёрстки в headless Chrome 159.0.8154.110 (CDP, `vite preview` на `127.0.0.1:4173`) | PASS | 0 | 360×800: у всех 5 разделов `documentElement.scrollWidth` = 360 = `innerWidth`, переполнений 0; все HTML-кнопки ≥ 44×44 px, минимальная сторона сектора круга 66 px. 1280×800: `scrollWidth` ≤ `innerWidth` (1265 при 1280 из-за вертикальной полосы прокрутки), переполнений 0; минимальная сторона сектора 86 px. Экран урока с раскрытым ответом на 360×800: `scrollWidth` = 360, переполнений 0. Консольных сообщений и исключений нет; сетевые запросы — только локальные `http://127.0.0.1:4173/` и его `/assets/*`. |
| `npm run test:e2e` | NOT APPLICABLE | — | Playwright и скрипт `test:e2e` относятся к этапу 5; на этапе 3 воротами не требуются |
| Android-сборка | NOT APPLICABLE | — | этап 6 |
| Ручной security/cleanliness-скан (PowerShell `Select-String` по `src`, `docs`, `README.md`, `index.html`, `vite.config.ts`, `package.json`; `git diff` по документам) | PASS | — | `console.log`, `lorem ipsum` — нет; `TODO`/`FIXME` — только в существующем `src/content/content.test.ts` (проверки запретов этапа 2); `any` — только в английском комментарии `src/content/types.ts`; совпадение шаблона секретов — только существующая документация в `docs/reports/phase-1-foundation.md` (ложное срабатывание, не секрет). В новых файлах секретов, `console.log`, `TODO`/`FIXME` нет; `docs/SPEC.md`/`PLAN.md`/`PROGRESS.md` без изменений |

Итоговая сводка верификации (по `verification-loop`):

```text
Build:     PASS
Types:     PASS (0 errors)
Lint:      PASS (0 warnings)
Tests:     PASS (527/527 passed, 99.58% statements / 99.14% branches / 100% functions / 99.57% lines)
Security:  PASS (0 real findings; 1 existing false positive in phase-1 report documentation)
Diff:      21 файл в коммите 2fcdd9b + отчёт; новые зависимости отсутствуют
Overall:   READY для приёмки оркестратором
Target:    NOT APPLICABLE (локальный этап; layout-smoke выполнен в headless Chrome на 360×800 и 1280×800)
```

## 4. Доказательства TDD (RED → GREEN)

Навыки `tdd-workflow` и `verification-loop` загружены и соблюдались; тесты писались до кода соответствующих модулей.

| Блок | RED (до реализации) | GREEN (после реализации) |
|------|---------------------|--------------------------|
| Хранилище прогресса | `npx vitest run src/lib/storage.test.ts` → `Failed to resolve import "./storage" from "src/lib/storage.test.ts"`, 0 тестов, exit 1 | после `src/lib/storage.ts` — 1 файл, 9 тестов пройдено, exit 0 |
| Экран «Круг» | `npx vitest run src/features/circle/CircleScreen.test.tsx` → `Failed to resolve import "./CircleScreen"`, 0 тестов, exit 1 | после `CircleScreen.tsx`/`CircleDiagram.tsx` и UI-компонентов первый прогон: 3 passed, 4 failed — тест находил несколько элементов `Am`/`Em`/`D#m` (в ключевых фактах, ступенях и аккордах) и ожидал иную пунктуацию текста шага; тесты уточнены по области (`dd`/списки/прогрессии) без ослабления проверок, текст шага приведён к читаемому виду `C# (7 диезов; на круге — Db, энгармоническая замена)`; после этого 7 тестов пройдено; позже добавлен тест на повторный клик по активному сектору (8 тестов), exit 0 |
| Экран «Как играть» | `npx vitest run src/features/lessons/LessonsScreen.test.tsx` → `Failed to resolve import "./LessonsScreen"`, 0 тестов, exit 1 | после `src/features/lessons/LessonsScreen.tsx` — 5 тестов пройдено, exit 0 |
| Оболочка, навигация, App | `npx vitest run src/App.test.tsx` → 6 failed: старый `App` показывал заглушку этапа 1, не было ролей `banner`/`navigation` и разделов | после `AppShell.tsx`, `SectionPlaceholder.tsx`, `sections.ts`, нового `App.tsx`: остались 2 замечания — несколько `role="banner"` из-за `<header>` внутри экранов заменены на `<div className="screen-header">`, в тесте поправлено согласование «на этапе 4/5»; после этого 6 тестов пройдено, exit 0 |
| Вёрстка и адаптивность | до исправления CSS в скриншоте 1280×800 значение `Am` в карточке `vi` переносилось на две строки | колонка значения в `.degree-grid` переведена на `minmax(0, 1fr) auto`, значение получило `white-space: nowrap`; повторный прогон в headless Chrome: переполнений нет, скриншот 1280×800 подтверждает корректное отображение |
| Полный набор | — | `npm test -- --run`: 14 файлов, 527 тестов, exit 0; `npm run test:coverage`: пороги пройдены, exit 0; `npm run build`: exit 0 |

## 5. Артефакты

- APK: не применимо для этапа 3.
- Сборка web: `dist/index.html` (0,94 kB), `dist/assets/index-BzIaPKvI.css` (13,18 kB, gzip 3,08 kB), `dist/assets/index-VDKAegPc.js` (264,33 kB, gzip 81,33 kB); `dist/` в git не коммитится.
- Отчёт покрытия: `coverage/` (генерируется `npm run test:coverage`, в git не коммитится).
- Скриншоты layout-проверки (временные, вне репозитория): `C:\Users\Admin\AppData\Local\Temp\opencode\phase3-check\phase3-360x800-circle.png`, `phase3-360x800-lessons.png`, `phase3-1280x800-circle.png`, `phase3-1280x800-lessons.png`, `phase3-360x800-lesson-detail.png`; JSON-отчёт проверки — `report.json` в том же каталоге. Скрипт проверки и браузерный профиль временные, в проект не добавлялись.

## 6. Отклонения от плана и спецификации

- Отклонений по объёму и продуктовым требованиям нет; этап 3 выполнен в границах `docs/PLAN.md` и `docs/SPEC.md`. Экраны «Лады», «Гриф» и «Метроном» не реализовывались — только честные заглушки с этапами 4/5.
- **Принятые трактовки:**
  - «Направление» на круге реализовано как переключатель `aria-pressed`, который меняет подпись шага (доминанта/субдоминанта), порядок тональностей по кругу и пояснение; визуальный порядок секторов остаётся фиксированным (C сверху, далее по часовой стрелке), как в спецификации.
  - В панели деталей для F#/Gb показываются строгие ступени из ядра (`F#`: V = C#, IV = B, vi = D#m; `Gb`: V = Db, IV = Cb, vi = Ebm) — без смешения энгармоник; на энгармонической границе шаг дополнительно поясняется (энгармоническая замена слота круга).
  - Переключатель написания показывается только у сектора F#/Gb (требование FR-1); остальные равноправные пары из ядра относятся к экранам «Лады»/«Гриф» этапа 4 (решение D-08).
  - Заглушки «Лады»/«Гриф» отображают переданную из круга тональность, чтобы передача состояния была наблюдаемой и тестируемой до реализации экранов этапа 4.
  - `src/lib/storage.ts` импортирует `LESSONS` из контента для валидации ID уроков; React в `lib`/`domain`/`content` не импортируется.
- **Правки тестов в ходе TDD:** уточнены области поиска дублирующихся текстов (ключевые факты vs ступени/аккорды), согласование «на этапе 4/5», а `<header>` экранов заменён на `<div>`, чтобы в документе был один landmark `banner`. Проверки не ослаблялись.

## 7. Что не проверено и почему

- `npm run test:e2e` — не проверялось: Playwright и скрипт `test:e2e` по плану появляются на этапе 5; на этапе 3 воротами не требуются.
- Реальный офлайн/PWA, service worker, manifest, установка — не входят в этап 3 (этап 5).
- Android-сборка (Capacitor/APK), реальное устройство/эмулятор — не входят в этап 3 (этап 6).
- Проверка вёрстки выполнена через headless Chrome и CDP-метрики (переполнение, размеры целей, скриншоты), а не через Playwright-сценарии и не на физическом мобильном устройстве; визуально просмотрены скриншоты «Круг», список «Как играть» и экран урока с раскрытым ответом на 360×800 и 1280×800, но не все возможные состояния и прокрутки.
- Доступность проверена через RTL-роли/ARIA/клавиатуру и DOM-метрики; ручная проверка скринридером и автоматический аудит (axe) не выполнялись.
- Настоящий звук/метроном не проверялся — его нет на этом этапе.
- Выделенный сканер секретов (gitleaks/trufflehog) в проекте не настроен; использован локальный поиск по шаблонам с ручной проверкой единственного ложного срабатывания в существующем отчёте этапа 1.

## 8. Риски и заметки для следующего этапа

### API состояния и переходов между разделами

- **`src/App.tsx`** — единственный владелец межраздельного состояния на этапе 3:
  - `activeSection: SectionId` (по умолчанию `'circle'`), переключение через `AppShell` `onNavigate` или `handleOpenSectionWithTonic`.
  - `selectedTonic: SpelledNote` (по умолчанию `parseNote('C')`); обновляется из `CircleScreen` через `onSelectTonic` и при переходе из круга через `handleOpenSectionWithTonic(section, tonic)`, который одновременно выставляет `selectedTonic` и `activeSection` (`'modes' | 'fretboard'`). Выбранное написание сохраняется как `SpelledNote` (включая `F#`/`Gb`), поэтому этап 4 может передавать его сразу в ядро, не теряя энгармонику.
  - `completedLessonIds: readonly LessonId[]` — загружается один раз из `createProgressStore()` через `useMemo` при монтировании `App`; обновляется и сохраняется через `progressStore.setLessonCompleted`.
  - Рендер раздела: `circle` → `<CircleScreen selectedTonic onSelectTonic onOpenSection />`; `lessons` → `<LessonsScreen completedLessonIds onToggleLessonCompleted />`; `metronome` → `<SectionPlaceholder section="metronome" />`; `modes`/`fretboard` → `<SectionPlaceholder section={activeSection} tonic={selectedTonic} />`. На этапе 4 достаточно заменить ветку `modes`/`fretboard` реальными экранами, приняв `selectedTonic` и колбэк `onSelectTonic`/переходы; на этапе 5 — ветку `metronome`.
- **`src/lib/sections.ts`**: `SECTIONS` (id + label), `SectionId`, `PlaceholderSectionId`, `SECTION_TITLES`, `PLACEHOLDER_STAGES` (`modes`/`fretboard` — 4, `metronome` — 5). Навигация и заглушки читают подписи/этапы отсюда.
- **`src/components/AppShell.tsx`**: пропсы `activeSection`, `onNavigate(section)`, `children`; разметка `header.app-header` (единственный banner), `nav.app-nav[aria-label="Разделы приложения"]` с кнопками и inline SVG-иконками, `main#main-content.app-main[tabIndex=-1]`. Стили переключают нижнюю/боковую навигацию по `@media (min-width: 900px)`.
- **`src/features/circle/CircleScreen.tsx`**: пропсы `selectedTonic: SpelledNote`, `onSelectTonic(tonic)`, `onOpenSection('modes' | 'fretboard', tonic)`. Внутреннее состояние — только `direction: 'clockwise' | 'counterclockwise'` (не поднимается в `App`; если на этапе 4/5 понадобится общее направление, это точка расширения). Данные строятся через `getCircleEntries` (flat при `selectedTonic.accidental < 0`, то есть для Gb), `getKeyInfo`, `getDiatonicChords`, `getCircleStep`, `getProgression` из ядра и `PROGRESSION_CATALOG` из контента. При выборе сектора F#/Gb по умолчанию берётся диезное написание из ядра; переключатель F#/Gb вызывает `onSelectTonic(parseNote('F#' | 'Gb'))`.
- **`src/features/lessons/LessonsScreen.tsx`**: пропсы `completedLessonIds: readonly LessonId[]`, `onToggleLessonCompleted(lessonId, completed)`; уроки сортируются по `order`; раскрытые ответы — локальное состояние (сбрасывается при открытии/закрытии урока). Прогресс сохраняется только по урокам; отдельные задания и выбранная тональность не персистятся (спецификацией не требуется).
- **`src/lib/storage.ts`**: `PROGRESS_STORAGE_KEY = 'guitar-circle:progress:v1'`, `PROGRESS_SCHEMA_VERSION = 1`, `createProgressStore(storageOverride?: StorageLike | null)`, `ProgressState`, `ProgressStore`, `StorageLike`. Формат в `localStorage`: `{"version":1,"completedLessonIds":[...]}`; неизвестные ID и дубликаты отбрасываются, порядок — по `LESSONS`. Ошибки чтения/записи и недоступный `localStorage` не бросают исключение: данные остаются в памяти экземпляра store. При добавлении новых сохраняемых данных (например, выбранной тональности) стоит либо расширить схему с повышением версии, либо использовать отдельный версионированный ключ.
- **Стили**: токены и классы в `src/styles.css` (`.app-*`, `.nav-item`, `.card`, `.btn`, `.segmented*`, `.screen*`, `.circle-*`, `.details-panel`, `.lesson-*`, `.exercise-*`, `.placeholder-*`). Для новых экранов этапа 4/5 переиспользовать `Card`, `Button`, `SegmentedControl` и существующие CSS-переменные; помнить про `min-width: 0` у grid/flex-детей, чтобы не ломать 360×800.

### Заметки и ограничения

- В `src/domain/music/chords.ts:56` осталась единственная непокрытая защитная ветка `throw` (недостижима для мажорной гаммы, была и на этапе 1); в `src/lib/storage.ts:79` не покрыта ветка `typeof window === 'undefined'` (SSR-защита, в jsdom не воспроизводится).
- `src/components/AppPlaceholder.tsx` удалён; `README.md` указывает статус этапа 3 «на проверке» — оркестратору нужно обновить `docs/PLAN.md`/`docs/PROGRESS.md` и статус в `README.md` при приёмке.
- Этап 5 (Playwright) должен заменить временную headless-Chrome проверку вёрстки полноценными E2E-сценариями на 360×800 и 1280×800 для всех разделов, включая офлайн и отсутствие внешних запросов.
- `docs/PROGRESS.md` на начало работы соответствовал фактическому состоянию репозитория (расхождений не обнаружено).

## 9. Доработка по замечаниям (заполняется при возврате этапа)

- **Дата:** —
- **Замечания оркестратора:** —
- **Что исправлено:** —
- **Проверки после доработки:** —
