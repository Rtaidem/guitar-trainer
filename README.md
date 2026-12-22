# Круг гитариста

Офлайн-приложение для гитаристов: интерактивный кварто-квинтовый круг, теоретические главы «Как играть», справочник ладов с аппликатурами, интерактивный гриф, метроном и микрофонный тюнер (хроматический, гитара и бас 4/5 струн). Устанавливаемая PWA и Android-приложение (Capacitor) из одной кодовой базы (TypeScript, React, Vite, Capacitor).

## Онлайн-версия (PWA) и APK

- **PWA (открыть на телефоне и установить):** <https://rtaidem.github.io/guitar-trainer/>
- **Репозиторий:** <https://github.com/Rtaidem/guitar-trainer>
- **APK (debug, v0.7.1):** <https://github.com/Rtaidem/guitar-trainer/releases/tag/v0.7.1>
- **APK напрямую (v0.7.1):** <https://github.com/Rtaidem/guitar-trainer/releases/download/v0.7.1/krug-gitarista-0.7.1-debug.apk>
- **Релизы:** <https://github.com/Rtaidem/guitar-trainer/releases>

**PWA на Android:** откройте ссылку в Chrome → меню ⋮ → «Установить приложение» (или кнопка «Установить приложение» в шапке, если браузер предложил установку). После первого открытия приложение работает офлайн. Развёрнутый сайт проверен в Chromium: manifest, service worker, офлайн-перезагрузка и все 6 разделов.

**APK:** скачайте файл на Android-телефон, разрешите установку из неизвестных источников и установите. Это debug-сборка (не из Google Play), версия 0.7.1, SHA-256: `A66A396B1F250CB0B4FAA1CD4065417E890CDE1028C3322CE0B6A12E4311F0F4`.

**Текущая стадия: все этапы 1–7 приняты оркестратором (этапы 1–5 — 2026-12-21, этапы 6–7 — 2026-12-22); MVP готов, выпущены обновления v0.2.0–v0.7.1.** Работают оболочка с пятью разделами (нижняя навигация на мобильном, боковая на десктопе), тёмная и светлая темы с переключателем в шапке и запоминанием выбора, интерактивный круг с деталями тональности, переключателем F#/Gb и списком семи ладов родительской мажорной гаммы, раздел «Как играть» с восемью теоретическими главами-статьями, справочник-тренажёр «Лады» (9 звукорядов, тоника, формула, ноты, два контекста получения, применения, 17 аппликатур: 7 ладов по одной позиции с тоникой на 6-й струне и 2 пентатоники × 5 боксов), интерактивный «Гриф» (96 позиций, подсветка лада, тоника цветом и формой, «ноты/ступени», выбор позиции, клавиатура и тач), метроном на Web Audio API (40–240 BPM, tap tempo, 2/4, 3/4, 4/4, 6/8, акцент, громкость, визуальные доли, lookahead-планировщик), PWA с локальными иконками, precache, офлайн-работой, уведомлением об обновлении и кнопкой установки, а также Android-приложение на Capacitor с собственной иконкой, splash-экраном, тёмной темой без белой вспышки, обработкой кнопки «Назад» и сборкой debug APK. Итоги проверок и артефакты — в разделах о релизах ниже.

## Документы

| Документ | Назначение |
|----------|------------|
| [`docs/SPEC.md`](docs/SPEC.md) | Спецификация продукта: что и зачем строим, требования, критерии приёмки |
| [`docs/PLAN.md`](docs/PLAN.md) | План разработки по этапам, задачи, ворота приёмки, статусы |
| [`docs/PROGRESS.md`](docs/PROGRESS.md) | Журнал разработки: что уже принято, решения, риски |
| [`docs/AGENT_COMMANDS.md`](docs/AGENT_COMMANDS.md) | Команды и промты для запуска этапов в других чатах |
| [`AGENTS.md`](AGENTS.md) | Правила для агентов реализации |
| [`docs/reports/phase-1-foundation.md`](docs/reports/phase-1-foundation.md) | Отчёт по этапу 1 |
| [`docs/reports/phase-2-content.md`](docs/reports/phase-2-content.md) | Отчёт по этапу 2 |
| [`docs/reports/phase-3-circle-lessons.md`](docs/reports/phase-3-circle-lessons.md) | Отчёт по этапу 3 |
| [`docs/reports/phase-4-modes-fretboard.md`](docs/reports/phase-4-modes-fretboard.md) | Отчёт по этапу 4 |
| [`docs/reports/phase-5-metronome-pwa.md`](docs/reports/phase-5-metronome-pwa.md) | Отчёт по этапу 5 |
| [`docs/reports/phase-6-android-apk.md`](docs/reports/phase-6-android-apk.md) | Отчёт по этапу 6 |
| [`docs/reports/phase-7-acceptance.md`](docs/reports/phase-7-acceptance.md) | Отчёт по этапу 7 «Финальная приёмка» |
| [`docs/reports/v0.2.0-circle-minor-degrees.md`](docs/reports/v0.2.0-circle-minor-degrees.md) | Отчёт об обновлении v0.2.0 (круг, параллельный минор, ступени) |
| [`docs/reports/v0.3.0-guide-and-fingerings.md`](docs/reports/v0.3.0-guide-and-fingerings.md) | Отчёт об обновлении v0.3.0 (главы «Как играть» и 24 аппликатуры) |
| [`docs/reports/v0.3.1-fingering-layout.md`](docs/reports/v0.3.1-fingering-layout.md) | Отчёт об обновлении v0.3.1 (аппликатура сразу после выбора звукоряда и тоники) |
| [`docs/reports/v0.3.2-modes-single-fingering.md`](docs/reports/v0.3.2-modes-single-fingering.md) | Отчёт об обновлении v0.3.2 (у ладов снова одна аппликатура, пентатоники с 5 боксами сохранены) |
| [`docs/reports/v0.3.3-scroll-to-top.md`](docs/reports/v0.3.3-scroll-to-top.md) | Отчёт об обновлении v0.3.3 (прокрутка к началу при открытии раздела и главы) |
| [`docs/reports/v0.4.0-themes-circle-modes.md`](docs/reports/v0.4.0-themes-circle-modes.md) | Отчёт об обновлении v0.4.0 (светлая/тёмная тема, b6 в миноре, лады на круге) |
| [`docs/reports/v0.4.1-circle-modes-clarity.md`](docs/reports/v0.4.1-circle-modes-clarity.md) | Отчёт об обновлении v0.4.1 (блок ладов на круге стал понятнее, убран подзаголовок в шапке) |
| [`docs/reports/v0.5.0-tuner.md`](docs/reports/v0.5.0-tuner.md) | Отчёт об обновлении v0.5.0 (тюнер: хроматический, гитара, бас 4/5 струн, A4, звук успеха) |
| [`docs/reports/v0.5.1-tuner-accuracy.md`](docs/reports/v0.5.1-tuner-accuracy.md) | Отчёт об обновлении v0.5.1 (чувствительность, точность и сглаживание тюнера, уровень сигнала) |
| [`docs/reports/v0.5.2-tuner-high-e.md`](docs/reports/v0.5.2-tuner-high-e.md) | Отчёт об обновлении v0.5.2 (высокая струна E4 не путается с A2, стабильный авторежим) |
| [`docs/reports/v0.5.3-tuner-stability.md`](docs/reports/v0.5.3-tuner-stability.md) | Отчёт об обновлении v0.5.3 (стабилизация атаки, октав и автоструны, антиалиасинг) |
| [`docs/reports/v0.6.0-minimal-redesign.md`](docs/reports/v0.6.0-minimal-redesign.md) | Отчёт об обновлении v0.6.0 (минималистичный редизайн, иконная навигация, тюнер первым) |
| [`docs/reports/v0.6.1-apk-signing.md`](docs/reports/v0.6.1-apk-signing.md) | Отчёт об обновлении v0.6.1 (исправлена подпись APK: v1 + v2 + v3) |
| [`docs/reports/v0.6.2-tap-highlight.md`](docs/reports/v0.6.2-tap-highlight.md) | Отчёт об обновлении v0.6.2 (убрана синяя подсветка касания на круге и кнопках) |
| [`docs/reports/v0.7.0-human-redesign.md`](docs/reports/v0.7.0-human-redesign.md) | Отчёт об обновлении v0.7.0 (анти-слоп редизайн по установленным скиллам, «аналоговый прибор») |
| [`docs/reports/v0.7.1-layout.md`](docs/reports/v0.7.1-layout.md) | Отчёт об обновлении v0.7.1 (раздел в верхнем баре, пустое состояние тюнера, чистка дублей заголовков) |
| [`docs/reports/TEMPLATE.md`](docs/reports/TEMPLATE.md) | Шаблон отчёта этапа |

## Стек

- TypeScript 6 (strict), React 19, Vite 8.
- Стили: обычный CSS с системным шрифтом, без внешних шрифтов и CDN.
- PWA: `vite-plugin-pwa` 2.0.0 (режим `generateSW`, Workbox), локальные PNG-иконки, виртуальный модуль `virtual:pwa-register`.
- Тесты: Vitest 5, React Testing Library, jsdom, `@vitest/coverage-v8`.
- E2E: `@playwright/test` 1.66.1 (Chromium), production-preview через `vite preview`.
- Линтер: ESLint 10 (flat config), typescript-eslint, eslint-plugin-react-hooks.
- Версии зависимостей зафиксированы в `package.json` и `package-lock.json`.
- Android: Capacitor 9.2.0 (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`), `@capacitor/app` 9.0.3 (кнопка «Назад»), Android Gradle Plugin 9.4.1 и Gradle 9.8.2 (генерируются Capacitor), Java 21, `minSdk 26`, `compileSdk/targetSdk 37`.

## Запуск и проверки

Требуется Node.js 22+ (проверено на Node 26.12.1 и npm 11.20.0).

```bash
npm install
npm run dev            # dev-сервер Vite (service worker не регистрируется)
npm run build          # tsc -b && vite build (сборка PWA: dist/manifest.webmanifest, dist/sw.js)
npm run preview        # предпросмотр production-сборки
npm run typecheck      # tsc -b (strict, включая e2e и конфиги)
npm run lint           # eslint .
npm test -- --run      # однократный прогон unit/RTL-тестов
npm run test:coverage  # тесты с покрытием v8 и порогами
npm run test:e2e       # build + Playwright на production-preview (127.0.0.1:4173)
```

Для E2E один раз установите браузер: `npx playwright install chromium` (кэш `ms-playwright`). Конфигурация Playwright запускает `vite preview --host 127.0.0.1 --port 4173 --strictPort` и прогоняет сценарии на двух viewport: 360×800 и 1280×800.

### Публикация PWA (GitHub Pages)

Сайт публикуется автоматически workflow [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) при каждом push в `main` (или вручную: Actions → «Deploy PWA to GitHub Pages» → Run workflow). Для подпути `/guitar-trainer/` сборка идёт с `APP_BASE_PATH=/guitar-trainer/`: `basePath.ts` нормализует путь, а Vite и `vite-plugin-pwa` используют его для `base`, `start_url`, `scope` и путей иконок. Без `APP_BASE_PATH` сборка идёт для корня (`/`), как раньше.

Локальная проверка подпути (эмуляция GitHub Pages):

```powershell
$env:APP_BASE_PATH = "/guitar-trainer/"
npm run test:e2e   # 30/30 на 360×800 и 1280×800, включая офлайн
Remove-Item Env:APP_BASE_PATH
```

### Android-сборка (Windows/PowerShell)

Требования: Java 21 (`JAVA_HOME` или `java` в `PATH`), Android SDK с платформами `android-37.0` и `build-tools/37.0.0` (Capacitor 9.2.0 использует `compileSdk 37`; при необходимости установите через `sdkmanager --install "platforms/android-37.0" "build-tools/37.0.0"`). Путь к SDK задаётся в `android/local.properties` (файл в `.gitignore`):

```properties
sdk.dir=C\:\\Users\\<user>\\AppData\\Local\\Android\\Sdk
```

Альтернатива — переменные `ANDROID_HOME`/`ANDROID_SDK_ROOT` на время сборки.

```powershell
npm run build                          # web-бандл в dist/
npx cap sync android                   # копирует dist/ и конфиг в android/
cd android
.\gradlew.bat assembleDebug            # debug APK
# результат: android\app\build\outputs\apk\debug\app-debug.apk
```

Если `JAVA_HOME` не задан, перед Gradle выполните `$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"`. В этом окружении Gradle также скачивает wrapper 9.8.2 и зависимости AGP из сети при первой сборке.

Установка на устройство/эмулятор и запуск:

```powershell
adb devices
adb install -r android\app\build\outputs\apk\debug\app-debug.apk
adb shell am start -n ru.guitarcircle.app/.MainActivity
```

### Release-подпись (выполняется пользователем, ключи не коммитятся)

Debug APK подписывается автоматически отладочным ключом. Для release-сборки создайте собственный upload-keystore вне репозитория или в игнорируемом пути (`*.keystore`, `*.jks` и `keystore.properties` в `.gitignore`):

```powershell
keytool -genkeypair -v -keystore release.keystore -alias guitar-circle `
  -keyalg RSA -keysize 2048 -validity 10000
npm run build
npx cap sync android
npx cap build android --androidreleasetype APK `
  --keystorepath release.keystore --keystorealias guitar-circle `
  --keystorepass "<пароль>" --keystorealiaspass "<пароль>"
```

Для Google Play используйте `--androidreleasetype AAB`. Пароли, `release.keystore`/`.jks`, `keystore.properties` и `android/local.properties` не коммитьте. Публикация в Google Play и release-подпись без ключей пользователя в этап 6 не входят.

## Структура проекта

```text
index.html                    — HTML-оболочка Vite (язык ru, локальные иконки, viewport-fit=cover)
basePath.ts                   — нормализация base path: APP_BASE_PATH=/guitar-trainer/ для GitHub Pages, по умолчанию /
vite.config.ts                — React, VitePWA (manifest, Workbox, precache), base для подпути и Vitest
capacitor.config.ts           — Capacitor: appId ru.guitarcircle.app, appName «Круг гитариста», webDir dist, тёмный фон, SystemBars
playwright.config.ts          — Playwright: проекты 360×800 и 1280×800, preview-сервер (учитывает APP_BASE_PATH)
e2e/                          — E2E: PWA/офлайн, критические сценарии, адаптивность, диагностика сети и консоли; работают и для подпути
.github/workflows/deploy-pages.yml — CI: сборка с APP_BASE_PATH=/guitar-trainer/ и публикация dist/ на GitHub Pages
android/                      — нативная Android-платформа Capacitor (Gradle, MainActivity, иконки, splash, тема)
public/icons/                 — локальные иконки PWA: icon-192.png, icon-512.png, icon-maskable-512.png
src/
  main.tsx                    — точка входа React (StrictMode + createRoot)
  App.tsx                     — корневой компонент: раздел, тоника, звукоряд, тема, синхронизация круга, PWA-уведомления
  styles.css                  — дизайн-система: токены тёмной темы, компоненты, метроном, PWA, адаптивность
  components/
    AppShell.tsx              — оболочка: шапка с кнопкой установки, навигация по 6 разделам, landmark <main>
    SectionIcon.tsx           — локальные SVG-иконки разделов
    PwaInstallButton.tsx      — кнопка установки через beforeinstallprompt (скрыта без события)
    ThemeToggle.tsx           — кнопка переключения светлой/тёмной темы в шапке
    FretboardDiagram.tsx      — общий гриф 6 струн × (0 + 1–15): компактный и интерактивный режимы
    ScalePicker.tsx           — общий переключатель 9 звукорядов
    TonicPicker.tsx           — общий выбор тоники по 12 высотам и переключатель равноправных написаний
    ui/                       — базовые компоненты: Button, Card, SegmentedControl
  content/                    — типизированный контент и аппликатуры (без React)
    types.ts, guide.ts, scales.ts, progressions.ts, fingerings.ts, tunings.ts, index.ts
    guide.ts — 8 глав-статей «Как играть» (блоки: абзац, список, заметка, пример, таблица)
    progressions.ts — каталоги мажорных и минорных прогрессий (MINOR_PROGRESSION_CATALOG)
    tunings.ts — 10 гитарных строёв, 4 строя 4-струнного и 3 строя 5-струнного баса
    content.test.ts, fingerings.test.ts — тесты полноты, точности и аппликатур 12 тоник
  features/
    circle/                   — экран «Круг»: 12 секторов, направление, панель деталей, F#/Gb, клавиатура
    guide/                    — экран «Как играть»: список глав, статья главы, навигация «Предыдущая/Следующая»
    modes/                    — экран «Лады»: 9 звукорядов, тоника, контексты, применения, аппликатуры
    fretboard/                — экран «Гриф»: 96 позиций, выбор позиции, клавиатура и тач
    metronome/                — метроном:
      metronomeLogic.ts       — чистая логика: BPM 40–240, tap tempo, размеры, доли и акценты
      metronomeEngine.ts      — Web Audio API: lookahead-планировщик, осцилляторный клик, очистка
      MetronomeScreen.tsx     — экран метронома: темп, tap tempo, размер, акцент, громкость, доли
      *.test.ts(x)            — модульные и RTL-тесты (включая фейковые AudioContext и таймеры)
    tuner/                    — микрофонный тюнер:
      pitchDetection.ts       — чистый YIN-детектор + спектральная проверка гармоник (25–1500 Гц)
      tunerEngine.ts          — getUserMedia + AudioContext/AnalyserNode, интервал 80 мс, сигнал успеха
      tunerSettings.ts        — A4 и звук успеха в localStorage с fallback
      TunerScreen.tsx         — режимы (хром./гитара/бас 4–5), строи, струны, шкала, калибровка
      *.test.ts(x)            — тесты детектора, движка и RTL-сценарии
  pwa/
    pwaClient.ts              — контроллер регистрации SW: только production, не native; update/dispose
    loadRegister.ts           — загрузка registerSW из virtual:pwa-register
    usePwaUpdates.ts          — React-хук состояния уведомлений об обновлении и офлайне
    PwaNotices.tsx            — баннеры «Доступна новая версия» и «Готово к работе офлайн»
    *.test.ts(x)              — тесты контроллера, хука и баннеров
  lib/
    sections.ts               — описание 6 разделов и тип SectionId
    scaleSelection.ts         — выбор тоники по высотам, равноправные написания, нормализация
    navigationHistory.ts      — история разделов для кнопки «Назад» (возврат к предыдущему разделу/кругу)
    platform.ts               — определение native-режима Capacitor (window.Capacitor/androidBridge)
    scrollToTop.ts            — сброс прокрутки к началу при смене раздела/главы
    theme.ts, useTheme.ts     — тема (dark/light), localStorage с fallback, data-theme и theme-color
  native/
    nativeBridge.ts           — регистрация аппаратной кнопки «Назад» Android через @capacitor/app
    useNativeBackButton.ts    — React-хук для native-кнопки «Назад»
  test/setup.ts               — настройка Vitest + jest-dom + cleanup RTL
  domain/music/               — чистое ядро теории музыки и строёв без React
    notes.ts, scales.ts, keySignature.ts, circle.ts, chords.ts, tunings.ts, fretboard.ts, index.ts, *.test.ts
docs/                         — спецификация, план, журнал, отчёты этапов
```

## Круг: мажор, параллельный минор и ступени (v0.2.0)

- **Терминология:** в русских текстах используется «параллельный минор/мажор» и «параллельные тональности» (вместо «относительный…»); английские имена API `relativeMinor` / `getRelativeMinor` сохранены.
- **Два независимых кольца:** 24 кликабельных ключа — 12 мажорных на внешнем кольце и 12 параллельных натуральных миноров на внутреннем. Клик по `Am` выбирает A minor: в центре круга показываются `Am` и «минор», в панели — натуральный минор.
- **Ступени на круге:** при выбранной тональности на кольцах появляются бейджи ступеней шести диатонических аккордов, которые есть на круге как тональности (мажорные — на внешнем кольце, минорные — на внутреннем):
  - `C major`: C — **I**, Am — **vi**, F — **IV**, Dm — **ii**, G — **V**, Em — **iii**;
  - `A minor`: Am — **i**, C — **III**, Dm — **iv**, F — **VI**, Em — **v**, G — **VII**.
  - Уменьшённый аккорд (`vii°` в мажоре, `ii°` в миноре) не является ключом на круге и показывается только в панели «Диатонические аккорды».
- **Энгармонические случаи:** бейдж относится к аккорду в правильном написании выбранной тональности (для `F# major`: **V · C#** на слоте `Db`, **iii · A#m** на слоте `Bbm`; для `Gb major`: **IV · Cb**, **ii · Abm**); доступное имя кнопки и панель деталей содержат точные названия аккордов.
- **Панель деталей:** для мажора — параллельный минор, главные ступени I/IV/V/vi, семь ладов родительской мажорной гаммы, аккорды I–vii° и мажорные прогрессии; для минора — параллельный мажор, главные ступени i/iv/v/VI (пониженная шестая b6 — характерная ступень натурального минора) с пояснением про минорную доминанту v и мажорную V гармонического минора, семь ладов родительской мажорной гаммы, аккорды i–VII и минорные прогрессии. Шаг по кругу и порядок тональностей считаются для выбранного качества: `Am` по часовой → `Em` (1 диез), против часовой → `Dm` (1 бемоль). Кнопки «Открыть лады» / «Открыть гриф» ведут в `ionian` для мажора и `aeolian` для минора.
- **Переключатель F# ↔ Gb** сохраняет качество: `F# major ↔ Gb major`, `D#m ↔ Ebm`; `Ebm` по часовой → `Bbm` (5 бемолей), `D#m` по часовой → `A#m` (7 диезов; на круге — `Bbm`, энгармоническая замена).
- **Клавиатура:** стрелки влево/вправо — по кольцу, вверх/вниз — между мажором и параллельным минором одного сектора, Home/End — к краям кольца, Enter/Space — выбор. На 360×800 все 24 области нажатия не меньше 44×44 px, переполнения нет; проверено Playwright.

## Ядро теории музыки (кратко)

Ядро — чистые типизированные функции без импортов React. Ноты не хранятся списками по тональностям: они вычисляются из формул ступеней и полутонов, а написание (буква + альтерация) сохраняется энгармонически строго (`F#` ≠ `Gb`, `C#` ≠ `Db`).

- `SpelledNote` = буква + альтерация от −2 до +2; парсинг/форматирование, pitch class, интервалы, транспозиция, энгармоническое сравнение.
- 9 звукорядов строго по `docs/SPEC.md`: 7 ладов и 2 пентатоники; формулы ступеней и полутонов, построение от любой тоники, выбор общеупотребительного написания без двойных знаков для всех 12 высот, переключатель написания при равноправных вариантах (`alternatives.length > 1`, включая `F# ↔ Gb`), два способа получения лада (от той же тоники и от родительской мажорной гаммы).
- Круг: 12 мажорных тональностей в порядке квинт, 12 параллельных миноров во внутреннем кольце, ключевые знаки, соседи (V по часовой, IV против часовой, vi внутри), шаг по кругу для мажора и минора с корректной обработкой энгармонических границ `F# → C#/Db` и `Gb → Cb/B`, бейджи диатонических ступеней `getCircleChordBadges`.
- Аккорды: диатонические трезвучия I–ii–iii–IV–V–vi–vii° для всех мажорных тональностей и i–ii°–III–iv–v–VI–VII для натурального минора; мажорные прогрессии I–V–vi–IV, I–IV–V, ii–V–I, I–vi–ii–V и минорные i–VI–III–VII, i–iv–v, i–VII–VI, i–VI–VII с транспозицией.
- Гриф: строй E2 A2 D3 G3 B3 E4, открытые струны и лады 1–15 (96 позиций), нота и ступень для выбранных тоники и звукоряда, тоника отмечена отдельно.

## Учебный контент (кратко)

Контент лежит в `src/content/` отдельно от компонентов и не импортирует React. Формулы звукорядов не дублируются: карточка ссылается на `ScaleId`, а ступени и полутоны берутся из `SCALE_DEFINITIONS` ядра.

- **Главы «Как играть» (FR-2):** 8 глав-статей с ID `circle-intro`, `circle-order`, `circle-degrees`, `circle-progressions`, `modes-intro`, `modes-two-ways`, `modes-application`, `circle-practice-roadmap`. Каждая глава — типизированный набор блоков (`paragraph`, `list`, `callout`, `example`, `table`); таблица 9 звукорядов строится из `SCALE_DEFINITIONS` ядра и карточек, а не дублирует формулы. В разделе нет заданий, ответов, отметок о прохождении и прогресса уроков; `storage.ts` и сохранение прогресса удалены.
- **Карточки звукорядов (FR-3):** 9 карточек (7 ладов + мажорная и минорная пентатоника): русское и английское названия, характерная ступень, описание звучания, 2–3 применения с римскими цифрами и аккордами в C. Название лада — «миксолидийский».
- **Прогрессии:** `PROGRESSION_CATALOG` — I–V–vi–IV (C–G–Am–F), I–IV–V (C–F–G), ii–V–I (Dm–G–C), I–vi–ii–V (C–Am–Dm–G); `MINOR_PROGRESSION_CATALOG` — i–VI–III–VII (Am–F–C–G), i–iv–v (Am–Dm–Em), i–VII–VI (Am–G–F), i–VI–VII (Am–F–G); римские цифры и аккорды сверяются с ядром.
- **Аппликатуры (FR-3/FR-4):** `FINGERING_PATTERNS` — 17 паттернов: у каждого из 7 ладов одна позиция с тоникой на 6-й струне (исходные паттерны) + у мажорной и минорной пентатоники по 5 боксов (тоника на 6-й, 5-й, 4-й, 3-й и 2-й струне; генерируются из формул звукорядов и стандартного строя). Паттерн задаётся якорем и смещениями ладов относительно базового лада; `resolveFingering(pattern, tonic)` и `resolveFingeringsForScale(tonic, scaleId)` выбирают базовый лад так, чтобы все позиции попадали в 0–15 для любой из 12 тоник, и возвращают ноты и ступени, согласованные с ядром.

## Разделы «Лады» и «Гриф» (этап 4)

- **«Лады»:** список 9 звукорядов, тоника по 12 высотам, переключатель написания для всех равноправных вариантов (`alternatives.length > 1`, включая F#/Gb; по умолчанию диезное написание из ядра), формула ступеней и полутонов, ноты для выбранной тоники, характерная ступень, звучание, применения, два контекста получения лада без смешения («от той же тоники» и «от родительской мажорной гаммы»), аппликатура сразу после выбора звукоряда и тоники (у 7 ладов — одна позиция с тоникой на 6-й струне без переключателя; у пентатоник — «Бокс аппликатуры»: 5 боксов) и кнопка «Открыть на грифе» с передачей тоники и звукоряда.
- **«Гриф»:** 6 струн × (открытые + лады 1–15) = 96 позиций из ядра `getFretboard`, выбор тоники и звукоряда, переключатель «Ноты / Ступени», выбор позиции нажатием или с клавиатуры (roving tabindex, стрелки, Home/End, Enter/Space) с показом ноты и ступени, сброс подсветки выбранной позиции, внутренний горизонтальный скролл на мобильном. Тоника отмечается цветом **и** формой (квадратная ячейка с ромбом против кружков остальных ступеней). Звук на грифе не воспроизводится.
- Общий `FretboardDiagram` используется и в компактных карточках ладов, и в полноэкранном тренажёре; ступени и написание нот берутся из ядра и разрешённых аппликатур, логика грифа не дублируется. Переходы «Круг → Лады/Гриф» и «Лады → Гриф» передают выбранную тонику и звукоряд; на круге служебные написания вроде A# нормализуются к ключу круга (Bb) без смешения энгармоник.

## Метроном (этап 5)

- Диапазон 40–240 BPM, слайдер и шаг ±1 BPM, tap tempo (усреднение последних нажатий, сброс после паузы > 2 с), размеры 2/4, 3/4, 4/4, 6/8, переключатель акцента на первую долю, громкость 0–100%, визуальные доли и статус.
- Для 6/8 звучат шесть кликов восьмыми, акцент — на первую долю; BPM задаёт частоту восьмой (решение D-03).
- Звук метронома — осциллятор Web Audio API (синус 1000 Гц для долей и 1600 Гц для акцента с короткой огибающей), без сэмплов. Другой звук в приложении — только короткий сигнал «успеха» тюнера (Web Audio API); эталонных тонов и записи звука нет.
- Планировщик с опережением: `setInterval` каждые 25 мс планирует клики на 100 мс вперёд по часам `AudioContext`, визуальные доли срабатывают по времени аудио-часа; интервалы считаются от `nextNoteTime += 60 / bpm`, поэтому таймер не накапливает дрейф. `AudioContext.resume()` вызывается из жеста пользователя, повторный старт защищён от дублирования таймеров, при остановке и размонтировании таймеры, запланированные узлы и контекст освобождаются.
- Если Web Audio API недоступен или запуск отклонён, показывается понятное сообщение, а приложение не падает.

## PWA и офлайн (этап 5)

- **Manifest** (`dist/manifest.webmanifest`, генерируется `vite-plugin-pwa`): `name` — «Круг гитариста», `short_name` — «Круг», описание, `start_url` и `scope` равны base (`/` по умолчанию; `/guitar-trainer/` при сборке для GitHub Pages), `display: standalone`, `theme_color: #1a1410`, `background_color: #12100e`, `lang: ru`, иконки 192×192 и 512×512 (`purpose: any`) и maskable 512×512 (`purpose: maskable`).
- **Иконки** — локальные PNG в `public/icons/` в стиле круга с древесно-янтарным акцентом; внешних изображений и шрифтов нет. Maskable-иконка держит рисунок в безопасной зоне.
- **Service worker** (`dist/sw.js`, Workbox `generateSW`) кэширует оболочку, JS/CSS-ассеты, manifest и все три иконки (precache 10 записей), использует `NavigationRoute` на `index.html` и `cleanupOutdatedCaches`. Регистрация выполняется только в production (`import.meta.env.PROD`), не в native-режиме Capacitor (`Capacitor.isNativePlatform()`/`window.androidBridge`) и только при поддержке `serviceWorker`; в `npm run dev` service worker не регистрируется и dev-сервер работает без него.
- **Обновление:** `registerType: 'prompt'` — новый service worker не активируется сам и не сбрасывает состояние сессии; при ожидании новой версии показывается баннер «Доступна новая версия приложения» с кнопками «Обновить сейчас» (только по явному действию пользователя перезагружает страницу) и «Позже». После первой установки показывается уведомление «Приложение готово к работе офлайн».
- **Установка:** кнопка «Установить приложение» появляется только после события `beforeinstallprompt` и использует `prompt()`/`userChoice`; без события кнопка не отображается. После `appinstalled` или выбора пользователя кнопка скрывается.
- **Офлайн:** после первой загрузки приложение полностью работает без сети, включая перезагрузку страницы и навигацию по всем шести разделам (включая тюнер); проверяется Playwright-сценарием с `context.setOffline(true)`.

## Android-приложение и APK (этап 6)

- **Конфигурация:** `capacitor.config.ts` — `appId: ru.guitarcircle.app`, `appName: «Круг гитариста»`, `webDir: dist`, `backgroundColor: #12100e`, встроенный плагин `SystemBars` (`insetsHandling: native`, `initialViewportFitValueHint: cover`, `style: DARK`) для светло-текстовых системных иконок на тёмном фоне и корректных safe-area отступов; `index.html` использует `viewport-fit=cover`, а CSS уже учитывает `env(safe-area-inset-top/bottom)`.
- **Native-режим:** `src/lib/platform.ts` определяет Capacitor native по `window.Capacitor.isNativePlatform()` или `window.androidBridge` (Capacitor 9). В native-режиме `PwaInstallButton` не подписывается на `beforeinstallprompt` и не показывается, а `pwaClient` пропускает регистрацию service worker; web-сборка при этом сохраняет PWA и офлайн. Проверено unit/RTL-тестами и Playwright-сценарием с `window.androidBridge = {}`.
- **Кнопка «Назад»:** `@capacitor/app` слушает `backButton` в native-режиме; `navigationHistory` возвращает к предыдущему разделу (или к «Кругу»), а на «Круге» без истории приложение закрывается через `App.exitApp()`. В web-режиме слушатель не регистрируется.
- **Иконки и splash:** адаптивная иконка `android/app/src/main/res/drawable/ic_launcher_foreground.xml` (янтарное кольцо с точкой на тёмном фоне `#12100e`, в безопасной зоне адаптивной иконки), legacy-иконки `mipmap-*/ic_launcher(.round).png` в стиле PWA-иконки (48–192 px), splash `res/drawable/splash.xml` и тема `AppTheme.NoActionBarLaunch` с тёмным фоном и логотипом; тема `AppTheme` задаёт тёмные `windowBackground`, статус-бар и навигационную панель без белой вспышки.
- **Разрешения (актуально для v0.5.0):** в `AndroidManifest.xml` — `INTERNET` (нужно Capacitor WebView для локального origin; сетевых запросов приложение не делает), `RECORD_AUDIO` и `MODIFY_AUDIO_SETTINGS` (только для микрофонного тюнера), `<uses-feature android:name="android.hardware.microphone" android:required="false" />`; Capacitor `BridgeWebChromeClient` сам запрашивает runtime-разрешение при первом включении микрофона. Камера, геолокация, хранилище и другие опасные разрешения не запрашиваются. Исторические сборки v0.1.0–v0.4.1 содержали только `INTERNET`.
- **Сборка:** `npm run build` → `npx cap sync android` → `android\gradlew.bat assembleDebug`; артефакт — `android/app/build/outputs/apk/debug/app-debug.apk` (путь, размер и SHA-256 текущей сборки — в разделе «Финальная приёмка (этап 7)» ниже и в отчёте этапа 7). `android/local.properties` не коммитится.
- **Smoke-тест на устройстве/эмуляторе:** в окружении сборки нет подключённых устройств (`adb devices` пуст), AVD и пакета эмулятора нет, поэтому установка и запуск APK на Android не проверялись; команды установки приведены выше и в отчёте этапа 6.

## Финальная приёмка (этап 7, v0.1.0)

> Исторический срез на 2026-12-22: все AC-1…AC-12 подтверждены для версии 0.1.0. Актуальные ссылки, APK и изменения v0.2.0 — в шапке README и разделе «Обновление v0.2.0» ниже.

- **Итог:** все критерии AC-1…AC-12 из `docs/SPEC.md` подтверждены; таблица статусов с доказательствами, известные ограничения и остаточные риски — в [`docs/reports/phase-7-acceptance.md`](docs/reports/phase-7-acceptance.md).
- **Проверки:** `npm install` — зависимости актуальны; `npm run dev` и `npm run preview` — HTTP 200; `npm run typecheck` — 0 ошибок; `npm run lint` — 0 замечаний; `npm run test:coverage` — 31 файл, 652 теста, покрытие 98,47% statements / 95,71% branches / 99,65% functions / 98,43% lines (ядро `src/domain/music` — 99,6 / 99,17 / 100 / 99,58); `npm run build` — успешно (precache 10 записей); `npm run test:e2e` — 24/24 (12 сценариев × 360×800 и 1280×800, включая офлайн-перезагрузку и навигацию по всем разделам, manifest/иконки, native-режим, отсутствие внешних запросов и ошибок консоли).
- **Debug APK (пересобран из чистого состояния):** `android/app/build/outputs/apk/debug/app-debug.apk`, размер **4 808 470 байт** (≈ 4,59 MiB), SHA-256 **`D406F99F0D6957C1BCAF5C9A36F30D97804A7F1DFD320221149B2F96725C8CC8`**; подпись debug (APK Signature Scheme v2, `CN=Android Debug`), пакет `ru.guitarcircle.app`, label «Круг гитариста», `minSdk 26`, `targetSdk 37`, разрешения только `android.permission.INTERNET` и сигнатурное `ru.guitarcircle.app.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`. Web-ассеты в APK совпадают по SHA-256 с `dist/`.
- **Исправлено на этапе 7:** прогрессии на круге строятся от нормализованного написания тональности (при переходе из ладов с A#/D#/G#/C# панель круга и прогрессии остаются в одной энгармонике); контекст «От той же тоники» в карточке лада при необходимости показывает энгармонически эквивалентную ионийскую гамму без двойных диезов/бемолей; применения в карточке лада явно помечены как пример для тоники C.
- **Ограничения и что не проверено вручную:** smoke-тест APK на реальном Android-устройстве/эмуляторе не выполнен (в окружении нет устройств, AVD и эмулятора; команды установки — выше); реальный звук метронома на акустике, системный диалог установки PWA, полный цикл обновления service worker двумя сборками, ручной аудит скринридером и автоматический axe не выполнялись; `npm audit` показывает 9 предупреждений в dev-инструментарии (4 moderate + 5 high; не рантайм APK/PWA, `npm audit --omit=dev` — 0), исправление требует несовместимого понижения мажорных версий и не выполнялось.
- **Команда запуска:** `npm install && npm run dev` (production-предпросмотр: `npm run build && npm run preview`; E2E: `npm run test:e2e`; APK: `npm run build && npx cap sync android && cd android && .\gradlew.bat assembleDebug`).

## Обновление v0.2.0 (пост-релизное)

- **Что изменилось:** русская терминология «параллельный минор/мажор» вместо «относительный…» в UI, контенте, тестах и актуальных документах; на круге выбираются отдельно мажор и параллельный натуральный минор (24 ключа); на кольцах отображаются ступени диатонических аккордов выбранной тональности; панель деталей, прогрессии, шаг и порядок работают для минора; `Am` корректно показывает `i, III, iv, v, VI, VII`, а `Открыть лады/гриф` ведёт в `A Aeolian`.
- **Проверки:** `npm run typecheck` и `npm run lint` — без ошибок; `npm test -- --run` — 32 файла, 681 тест; покрытие 98,37% statements / 95,77% branches / 99,68% functions / 98,33% lines; `npm run test:e2e` — 28/28 для корня и 28/28 для `APP_BASE_PATH=/guitar-trainer/` (включая регрессионный тест центрирования на 900, 1440 и 1920 px). Подробности и TDD-доказательства — в [`docs/reports/v0.2.0-circle-minor-degrees.md`](docs/reports/v0.2.0-circle-minor-degrees.md).
- **Десктопная раскладка (дополнение после релиза):** при ширине от 900 px основной контент центрируется в колонке справа от бокового меню (`margin-inline: auto`, `max-width: 78rem`), а блок названия в шапке выровнен по левому краю контента и центрирован вместе с ним (`.app-header` с левым отступом под меню, `.app-header .app-header__inner` шириной 74rem). Боковое меню остаётся слева; мобильная вёрстка не менялась. Проверено на 900, 1440 и 1920 px; горизонтального переполнения нет. Это изменение только для PWA/десктопа — APK v0.2.0 не пересобирался (на телефоне раскладка не изменилась).
- **APK v0.2.0:** `android/app/build/outputs/apk/debug/app-debug.apk`, `versionCode 2`, `versionName 0.2.0`, размер **4 810 770 байт**, SHA-256 **`B55348D030DF192A5519961A0A728D1BDF6A6A9092F3209F54E0CAEDD7C7EBB2`**, debug-подпись v2, пакет `ru.guitarcircle.app`, разрешения только `INTERNET` и сигнатурное `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`. Релиз: <https://github.com/Rtaidem/guitar-trainer/releases/tag/v0.2.0>. Smoke-тест на Android-устройстве/эмуляторе по-прежнему не выполнялся (в окружении нет устройства и эмулятора).

## Обновление v0.3.0 (2026-12-22)

- **«Как играть» — главы-статьи вместо тренажёра:** вкладка сохранила название «Как играть», подзаголовок — «Теория и применение». Вместо уроков с заданиями, «Показать ответ», отметок «Урок пройден» и прогресс-бара — список из 8 глав и отдельные страницы-статьи с абзацами, списками, заметками, примерами и таблицами; внизу каждой главы — «Предыдущая глава» / «Следующая глава», наверху — «К списку глав». Темы: что такое круг; почему порядок именно такой; чтение ступеней и аккордов; аккорды, прогрессии и переходы; что такое лады; два способа получить лад (C Dorian ≠ D Dorian); применение ладов; пошаговый маршрут занятий. Таблица 9 звукорядов строится из ядра. Прогресс уроков и `src/lib/storage.ts` удалены; старый ключ `localStorage` больше не используется.
- **«Лады» — 24 аппликатуры:** 7 ладов × 2 позиции (тоника на 6-й струне и новая позиция с тоникой на 5-й струне) + 2 пентатоники × 5 боксов (тоника на 6-й, 5-й, 4-й, 3-й, 2-й струне). Новые паттерны генерируются из формул звукорядов и стандартного строя; для C Ionian позиция 2 стартует от C на 3-м ладу 5-й струны и занимает лады 3–7, для всех 12 тоник все 24 паттерна помещаются в 0–15.
- **Проверки:** `npm run typecheck` — exit 0; `npm run lint` — exit 0; `npm test -- --run` — 31 файл, 673 теста, exit 0; `npm run test:coverage` — 98,16% statements / 95,31% branches / 99,67% functions / 98,11% lines; `npm run test:e2e` — 30/30 для корня и 30/30 для `APP_BASE_PATH=/guitar-trainer/` (360×800 и 1280×800, включая офлайн). Визуально по скриншотам проверены 360×800 и 1280×800 (таблицы прокручиваются внутри блока, страница без горизонтального переполнения); E2E дополнительно проверяет центрирование на 900, 1440 и 1920 px.
- **APK v0.3.0:** `android/app/build/outputs/apk/debug/app-debug.apk`, `versionCode 3`, `versionName 0.3.0`, размер **4 815 194 байта**, SHA-256 **`356BA2DF2D9FED598DA107013D9DABE2D268AD92BDD3AFFB46B65E82D0AC1F82`**, debug-подпись v2, пакет `ru.guitarcircle.app`, label «Круг гитариста». Релиз: <https://github.com/Rtaidem/guitar-trainer/releases/tag/v0.3.0>. Smoke-тест на Android-устройстве/эмуляторе по-прежнему не выполнялся (в окружении нет устройства и эмулятора). Подробности — в [`docs/reports/v0.3.0-guide-and-fingerings.md`](docs/reports/v0.3.0-guide-and-fingerings.md).

## Обновление v0.3.1 (2026-12-22)

- **«Лады» — аппликатура наверху:** блок «Аппликатура» с переключателем позиции/бокса, подписью и грифом перенесён из низа карточки «Выбранный звукоряд» в отдельную карточку сразу после выбора «Звукоряд» и «Тоника». Кнопка «Открыть на грифе» находится рядом с аппликатурой. Ниже осталась карточка «Выбранный звукоряд» с формулой, нотами, описанием звучания, двумя контекстами получения лада и применениями. Теперь при смене звукоряда или тоники гриф виден без прокрутки через всю теорию.
- **Проверки:** `npm run typecheck` — exit 0; `npm run lint` — exit 0; `npm test -- --run` — 31 файл, 674 теста, exit 0; `npm run test:coverage` — 98,16% statements / 95,31% branches / 99,67% functions / 98,11% lines; `npm run test:e2e` — 30/30 для корня и 30/30 для `APP_BASE_PATH=/guitar-trainer/`. Визуально проверены 360×800 и 1280×800.
- **APK v0.3.1:** `android/app/build/outputs/apk/debug/app-debug.apk`, `versionCode 4`, `versionName 0.3.1`, размер **4 815 206 байт**, SHA-256 **`706BADFA83F5E148959428130FDF19E9A4B77DA31D893258A2B3EC3EE90D2BDE`**, debug-подпись v2, пакет `ru.guitarcircle.app`. Релиз: <https://github.com/Rtaidem/guitar-trainer/releases/tag/v0.3.1>. Подробности — в [`docs/reports/v0.3.1-fingering-layout.md`](docs/reports/v0.3.1-fingering-layout.md).

## Обновление v0.3.2 (2026-12-22)

- **«Лады» — снова одна аппликатура на лад:** у каждого из 7 ладов осталась исходная позиция с тоникой на 6-й струне; вторая позиция с тоникой на 5-й струне и переключатель «Позиция аппликатуры» удалены. У пентатоник ничего не изменилось: мажорная и минорная пентатоники по-прежнему имеют 5 боксов с переключателем «Бокс аппликатуры». Итого 17 паттернов: 7 + 2 × 5.
- **Проверки:** `npm run typecheck` — exit 0; `npm run lint` — exit 0; `npm test -- --run` — 31 файл, 673 теста, exit 0; `npm run test:coverage` — 98,23% statements / 95,55% branches / 99,67% functions / 98,19% lines; `npm run test:e2e` — 30/30 для корня и 30/30 для `APP_BASE_PATH=/guitar-trainer/`.
- **APK v0.3.2:** `android/app/build/outputs/apk/debug/app-debug.apk`, `versionCode 5`, `versionName 0.3.2`, размер **4 814 886 байт**, SHA-256 **`5A0AF1105B9837BCFA817499283CCADA35AFFEAA249D05AE71AB1807CA83D3DA`**, debug-подпись v2, пакет `ru.guitarcircle.app`. Релиз: <https://github.com/Rtaidem/guitar-trainer/releases/tag/v0.3.2>. Подробности — в [`docs/reports/v0.3.2-modes-single-fingering.md`](docs/reports/v0.3.2-modes-single-fingering.md).

## Обновление v0.3.3 (2026-12-22)

- **Исправлен баг с прокруткой:** при переключении разделов («Круг», «Как играть», «Лады», «Гриф», «Метроном»), возврате кнопкой «Назад» на Android, открытии главы «Как играть», переходе «Предыдущая/Следующая глава» и возврате «К списку глав» страница теперь открывается с самого верха. Раньше сохранялась прокрутка предыдущей страницы, и новая открывалась «снизу».
- **Реализация:** helper `src/lib/scrollToTop.ts` (`window.scrollTo(0, 0)`) вызывается в `useLayoutEffect` в `App.tsx` при смене активного раздела и в `GuideScreen.tsx` при смене активной главы — сброс происходит до отрисовки, без визуального скачка. В тестовой настройке jsdom `window.scrollTo` заменён безопасной заглушкой.
- **Проверки:** `npm run typecheck` — exit 0; `npm run lint` — exit 0; `npm test -- --run` — 31 файл, 675 тестов, exit 0; `npm run test:coverage` — 98,24% statements / 95,55% branches / 99,67% functions / 98,2% lines; `npm run test:e2e` — 32/32 для корня и 32/32 для `APP_BASE_PATH=/guitar-trainer/` (добавлен сценарий прокрутки на реальных страницах).
- **APK v0.3.3:** `android/app/build/outputs/apk/debug/app-debug.apk`, `versionCode 6`, `versionName 0.3.3`, размер **4 815 006 байт**, SHA-256 **`D71950E51DE2FD7CA29C39A392E7214434BF929BD1208DD2519DC1FD794AD7F3`**, debug-подпись v2, пакет `ru.guitarcircle.app`. Релиз: <https://github.com/Rtaidem/guitar-trainer/releases/tag/v0.3.3>. Подробности — в [`docs/reports/v0.3.3-scroll-to-top.md`](docs/reports/v0.3.3-scroll-to-top.md).

## Обновление v0.4.0 (2026-12-22)

- **Светлая и тёмная темы:** в шапке добавлена кнопка переключения темы (солнце/луна + подпись на широком экране, компактная иконка на мобильном). По умолчанию остаётся прежняя тёмная тема; светлая — тёплая «пергаментная» с теми же древесно-янтарными акцентами. Выбор сохраняется в `localStorage` (`guitar-circle:theme:v1`) с безопасным fallback в память; `data-theme` на `<html>`, `color-scheme` и `meta[name="theme-color"]` обновляются синхронно. Все переменные оформления вынесены в токены, светлая тема проверена на контраст WCAG AA и отсутствие переполнения на 360×800 и 1280×800.
- **Минор на круге — по отзыву:** в блоке «Главные ступени» для минора теперь показываются `i` (тоника), `iv` (субдоминанта), `v` (доминанта натурального минора) и `VI` — пониженная шестая `b6` (характерная ступень; для Am это F). `III` убран из «Главных ступеней» (параллельный мажор остаётся в фактах тональности). Добавлено пояснение: доминанта натурального минора минорная (`Em`), а в гармоническом миноре становится мажорной (`E`, V) за счёт повышенной VII ступени. В ядро добавлена `getMinorKeyCharacteristics` (проверена для всех 12 минорных тоник, без двойных знаков), синхронно обновлены главы «Как играть».
- **Лады в круге (вариант 1):** в панели выбранной тональности появился список из 7 ладов родительской мажорной гаммы (для C: C Ионийский, D Дорийский, E Фригийский, F Лидийский, G Миксолидийский, A Эолийский, B Локрийский) с римской ступенью, английским названием и характерной ступенью. Лад выбранной тональности подсвечен (`C major` → C Ionian, `Am` → A Aeolian); нажатие на лад открывает его в разделе «Лады» с нужной тоникой (например, D Dorian). Для F#/Gb список использует корректные энгармонические написания.
- **Проверки:** `npm run typecheck` — exit 0; `npm run lint` — exit 0; `npm test -- --run` — 33 файла, 701 тест, exit 0; `npm run test:coverage` — 98,14% statements / 95,36% branches / 99,69% functions / 98,09% lines; `npm run test:e2e` — 36/36 для корня и 36/36 для `APP_BASE_PATH=/guitar-trainer/`. Визуально проверены светлая и тёмная темы, круг с минорным блоком и списком ладов на 360×800 и 1280×800.
- **APK v0.4.0:** `android/app/build/outputs/apk/debug/app-debug.apk`, `versionCode 7`, `versionName 0.4.0`, размер **4 817 514 байт**, SHA-256 **`097F370B8E2800705BBA1A058394F21248FE5BF012B6F0CB1995F6D3A9809E11`**, debug-подпись v2, пакет `ru.guitarcircle.app`. Релиз: <https://github.com/Rtaidem/guitar-trainer/releases/tag/v0.4.0>. Подробности — в [`docs/reports/v0.4.0-themes-circle-modes.md`](docs/reports/v0.4.0-themes-circle-modes.md).

## Обновление v0.4.1 (2026-12-22)

- **Блок «Лады» на круге стал понятнее:** заголовок теперь конкретный — «Лады гаммы Eb major» (для выбранной тоники), а под ним пояснение: «Выбранная тональность Eb — это Eb Ионийский (Ionian), ступень 1. Остальные лады начинаются с других ступеней этой же гаммы. Нажмите на лад, чтобы открыть его в разделе „Лады“». Для `Am` подсказка показывает «Выбранная тональность Am — это A Эолийский (Aeolian), ступень 6».
- **Компактные строки вместо плиток:** каждая строка — `[ступень] ТОНИКА · Название (English) →`; убрана мелкая «характерная ступень» (она осталась в разделе «Лады» и в «Как играть»). Активный лад выделен спокойной рамкой, полосой слева и бейджем **«ваша тональность»** (без заливки-«таба»); стрелка `→` и `title` «Открыть в разделе „Лады“» показывают, что это переход, а не переключатель. На десктопе список в 2 колонки, на мобильном — в одну.
- **Шапка:** убран подзаголовок «Офлайн-тренажёр для гитаристов» (и в `index.html`/manifest описание заменено на нейтральное «Кварто-квинтовый круг, лады, гриф и метроном для гитаристов»).
- **Проверки:** `npm run typecheck` — exit 0; `npm run lint` — exit 0; `npm test -- --run` — 33 файла, 701 тест, exit 0; `npm run test:coverage` — 98,06% statements / 95,24% branches / 99,69% functions / 98,01% lines; `npm run test:e2e` — 36/36 для корня и 36/36 для `APP_BASE_PATH=/guitar-trainer/`. Визуально проверены 360×800 и 1280×800 (тёмная и светлая темы).
- **APK v0.4.1:** `android/app/build/outputs/apk/debug/app-debug.apk`, `versionCode 8`, `versionName 0.4.1`, размер **4 817 598 байт**, SHA-256 **`F93E4C0382A7C14AC5CC6B0199A122041BE6E6AA83DAF6979B43938AB7D43618`**, debug-подпись v2, пакет `ru.guitarcircle.app`. Релиз: <https://github.com/Rtaidem/guitar-trainer/releases/tag/v0.4.1>. Подробности — в [`docs/reports/v0.4.1-circle-modes-clarity.md`](docs/reports/v0.4.1-circle-modes-clarity.md).

## Обновление v0.5.0 (2026-12-22)

- **Новый раздел «Тюнер»** (6-я вкладка): режимы **Хроматический**, **Гитара** (6 струн) и **Бас-гитара** с переключателем **4 / 5 струн**. Строки показываются кнопками, работает автоопределение ближайшей струны, ручной выбор струны и возврат «Авто».
- **Строи:** гитара — Standard E, Drop D, Eb стандарт, Drop C#/Db, D стандарт, Drop C, Open D, Open G, Open E, DADGAD (10); бас 4 струны — Standard E, Drop D, Eb стандарт, D стандарт; бас 5 струн — Standard B (B0 E1 A1 D2 G2), Drop A (A0 E1 A1 D2 G2), Eb стандарт (Bb0 Eb1 Ab1 Db2 Gb2). Частоты считаются по 12-TET от A4.
- **Калибровка A4:** по умолчанию 440 Гц, диапазон 430–450 Гц с шагом 1 Гц, кнопки −/+, сброс на 440; значение сохраняется в `localStorage` (`guitar-circle:tuner:v1`). От A4 пересчитываются все эталонные частоты и хроматические чтения.
- **Определение высоты:** собственный чистый TS-детектор (YIN с параболической интерполяцией) на `AnalyserNode`, окно 16384 сэмплов с децимацией ×2, интервал анализа 80 мс; диапазон 25–1500 Гц (покрывает A0/B0 5-струнного баса и E4 гитары). Отображение: нота/струна, частота в Гц, центы с русским склонением, шкала −50…+50, статусы «Строй / Ниже / Выше / Слушаю… / Микрофон выключен» (цвет + текст).
- **Звук «успеха»:** короткий мягкий двухнотный сигнал (A5→E6, Web Audio API, без сэмплов) звучит один раз при стабильном попадании в ±5 центов (~0,4 с), с гистерезисом повторного взведения ±12 центов; анализ микрофона подавляется на 450 мс; переключатель «Звук при настройке» (вкл. по умолчанию) сохраняется. Эталонных тонов нет.
- **Микрофон и приватность:** запрос только по кнопке «Включить микрофон»; поток останавливается при выключении и уходе с экрана; ошибки разрешения/отсутствия устройства/занятости/Web Audio показываются понятными сообщениями; аудио обрабатывается локально, не записывается и не передаётся. Android: `RECORD_AUDIO`, `MODIFY_AUDIO_SETTINGS`, `uses-feature microphone required=false`; runtime-запрос делает Capacitor `BridgeWebChromeClient`.
- **Проверки:** `npm run typecheck` — exit 0; `npm run lint` — exit 0; `npm test -- --run` — 39 файлов, 742 теста, exit 0; `npm run test:coverage` — 96,75% statements / 93% branches / 97,71% functions / 96,67% lines; `npm run test:e2e` — 38/38 для корня и 38/38 для `APP_BASE_PATH=/guitar-trainer/`. Визуально проверены тюнер и 6-пунктовая навигация на 360×800 и 1280×800 в тёмной и светлой темах.
- **APK v0.5.0:** `android/app/build/outputs/apk/debug/app-debug.apk`, `versionCode 9`, `versionName 0.5.0`, размер **4 825 042 байта**, SHA-256 **`6FF088AE03E10178F39EE71A31A4AFE5ADB46A113A50CF49382D92D0CC89D7FA`**, debug-подпись v2, пакет `ru.guitarcircle.app`, разрешения `INTERNET`, `RECORD_AUDIO`, `MODIFY_AUDIO_SETTINGS` (+ сигнатурное AndroidX). Релиз: <https://github.com/Rtaidem/guitar-trainer/releases/tag/v0.5.0>. Подробности — в [`docs/reports/v0.5.0-tuner.md`](docs/reports/v0.5.0-tuner.md).

## Обновление v0.5.1 (2026-12-22)

- **Чувствительность:** порог тишины снижен с `0.005` (~−46 dBFS) до `0.0005` (~−66 dBFS), сигнал нормализуется по RMS перед YIN; тихие акустические сигналы (амплитуда 0.001) теперь определяются. Добавлен индикатор **уровня сигнала микрофона** (0–100%) и подсказки «Сигнал слабый — поднесите микрофон ближе» / «Сигнал перегружен — отодвиньте микрофон или играйте тише». Для микрофона добавлен fallback на `{ audio: true }`, если устройство отклоняет расширенные constraints.
- **Точность и устойчивость детектора:** нормализация и DC-центрирование, проверка субгармоники через Hann-окно и Goertzel (защита от октавной ошибки, когда вторая гармоника громче основной), порог `clarity ≥ 0.5` (низкоуверенные кадры игнорируются). Тесты добавлены на тихие сигналы, слабую основную частоту с сильной второй гармоникой, затухающие «щипки» с обертонами и клиппинг.
- **Сглаживание и стабильность:** медианный фильтр по 3 кадрам для мелкого дребезга (±<2%) с мгновенной реакцией на реальные скачки частоты; автоопределение струны с подтверждением 2 кадра; «Строй» и звук успеха — в пределах **±8 центов** (было ±5) при стабильности ~0,4 с, повторное взведение после ±15 центов (было ±12). Зона «строя» на шкале расширена до ±8 центов.
- **Проверки:** `npm run typecheck` — exit 0; `npm run lint` — exit 0; `npm test -- --run` — 39 файлов, 753 теста, exit 0; `npm run test:coverage` — 96,68% statements / 92,62% branches / 98% functions / 96,59% lines; `npm run test:e2e` — 38/38 для корня и 38/38 для `APP_BASE_PATH=/guitar-trainer/`. Дополнительно проверен реальный браузерный конвейер `getUserMedia → AudioContext → YIN → UI` в Chromium с фейковым микрофоном (WAV 110 Гц): `A2`, `110.0 Гц`, «Строй», уровень 65%, 0 ошибок консоли.
- **APK v0.5.1:** `android/app/build/outputs/apk/debug/app-debug.apk`, `versionCode 10`, `versionName 0.5.1`, размер **4 826 494 байта**, SHA-256 **`869F158AD36C96710A3DF253E57661A8F4B0C25E757439B644CEB4298FEC8B70`**, debug-подпись v2, пакет `ru.guitarcircle.app`. Релиз: <https://github.com/Rtaidem/guitar-trainer/releases/tag/v0.5.1>. Подробности — в [`docs/reports/v0.5.1-tuner-accuracy.md`](docs/reports/v0.5.1-tuner-accuracy.md).

## Обновление v0.5.2 (2026-12-22)

- **Причина бага:** YIN мог «провалиться» на субгармонику периода (например, 110 Гц для E4 329,63 Гц, которая является 3-й гармоникой A2) при резонансе корпуса/соседней струне около 110 Гц; авторежим переключал струну уже после 2 кадров, поэтому показания прыгали A2 ↔ E4.
- **Новый разбор высоты:** после YIN строится Hann-взвешенный FFT-спектр, кандидаты в основную частоту берутся из сильнейших спектральных пиков (и их делителей) и факторов YIN; кандидаты оцениваются по взвешенной сумме реально присутствующих гармоник `1/h²` (сила основной — тай-брейк), а итоговая частота уточняется по гармоническим пикам. Изолированный резонанс 110 Гц без полного гармонического ряда больше не перетягивает E4, D4, B3, G3 и басовые струны на октаву/субгармонику; низкие чистые тона по-прежнему берут точность YIN.
- **Стабильный авторежим:** новая струна подтверждается **3 подряд кадрами** (≈240 мс) вместо 2; после паузы (2 пустых кадра) привязка к струне сбрасывается, и следующая нота сразу определяется по ближайшей струне. Ручной выбор струны по-прежнему приоритетен.
- **Проверки:** `npm run typecheck` — exit 0; `npm run lint` — exit 0; `npm test -- --run` — 39 файлов, 758 тестов, exit 0; `npm run test:coverage` — 97% statements / 92,85% branches / 98,03% functions / 96,9% lines; `npm run test:e2e` — 38/38 для корня и 38/38 для `APP_BASE_PATH=/guitar-trainer/`. Дополнительно в Chromium с фейковым микрофоном проверен WAV «E4 329,63 Гц + резонанс 110 Гц + обертоны»: стабильно `E4`, `329.6 Гц`, «Строй», «Струна 1 · E4», уровень 91%, 0 ошибок консоли (10 замеров подряд, без перескоков на A2).
- **APK v0.5.2:** `android/app/build/outputs/apk/debug/app-debug.apk`, `versionCode 11`, `versionName 0.5.2`, размер **4 827 422 байта**, SHA-256 **`5CCDE47C6B561C6949F32C5DBFC6F7CE12001C6BA9948406F961E11B6BCC67CC`**, debug-подпись v2, пакет `ru.guitarcircle.app`. Релиз: <https://github.com/Rtaidem/guitar-trainer/releases/tag/v0.5.2>. Подробности — в [`docs/reports/v0.5.2-tuner-high-e.md`](docs/reports/v0.5.2-tuner-high-e.md).

## Обновление v0.5.3 (2026-12-22)

- **Причина выбросов на атаке:** окно анализа 341 мс в первые кадры после щипка состояло в основном из преднотной тишины/шума, а нота попадала только на край окна; слабая основная тонула, и детектор возвращал гармоники/субгармоники (например, E2 → 412 Гц, это ~+2800 центов). Добавлен гейт по энергии центральной части окна: такие кадры отбрасываются до заполнения окна нотой.
- **Устойчивость к слабой/пропавшей основной:** скоринг спектральных кандидатов теперь учитывает длину непрерывного гармонического ряда (а не только взвешенную сумму), поэтому при провале основной из-за биений, резонанса корпуса или затухания выбирается истинная основная частота, а не октава выше. При низкой уверенности YIN (непериодичный сигнал с резонансами корпуса) решение принимается по спектральному гармоническому ряду, а не сбрасывается в `null`.
- **Антиалиасинг:** перед децимацией ×2 вместо усреднения двух сэмплов применяется 31-отводный FIR-фильтр нижних частот (Хэмминг, срез 0,21 от частоты дискретизации), подавляющий высокочастотный шум атаки, который иначе заворачивался в диапазон тюнера.
- **Стабилизация и авторежим (`pitchTracker.ts`):** первое показание появляется только после 2 согласованных кадров; медианное сглаживание 3 кадров сохранено, при скачке >2% история сбрасывается; кратковременный октавный/гармонический выброс удерживает последнее стабильное показание до 6 кадров, обычная смена ноты подтверждается 3 кадрами. Автоструна переключается сразу после стабильного подтверждения новой ноты (если старая цель дальше 120 центов), поэтому центы никогда не считаются от заведомо чужой струны; ручной выбор струны работает так же стабильно. При пропадании уверенности детектора на громком сигнале показание удерживается до 10 кадров, затем очищается.
- **Проверки:** `npm run typecheck` — exit 0; `npm run lint` — exit 0; `npm test -- --run` — 40 файлов, 771 тест, exit 0; `npm run test:coverage` — 97,11% statements / 92,79% branches / 98,08% functions / 97,01% lines; `npm run test:e2e` — 38/38 для корня и 38/38 для `APP_BASE_PATH=/guitar-trainer/`. В Chromium с фейковым микрофоном проверены реалистичные WAV с атакой-шумом, слабой основной, биениями и резонансами корпуса: E4 стабильно с ~0,8 с (27 замеров подряд без ошибок, |центы| ≤ 12), A2 — так же (27 замеров, |центы| ≤ 12), 0 ошибок консоли, без выбросов на 2500 центов и перескоков струны.
- **APK v0.5.3:** `android/app/build/outputs/apk/debug/app-debug.apk`, `versionCode 12`, `versionName 0.5.3`, размер **4 828 350 байт**, SHA-256 **`FE416D1E193C43B067CB6DC66A550B8A54E0232FAA8272D8C3C01EAE906B78E5`**, debug-подпись v2, пакет `ru.guitarcircle.app`. Релиз: <https://github.com/Rtaidem/guitar-trainer/releases/tag/v0.5.3>. Подробности — в [`docs/reports/v0.5.3-tuner-stability.md`](docs/reports/v0.5.3-tuner-stability.md).

## Обновление v0.6.0 — минималистичный редизайн (2026-12-22)

- **Новый визуальный язык:** «графит + тёплый янтарь», тёмная тема по умолчанию и спокойная светлая; убраны тени, лишние рамки, вложенные карточки и длинные вводные абзацы. Токены палитры обновлены в CSS, PWA-манифесте, `theme-color`, Capacitor и Android-ресурсах; иконка/сплэш получили графитовый фон и янтарный знак.
- **Навигация:** порядок разделов **Тюнер · Круг · Лады · Гриф · Метроном · Как играть**; стартовый экран — «Тюнер». Нижняя панель на мобильном и боковая на десктопе — только иконки (доступные имена и `title` сохранены). На десктопе — узкая боковая рейка.
- **Экраны:** тюнер — крупная нота/центы и чистая шкала, управление ниже; метроном — крупный BPM и круглая кнопка Старт/Стоп; круг и гриф — акцент на интерактивной схеме; лады — компактные чипы выбора и аппликатура на первом плане; «Как играть» — чистый список карточек и удобная статья. Многословные подсказки свёрнуты в визуально скрытый доступный текст, PWA-уведомление стало компактной плашкой.
- **Проверки:** `npm run typecheck` — exit 0; `npm run lint` — exit 0; `npm test -- --run` — 40 файлов, 771 тест, exit 0; `npm run test:coverage` — 97,11% statements / 92,79% branches / 98,08% functions / 97,01% lines; `npm run test:e2e` — 38/38 для корня и 38/38 для `APP_BASE_PATH=/guitar-trainer/`. Визуально проверены все 6 экранов на 360×800 и 1280×800 в тёмной и светлой темах. Логика тюнера (v0.5.3) не менялась.
- **APK v0.6.0:** `android/app/build/outputs/apk/debug/app-debug.apk`, `versionCode 13`, `versionName 0.6.0`, размер **4 833 286 байт**, SHA-256 **`81E06F24A331204BBDFDC1155D2BF31BAFD44EA92C443A3FC9C4A112503F8C8D`**, debug-подпись v2, пакет `ru.guitarcircle.app`. Релиз: <https://github.com/Rtaidem/guitar-trainer/releases/tag/v0.6.0>. Подробности — в [`docs/reports/v0.6.0-minimal-redesign.md`](docs/reports/v0.6.0-minimal-redesign.md).

## Обновление v0.6.1 (2026-12-22)

- **Причина ошибки установки:** в APK v0.6.0 была только подпись APK Signature Scheme v2/v3 без JAR-подписи v1 (`META-INF/*.SF`/`*.RSA`); на части Android-оболочек и установщиков такой пакет отклоняется с сообщением «пакет недействителен / отсутствует сертификат разработчика».
- **Исправление:** в `android/app/build.gradle` для debug-подписи явно заданы debug-keystore и `enableV1Signing true`, `enableV2Signing true`, `enableV3Signing true`. Проверено: `jarsigner -verify` — `jar verified`; `apksigner verify --min-sdk-version 23` — v1 true, v2 true, v3 true; `zipalign -c -P 16 4` — успешно. Версия `0.6.1`, `versionCode 14`. Логика приложения и редизайн не менялись.
- **APK v0.6.1:** `android/app/build/outputs/apk/debug/app-debug.apk`, размер **4 875 538 байт**, SHA-256 **`209E49373DA7C097382468A6BA2B5F85ED9DE88414633224DE2C54D512CC1E99`**, debug-подпись с v1+v2+v3, пакет `ru.guitarcircle.app`. Релиз: <https://github.com/Rtaidem/guitar-trainer/releases/tag/v0.6.1>. Сломанный релиз v0.6.0 удалён. Подробности — в [`docs/reports/v0.6.1-apk-signing.md`](docs/reports/v0.6.1-apk-signing.md).

## Обновление v0.6.2 (2026-12-22)

- **Синяя подсветка касания:** отключена стандартная подсветка Android WebView (`-webkit-tap-highlight-color: transparent`) для всего приложения, кнопок, ссылок, полей и SVG-секторов круга; у SVG-секторов и интерактивных элементов отключены `touch-callout` и выделение текста, добавлен `touch-action: manipulation`.
- **Своя реакция на нажатие:** сектор круга и кнопки при нажатии слегка притухают (opacity 0.72–0.78) вместо синих прямоугольников; стандартный контур фокуса убран только для тапа (`:focus:not(:focus-visible)`), янтарный `:focus-visible` для клавиатуры и скринридеров сохранён.
- **Проверки:** `npm run typecheck` — exit 0; `npm run lint` — exit 0; `npm test -- --run` — 40 файлов, 771 тест; `npm run test:e2e` — 40/40 (добавлен тест на прозрачный `-webkit-tap-highlight-color` у `html`, кнопок и `.circle-key`). APK v0.6.2 подписан v1+v2+v3, `jarsigner -verify` — `jar verified`, `apksigner`: v1/v2/v3 true.
- **APK v0.6.2:** `android/app/build/outputs/apk/debug/app-debug.apk`, `versionCode 15`, `versionName 0.6.2`, размер **4 875 756 байт**, SHA-256 **`85ADEEE7C292F7D7FAF2C3ED3FC920D71920966D7EC473D7A4AFD5F458ACD941`**, debug-подпись v1+v2+v3, пакет `ru.guitarcircle.app`. Релиз: <https://github.com/Rtaidem/guitar-trainer/releases/tag/v0.6.2>. Подробности — в [`docs/reports/v0.6.2-tap-highlight.md`](docs/reports/v0.6.2-tap-highlight.md).

## Обновление v0.7.0 (2026-12-22)

- **Установлены глобальные скиллы** (`C:\Users\Admin\.agents\skills`): `unslop`, `unslop-anything`, `unslop-ui`, `ui-ux-pro-max`, `frontend-design`, `web-design-guidelines`, `impeccable`, `emil-design-eng`, `mobile-native`.
- **Аудит:** детектор `unslop-anything` нашёл 18 паттернов (карточки в карточках, blur/glass, uppercase-микротейпы, анимация width/left, один-в-один радиусы); после правок остался 1 общий паттерн про устаревшую базу радиусов в старом CSS.
- **Редизайн «аналоговый гитарный прибор»:** спокойные поверхности без свечений и glass-эффекта, заголовки и крупные значения — шрифтом с засечками (Georgia/Noto Serif), меньше вложенных карточек, плоские редакционные разделы в «Круге», «Ладах» и «Как играть», аналоговая шкала тюнера с насечками, метроном с большой прямоугольной кнопкой Старт/Стоп, активный пункт навигации — спокойная плашка без точки-индикатора. Убраны все uppercase-микротейпы и декоративные пилюли/бейджи, длинные пояснения свёрнуты в визуально скрытый доступный текст.
- **Проверки:** `npm run typecheck` — exit 0; `npm run lint` — exit 0; `npm test -- --run` — 40 файлов, 771 тест; `npm run test:e2e` — 40/40 для корня и 40/40 для подпути; скриншоты 360×800 проверены; APK подписан v1+v2+v3 (`jar verified`, v1/v2/v3 true).
- **APK v0.7.0:** `android/app/build/outputs/apk/debug/app-debug.apk`, `versionCode 16`, `versionName 0.7.0`, размер **4 899 339 байт**, SHA-256 **`48635DAC3427DC9AE8AE6B9B13BDBC4DBF5946C7E817C55AA3B881BAE600C69F`**. Релиз: <https://github.com/Rtaidem/guitar-trainer/releases/tag/v0.7.0>. Подробности — в [`docs/reports/v0.7.0-human-redesign.md`](docs/reports/v0.7.0-human-redesign.md).

## Обновление v0.7.1 (2026-12-22)

- **Раздел в верхнем баре:** приложение больше не показывает отдельный крупный заголовок раздела под шапкой — активный раздел («Тюнер», «Круг», «Лады», «Гриф», «Метроном», «Как играть») выводится сразу в верхнем баре рядом со знаком приложения; бренд остаётся для скринридеров. Экраны по-прежнему имеют H1 при автономном использовании/в тестах, но внутри оболочки он скрыт.
- **Пустое состояние тюнера:** вместо трёх парящих прочерков — аккуратная иконка камертона; частоты/центы скрыты до появления сигнала (текст «—» остаётся доступным для тестов/скринридеров).
- **Чистка дублей и вёрстки:** заголовок «Как играть» в статье остался только в верхнем баре, «Глава N из 8» сохранена как служебная подпись; исправлено наложение заголовка и описания в списке глав; обновлён E2E-тест выравнивания бренда на десктопе под скрытый `.screen-header`.
- **Проверки:** `typecheck` exit 0; `lint` exit 0; `npm test -- --run` — 40 файлов, 771 тест; `test:e2e` — 40/40 для корня и 40/40 для подпути; APK подписан v1+v2+v3 (`jar verified`).
- **APK v0.7.1:** `versionCode 17`, `versionName 0.7.1`, размер **4 877 713 байт**, SHA-256 **`A66A396B1F250CB0B4FAA1CD4065417E890CDE1028C3322CE0B6A12E4311F0F4`**. Релиз: <https://github.com/Rtaidem/guitar-trainer/releases/tag/v0.7.1>. Подробности — в [`docs/reports/v0.7.1-layout.md`](docs/reports/v0.7.1-layout.md).

## Статус этапов

| № | Этап | Статус |
|---|------|--------|
| 1 | Фундамент и ядро теории | принят |
| 2 | Учебный контент и аппликатуры | принят |
| 3 | Оболочка, круг и уроки | принят |
| 4 | Лады и интерактивный гриф | принят |
| 5 | Метроном и PWA-офлайн | принят |
| 6 | Android APK (Capacitor) | принят |
| 7 | Финальная приёмка | принят |

Актуальные статусы ведёт оркестратор в `docs/PLAN.md` и `docs/PROGRESS.md`.

## Границы продукта

- Стандартный строй E A D G B E для круга, ладов и грифа, открытые струны и лады 1–15; альтернативные строи — только пресеты тюнера (гитара 6 струн, бас 4/5 струн).
- Только 7 ладов и мажорная/минорная пентатоника (9 звукорядов).
- Только 6 разделов: «Круг», «Как играть», «Лады», «Гриф», «Метроном», «Тюнер».
- Звуки: метроном через Web Audio API и короткий сигнал «успеха» тюнера; эталонных тонов, синтеза гитары и сэмплов нет.
- Микрофон используется только в тюнере для локального определения высоты; аудио не записывается и не передаётся.
- В рантайме нет внешних запросов, CDN, внешних шрифтов и аналитики; ассеты и иконки локальные.
- Без бэкенда, аккаунтов, оплаты, рекламы, аналитики, записи звука и iOS.
