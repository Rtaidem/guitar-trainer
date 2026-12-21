# Отчёт по этапу 6 — «Android-приложение и APK»

- **Дата:** 2026-12-22
- **Статус:** завершён (ожидает проверки оркестратором)
- **Коммит(ы):** `5aa07cf` — `feat(phase-6): add Capacitor Android app and debug APK` (Capacitor, Android-платформа, native-интеграция, тесты, README); отчёт зафиксирован следующим локальным коммитом `docs(phase-6): add phase 6 report`
- **Команда запуска:** `/phase-6` (`.opencode/commands/phase-6.md`)

## 1. Что сделано

- **P6-01. Capacitor.** Установлены зафиксированные exact-версии: `@capacitor/core@9.2.0`, `@capacitor/android@9.2.0`, `@capacitor/app@9.0.3` (dependencies), `@capacitor/cli@9.2.0` (devDependency). Создан `capacitor.config.ts`: `appId: 'ru.guitarcircle.app'`, `appName: 'Круг гитариста'`, `webDir: 'dist'`, тёмный фон `backgroundColor: '#12100e'` (и `android.backgroundColor`), встроенный плагин `SystemBars` (`insetsHandling: 'native'`, `initialViewportFitValueHint: 'cover'`, `style: 'DARK'`, `hidden: false`, `animation: 'NONE'` — светлые иконки системных баров на тёмном фоне, корректные safe-area). `capacitor.config.ts` добавлен в `tsconfig.node.json` и проверяется `tsc -b` и unit-тестом `src/native/capacitorConfig.test.ts`. Android-платформа добавлена командой `npx cap add android`; `android/local.properties` с `sdk.dir=C\:\\Users\\Admin\\AppData\\Local\\Android\\Sdk` создан локально и не коммитится (игнорируется `android/.gitignore`). Для шаблона Capacitor 9.2.0 (`compileSdk/targetSdk 37`, AGP 9.4.1, Gradle 9.8.2) в локальный Android SDK через `sdkmanager` доустановлены `platforms/android-37.0` и `build-tools/37.0.0` (в исходном окружении были только android-35/36 и build-tools 36.0.0; это изменение окружения, не репозитория).
- **P6-02. Native-интеграция.**
  - **Определение native-режима:** создан `src/lib/platform.ts` (`isNativePlatform()`): проверяет `window.Capacitor.isNativePlatform()` и `window.androidBridge` (сигнал Capacitor 9); `pwaClient.ts` переведён на этот общий помощник вместо локальной проверки. В native-режиме `createPwaClient` не регистрирует service worker и не загружает `virtual:pwa-register`, а `PwaInstallButton` не подписывается на `beforeinstallprompt` и не показывается даже при срабатывании события. В web/PWA-режиме поведение сохранено (установка PWA и офлайн работают).
  - **Кнопка «Назад»:** установлен `@capacitor/app@9.0.3`; созданы `src/lib/navigationHistory.ts` (чистая история разделов: `INITIAL_NAVIGATION_STATE`, `navigateTo`, `goBack`), `src/native/nativeBridge.ts` (`registerNativeBackButton`: в native слушает `App.addListener('backButton')`, при необработанном нажатии вызывает `App.exitApp()`, корректно снимает слушатель и игнорирует ошибки/поздние ответы), `src/native/useNativeBackButton.ts` (React-хук с актуальным обработчиком). `App.tsx` хранит `NavigationState` (`activeSection` + история); аппаратная кнопка «Назад» возвращает к предыдущему разделу (или к «Кругу»), а на «Круге» без истории возвращает `false` → приложение закрывается. Навигация по вкладкам и переходы «Круг → Лады/Гриф», «Лады → Гриф» пишут историю; в web-режиме слушатель не регистрируется.
  - **Иконка и splash:** адаптивная иконка `android/app/src/main/res/drawable/ic_launcher_foreground.xml` (векторное янтарное кольцо с точкой в безопасной зоне адаптивной иконки, фон `#12100e`), legacy-иконки `mipmap-{mdpi,hdpi,xhdpi,xxhdpi,xxxhdpi}/ic_launcher.png` и `ic_launcher_round.png` (48–192 px, из локальной PWA-иконки `public/icons/icon-512.png`, round — круглая маска); `mipmap-anydpi-v26/ic_launcher(.round).xml` переведены на новый foreground и тёмный фон. Splash: `res/drawable/splash.xml` (тёмный фон `#12100e` + логотип по центру), тема `AppTheme.NoActionBarLaunch` (`Theme.SplashScreen`) с `windowSplashScreenBackground`, `windowSplashScreenAnimatedIcon`, `postSplashScreenTheme`; удалены шаблонные `splash.png` во всех плотностях и неиспользуемые шаблонные векторы `ic_launcher_background.xml`/`drawable-v24/ic_launcher_foreground.xml`.
  - **Тема без белой вспышки и safe-area:** `res/values/colors.xml` и `res/values/styles.xml` задают тёмные `AppTheme` (`Theme.AppCompat.DayNight.NoActionBar`), `windowBackground`/`colorBackground`/`statusBarColor`/`navigationBarColor` `#12100e`, `windowLightStatusBar=false`; `MainActivity` использует `EdgeToEdge.enable(this)` из шаблона Capacitor 9; `index.html` получил `viewport-fit=cover` (CSS уже использует `env(safe-area-inset-top/bottom)`), а `SystemBars` настроен на `insetsHandling: 'native'`. `capacitor.config.ts` также задаёт тёмный фон WebView.
  - **Разрешения:** `AndroidManifest.xml` проверен в исходном и merged-виде (`android/app/build/intermediates/merged_manifests/debug/processDebugManifest/AndroidManifest.xml`). В APK только `android.permission.INTERNET` (шаблонное разрешение Capacitor: нужно WebView для загрузки локального origin через встроенный local server; само приложение сетевых запросов не делает — подтверждается E2E) и автоматически добавляемое AndroidX сигнатурное `ru.guitarcircle.app.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`. Микрофон, камера, геолокация, хранилище, уведомления и другие разрешения отсутствуют. Шаблонные примеры Android-тестов `src/test/.../ExampleUnitTest.java` и `src/androidTest/.../ExampleInstrumentedTest.java` (с устаревшим пакетом `com.getcapacitor.myapp` и заведомо неверным assert) удалены как ненужный генерированный boilerplate.
  - **Локальный бандл:** после `npm run build` и `npx cap sync android` в `assets/public/` APK лежат только локальные файлы сборки (`index.html`, JS/CSS, иконки, `manifest.webmanifest`, `sw.js` — SW в native не регистрируется); внешних URL/CDN нет. В `assets/capacitor.config.json` попали `appId`, `appName`, `webDir`, тёмный фон и `SystemBars`.
- **P6-03. Сборка APK.** Выполнено: `npm run build` → `npx cap sync android` → `android\gradlew.bat assembleDebug --no-daemon` с `JAVA_HOME=C:\Program Files\Java\jdk-21` и `ANDROID_HOME`/`ANDROID_SDK_ROOT` на время команды (также работает через `android/local.properties`). Gradle 9.8.2 / AGP 9.4.1: `BUILD SUCCESSFUL`; APK существует по ожидаемому пути. `apksigner verify` подтверждает подпись debug-сертификатом (APK Signature Scheme v2, `CN=Android Debug`); `aapt2 dump badging` подтверждает пакет `ru.guitarcircle.app`, label «Круг гитариста», `versionCode 1`, `versionName 1.0`, `minSdk 26`, `targetSdk 37`, launchable activity `ru.guitarcircle.app.MainActivity`.
- **P6-04. Smoke-тест на устройстве/эмуляторе.** Не выполнен: `adb devices -l` — список пуст, `avdmanager list avd` — AVD нет, `emulator.exe` в SDK отсутствует. Это честно зафиксировано в разделах 7–8; команды установки/запуска приведены в README и ниже. Дополнительно в Playwright добавлен сценарий, имитирующий native-режим Capacitor 9 (`window.androidBridge = {}`): проверяет, что service worker не регистрируется (`/sw.js` не запрашивается, регистраций 0), кнопка установки PWA не появляется даже после `beforeinstallprompt`, а экран «Круг» загружается.
- **P6-05. Регрессии, README и отчёт.** Обновлён `README.md`: стадия, ссылка на отчёт этапа 6, стек Capacitor/Android, структура (`capacitor.config.ts`, `android/`, `src/native/`, `src/lib/platform.ts`, `navigationHistory.ts`), разделы «Android-сборка», «Release-подпись», «Android-приложение и APK (этап 6)», статус этапа 6 «на проверке». `eslint.config.js` дополнен игнорированием `android/**`, чтобы ESLint не проверял сгенерированные Gradle-артефакты. Web-тесты, покрытие, `build` и Playwright-офлайн после интеграции Capacitor зелёные (раздел 3). `docs/SPEC.md`, `docs/PLAN.md`, `docs/PROGRESS.md` не изменялись.

## 2. Изменённые и созданные файлы

- `package.json`, `package-lock.json` — зависимости Capacitor (`@capacitor/core`, `@capacitor/android`, `@capacitor/cli`, `@capacitor/app`) с exact-версиями.
- `capacitor.config.ts` — конфигурация Capacitor (appId, appName, webDir, тёмный фон, SystemBars).
- `tsconfig.node.json` — проверка `capacitor.config.ts` в `tsc -b`.
- `eslint.config.js` — игнор `android/**`.
- `index.html` — `viewport-fit=cover` для safe-area.
- `src/lib/platform.ts`, `platform.test.ts` — определение native-режима (`window.Capacitor`, `window.androidBridge`), 4 теста.
- `src/lib/navigationHistory.ts`, `navigationHistory.test.ts` — чистая история разделов и возврат «Назад», 7 тестов.
- `src/native/nativeBridge.ts`, `nativeBridge.test.ts` — слушатель `backButton`/`exitApp` через `@capacitor/app`, 4 теста.
- `src/native/useNativeBackButton.ts`, `useNativeBackButton.test.tsx` — React-хук кнопки «Назад», 1 тест.
- `src/native/capacitorConfig.test.ts` — контракт `capacitor.config.ts`, 2 теста.
- `src/App.tsx`, `App.test.tsx` — история навигации, native-кнопка «Назад», интеграционный тест (10 тестов в `App.test.tsx`).
- `src/components/PwaInstallButton.tsx`, `PwaInstallButton.test.tsx` — скрытие кнопки установки в native-режиме, +1 тест.
- `src/pwa/pwaClient.ts` — использует общий `isNativePlatform()`.
- `e2e/pwa.spec.ts` — проверка `viewport-fit=cover` и Playwright-сценарий native-режима (SW не регистрируется, кнопка установки скрыта).
- `android/` — сгенерированная Capacitor Android-платформа: `build.gradle`, `settings.gradle`, `variables.gradle`, `gradle.properties`, wrapper (Gradle 9.8.2), `capacitor.settings.gradle`, `app/build.gradle`, `app/capacitor.build.gradle`, `app/proguard-rules.pro`, `app/.gitignore`, `app/src/main/AndroidManifest.xml`, `MainActivity.java`, `res/*` (иконки, splash, тема, строки, file_paths), `.gitignore`. Не коммитятся (игнорируются): `android/local.properties`, `android/app/src/main/assets/public/`, `android/app/src/main/assets/capacitor.config.json`, `android/app/src/main/assets/capacitor.plugins.json`, `android/capacitor-cordova-android-plugins/`, `res/xml/config.xml`, `build/`, `.gradle/`.
- `README.md` — Android-сборка, release-подпись, native-режим, структура, статус этапа 6.
- `docs/reports/phase-6-android-apk.md` — этот отчёт.

Файлы `docs/SPEC.md`, `docs/PLAN.md`, `docs/PROGRESS.md` не изменялись (проверено `git diff --name-only -- docs/SPEC.md docs/PLAN.md docs/PROGRESS.md` — пусто).

## 3. Проверки

| Команда | Результат | Код выхода | Примечание |
|---------|-----------|------------|------------|
| `npm install --save-exact @capacitor/core@9.2.0 @capacitor/android@9.2.0 @capacitor/app@9.0.3` и `npm install --save-dev --save-exact @capacitor/cli@9.2.0` | PASS | 0 | Capacitor 9.2.0 / app 9.0.3; `npx cap doctor` — `Android looking great!` |
| `npx cap add android` / `npx cap sync android` | PASS | 0 | Платформа добавлена; 1 Android-плагин `@capacitor/app@9.0.3`; web-ассеты и конфиг скопированы |
| `npm run typecheck` | PASS | 0 | `tsc -b`, strict, включая `capacitor.config.ts`, `src/native/*` и E2E |
| `npm run lint` | PASS | 0 | `eslint .`; после добавления игнора `android/**` и переноса обновления ref из рендера в обработчики |
| `npm test -- --run` | PASS | 0 | 31 файл, 650 тестов (было 26 файлов / 630 тестов; +5 файлов, +20 тестов) |
| `npm run test:coverage` | PASS | 0 | all files: statements 98,46% (1026/1042), branches 95,66% (530/554), functions 99,65% (285/286), lines 98,42% (999/1015); новые модули: `platform.ts` 85,71 / 75 / 100 / 85,71; `nativeBridge.ts` 100 / 100 / 87,5 / 100; `App.tsx` 100 / 91,66 / 100 / 100; пороги 80/90 пройдены |
| `npm run build` | PASS | 0 | `tsc -b && vite build`: 63 модуля; `dist/index.html` 0,89 kB; CSS `index-C_bJK3af.css` 23,92 kB (gzip 4,68 kB); JS `index-Dt5sr2jL.js` 330,22 kB (gzip 98,61 kB), `virtual_pwa-register-CKheA02p.js` 0,89 kB, `web-BnR1frOa.js` 0,92 kB, `workbox-window` 5,65 kB; PWA precache 10 записей (408,81 KiB) |
| `npm run test:e2e` | PASS | 0 | `npm run build && playwright test`: 22 теста (11 сценариев × 2 проекта: mobile-360x800, desktop-1280x800), 22 passed, 11,8 с; включая новый native-сценарий (`window.androidBridge = {}`: SW не регистрируется, `/sw.js` не запрашивается, кнопка установки скрыта), проверку `viewport-fit=cover`, офлайн-перезагрузку и офлайн-навигацию по всем 5 разделам, manifest/иконки, отсутствие внешних запросов и ошибок консоли |
| Android SDK: `sdkmanager --sdk_root=... --install "platforms/android-37.0" "build-tools/37.0.0"` | PASS | 0 | Локальное окружение: установлены платформа Android 37.0 (64,2 МБ) и build-tools 37.0.0 (58,2 МБ) для `compileSdk/targetSdk 37` из шаблона Capacitor 9.2.0 |
| Android-сборка: `npx cap sync android` и `android\gradlew.bat assembleDebug --no-daemon --console=plain` (с `JAVA_HOME=C:\Program Files\Java\jdk-21`, `ANDROID_HOME`/`ANDROID_SDK_ROOT` на время команды) | PASS | 0 | Gradle 9.8.2, AGP 9.4.1, Java 21; `BUILD SUCCESSFUL`; 90 задач (первая сборка 1 мин 17 с, финальная инкрементальная 10 с); APK по пути `android/app/build/outputs/apk/debug/app-debug.apk` |
| `aapt2 dump badging app-debug.apk` | PASS | 0 | package `ru.guitarcircle.app`, versionCode 1, versionName 1.0, label «Круг гитариста», launchable activity `ru.guitarcircle.app.MainActivity`, minSdk 26, targetSdk 37, compileSdk 37; permissions: `android.permission.INTERNET`, `ru.guitarcircle.app.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` |
| `apksigner verify --verbose app-debug.apk` | PASS | 0 | `Verifies`; подпись APK Signature Scheme v2, 1 подписант `CN=Android Debug` |
| Проверка APK как ZIP + сверка merged manifest | PASS | 0 | В APK есть `assets/public/index.html`, `assets/public/assets/*` (JS/CSS), `assets/public/icons/*`, `assets/capacitor.config.json`, `assets/capacitor.plugins.json`; `res/mipmap-*` (48–192 px), `res/drawable/splash.xml`, adaptive icon XML; в merged manifest только `INTERNET` и сигнатурное `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` |
| `adb devices -l`, `avdmanager list avd`, проверка `emulator.exe` | NOT VERIFIED / BLOCKED | — | Устройств нет (`List of devices attached` пуст), AVD нет, пакет эмулятора не установлен — smoke-тест APK на Android не выполнялся |
| Smoke `npx cap doctor` | PASS | 0 | Capacitor 9.2.0 установлен, Android-платформа видится корректно |
| `npm audit --json` | INFO | 1 (найдены уязвимости) | 9 advisories: 4 moderate (существовавшая dev-цепочка `vite-plugin-pwa → workbox-build → glob/minimatch`) и 5 high в dev-инструментарии `@capacitor/cli → native-run → plist/xcode/simple-plist`; рантайм-бандл и APK их не содержат; авто-исправление не выполнялось, чтобы не менять зафиксированные версии |
| Ручной security/cleanliness-скан (поиск шаблонов секретов, `console.log`, маркеров незавершённых задач, запрещённых слов по `src`, `e2e`, `android` без сгенерированных артефактов; `git diff --check`) | PASS | 0 | Реальных находок нет; единственные совпадения `TODO`/`FIXME` — существующие проверки запретов в `src/content/content.test.ts:32-33`; `console.log` нет; секретов/keystore/`local.properties` в индексе нет; `git diff --check` — только предупреждения LF→CRLF |

Итоговая сводка верификации (по `verification-loop`):

```text
Build:     PASS (web build + debug APK; Gradle BUILD SUCCESSFUL)
Types:     PASS (0 errors)
Lint:      PASS (0 warnings)
Tests:     PASS (650/650 passed, 98.46% statements / 95.66% branches / 99.65% functions / 98.42% lines; E2E 22/22 passed)
Security:  PASS (0 real findings in changed/new files; 9 dev-tooling npm advisories documented)
Diff:      58 файлов в 5aa07cf + отчёт; docs/SPEC.md, docs/PLAN.md, docs/PROGRESS.md не изменены
Overall:   READY для приёмки оркестратором (web и сборка APK); smoke на Android — NOT VERIFIED (нет устройства/эмулятора)
Target:    NOT PERFORMED для Android-устройства/эмулятора (adb devices пуст, AVD и emulator отсутствуют); VERIFIED для сборки/подписи/состава APK и web/PWA в Chromium 161 (360×800, 1280×800)
Next permitted step: smoke-тест APK на устройстве/эмуляторе пользователем (команды ниже) либо на этапе 7 при появлении устройства
```

## 4. Доказательства TDD (RED → GREEN)

Навыки `tdd-workflow` и `verification-loop` загружены и соблюдались; для native-логики, кнопки «Назад», скрытия PWA-кнопки и viewport-меты тесты писались до реализации.

| Блок | RED (до реализации) | GREEN (после реализации) |
|------|---------------------|--------------------------|
| Native-платформа, история навигации, native-мост и хук «Назад» | `npx vitest run src/lib/platform.test.ts src/lib/navigationHistory.test.ts src/native/nativeBridge.test.ts src/native/useNativeBackButton.test.tsx src/components/PwaInstallButton.test.tsx src/App.test.tsx` → 6 failed suites: `Failed to resolve import "./platform"`, `"./navigationHistory"`, `"./nativeBridge"`, `"./useNativeBackButton"`; `App.test.tsx` — `expected undefined to be type of 'function'` для обработчика «Назад»; `PwaInstallButton.test.tsx` — кнопка «Установить приложение» отображалась в native-режиме; 13 passed, exit 1 | После реализации модулей и интеграции в `App.tsx`/`PwaInstallButton.tsx`/`pwaClient.ts`: `npx vitest run ...` → 7 файлов, 41 тест пройдено, exit 0. Первый GREEN-прогон `App.test.tsx` упал на `aria-current` у кнопки «Круг» из-за того, что тест вызывал обработчик вне `act()`; тест обёрнут в `act` без ослабления проверок и без изменения реализации — 10 тестов `App.test.tsx` пройдено |
| `viewport-fit=cover` | `npm run build && npx playwright test e2e/pwa.spec.ts -g "serves a valid manifest" --project=mobile-360x800` → тест упал: `meta[name="viewport"]` имел `width=device-width, initial-scale=1.0` без `viewport-fit=cover`, exit 1 | После изменения `index.html` — проверка входит в `npm run test:e2e`: 22/22 passed, exit 0 |
| Контракт `capacitor.config.ts` | Тест добавлен после создания декларативного конфига (для конфигурации RED-цикл не применялся; корректность подтверждалась `npx cap doctor`, `cap add/sync` и Gradle-сборкой) | `npx vitest run src/native/capacitorConfig.test.ts` → 2 теста пройдено, exit 0 |
| Native-сценарий в браузере (Playwright) | — | `e2e/pwa.spec.ts`: при `window.androidBridge = {}` регистраций SW 0, запросов `/sw.js` нет, кнопка установки скрыта после `beforeinstallprompt`; 22/22 passed на обоих viewport |
| Полный набор | — | `npm test -- --run`: 31 файл, 650 тестов, exit 0; `npm run test:coverage`: пороги пройдены, exit 0; `npm run test:e2e`: 22/22, exit 0; `gradlew.bat assembleDebug`: `BUILD SUCCESSFUL` |

## 5. Артефакты

- **APK (debug, финальная сборка из текущего `dist/`):**
  - путь: `F:\Projects\Guitar-trainer\android\app\build\outputs\apk\debug\app-debug.apk` (относительно репозитория: `android/app/build/outputs/apk/debug/app-debug.apk`; в git не коммитится — игнорируется `android/.gitignore`);
  - размер: **4 924 729 байт** (≈ 4,70 MiB);
  - SHA-256: **`C999A9C3DAB2434965C81111F38FE490EA661626F84BBAA369273CD4331E25F1`**;
  - подпись: debug (APK Signature Scheme v2, сертификат `CN=Android Debug`, SHA-256 `2cd5ee31b9c1810e9f5b653f66936d217a03af45ff80ed6074aeb865bbde868f`);
  - содержимое: `assets/public/` (index.html, `assets/index-C_bJK3af.css`, `assets/index-Dt5sr2jL.js`, `assets/virtual_pwa-register-CKheA02p.js`, `assets/web-BnR1frOa.js`, `assets/workbox-window.prod.es5-Bd17z0YL.js`, `icons/icon-192.png`, `icons/icon-512.png`, `icons/icon-maskable-512.png`, `manifest.webmanifest`, `sw.js`, `workbox-9c191d2f.js`), `assets/capacitor.config.json`, `assets/capacitor.plugins.json`, `AndroidManifest.xml`, `res/mipmap-*` (иконки 48/72/96/144/192 px), `res/drawable/splash.xml`, `res/mipmap-anydpi-v26/ic_launcher(.round).xml`;
  - permissions: `android.permission.INTERNET`, `ru.guitarcircle.app.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`.
- **Web-сборка** (в git не коммитится): `dist/index.html`, `dist/manifest.webmanifest`, `dist/sw.js`, `dist/workbox-9c191d2f.js`, `dist/assets/index-C_bJK3af.css`, `dist/assets/index-Dt5sr2jL.js`, `dist/assets/virtual_pwa-register-CKheA02p.js`, `dist/assets/web-BnR1frOa.js`, `dist/assets/workbox-window.prod.es5-Bd17z0YL.js`, `dist/icons/*`.
- **Отчёт покрытия:** `coverage/` (генерируется `npm run test:coverage`, в git не коммитится).
- **Логи Gradle (временные, вне репозитория):** `C:\Users\Admin\AppData\Local\Temp\opencode\gradle-assembleDebug.log`, `...\gradle-assembleDebug-final.log`, `...\coverage.log`, `...\e2e.log`.
- **Локальные (не коммитятся):** `android/local.properties`, скачанные Gradle wrapper/зависимости в `C:\Users\Admin\.gradle`, установленные SDK-пакеты `platforms/android-37.0` и `build-tools/37.0.0`.

## 6. Отклонения от плана и спецификации

- Отклонений по объёму и продуктовым требованиям нет; этап 6 выполнен в границах `docs/PLAN.md` и `docs/SPEC.md`. Публикация в Google Play, release-подпись без ключей пользователя, iOS и новые функции не выполнялись.
- **Принятые трактовки и решения:**
  - Capacitor 9.2.0 (актуальная стабильная версия) требует `compileSdk/targetSdk 37`, AGP 9.4.1 и Gradle 9.8.2; в окружении не было `platforms/android-37.0` и `build-tools/37.0.0`, поэтому они установлены через `sdkmanager` в локальный SDK (без изменения репозитория и без понижения версий Capacitor).
  - Разрешение `INTERNET` оставлено как шаблонное разрешение Capacitor с обоснованием: WebView загружает локальный origin через встроенный local server; приложение не выполняет сетевых запросов (подтверждено E2E). Отключение без проверки на устройстве/эмуляторе рискованнее; других разрешений в merged manifest нет. `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` — сигнатурное разрешение AndroidX, не опасное и не запрашиваемое у пользователя.
  - Для splash использован штатный механизм Capacitor 9 (Android 12 `Theme.SplashScreen` + `android:background` layer-list), без добавления плагина `@capacitor/splash-screen`; иконка/логотип — вектор в стиле бренда (кольцо с точкой) и локальные PNG для legacy-иконок.
  - Поведение кнопки «Назад»: возврат к предыдущему разделу (история посещений), затем к «Кругу», затем выход из приложения; это не маршрутизация браузера, а логическая история разделов приложения (в приложении нет URL-маршрутов).
  - `@capacitor/app` добавлен как официальный плагин для аппаратной кнопки «Назад»; в web-режиме слушатель не регистрируется, поэтому поведение PWA не меняется.
  - В Playwright native-режим имитируется установкой `window.androidBridge = {}` до загрузки бандла (так Capacitor 9 определяет Android-платформу); это не заменяет реальный smoke-тест на Android, а проверяет ветки `isNativePlatform()` в настоящем браузере.
  - Шаблонные примеры Android-тестов удалены; `eslint.config.js` игнорирует `android/**`, потому что `npx cap sync`/Gradle создают внутри `android/app/build/` JS-файлы, которые иначе попадали бы в `eslint .`.
  - В `App.tsx` состояние навигации синхронизируется с ref только в обработчиках (не в рендере) — исправление замечания `react-hooks/refs` при `npm run lint`.

## 7. Что не проверено и почему

- **Smoke-тест APK на реальном устройстве или эмуляторе (P6-04, ворота этапа) — NOT VERIFIED.** В окружении нет подключённых устройств (`adb devices -l` пуст), нет созданных AVD (`avdmanager list avd` пуст) и отсутствует пакет эмулятора (`C:\Users\Admin\AppData\Local\Android\Sdk\emulator\emulator.exe` не найден). Установка/эмуляция через облачные или сторонние сервисы не выполнялась. Поэтому не проверены вживую: запуск APK, загрузка локального бандла в Android WebView без сети, отображение иконки и splash, тёмная тема без белой вспышки, safe-area/статус-бар, аппаратная кнопка «Назад» и выход из приложения, работа Web Audio метронома в Android WebView, отсутствие разрешений в рантайме, поведение при повороте/сворачивании. Команды для проверки пользователем:
  ```powershell
  adb devices
  adb install -r android\app\build\outputs\apk\debug\app-debug.apk
  adb shell am start -n ru.guitarcircle.app/.MainActivity
  ```
  или `npx cap run android` (при наличии устройства/эмулятора). Для проверки без сети отключите передачу данных/Wi-Fi на устройстве после установки.
- **Release-сборка, release-подпись и публикация в Google Play.** Не выполнялись: ключей пользователя нет, публикация не входит в этап (D-06). Инструкция по `keytool` и `npx cap build android` добавлена в README.
- **`npm audit`.** 9 advisories (4 moderate в существовавшей dev-цепочке `vite-plugin-pwa → workbox-build → glob/minimatch` и 5 high в dev-инструментарии `@capacitor/cli → native-run → plist/xcode/simple-plist`). Не исправлялись автоматически, чтобы не менять зафиксированные версии; в рантайм-бандл и APK эти пакеты не входят. Кандидат для проверки на этапе 7.
- **Выделенный сканер секретов** (gitleaks/trufflehog) не настроен; использован локальный поиск по шаблонам с ручной оценкой (реальных находок нет, совпадения только в существующем тесте запретов `content.test.ts`).
- **Визуальная проверка иконки/splash на Android-устройстве.** Иконки проверены по размерам/наличию в APK, вектор foreground и layer-list splash — статически и сборкой ресурсов; как они выглядят на реальном launcher/splash-экране, не проверялось.

## 8. Риски и заметки для следующего этапа

### Публичное API и точки расширения

- **`capacitor.config.ts`:** `appId: 'ru.guitarcircle.app'`, `appName: 'Круг гитариста'`, `webDir: 'dist'`, `backgroundColor: '#12100e'`, `android.backgroundColor: '#12100e'`, `plugins.SystemBars` (`insetsHandling: 'native'`, `initialViewportFitValueHint: 'cover'`, `style: 'DARK'`, `hidden: false`, `animation: 'NONE'`). При изменении `appId` нужно синхронно обновить `android/app/build.gradle` (`namespace`/`applicationId`), `MainActivity` package и README.
- **`src/lib/platform.ts`:** `isNativePlatform(): boolean` — единая проверка native-режима (сначала `window.Capacitor.isNativePlatform()`, затем `window.androidBridge`). Используется в `pwaClient` и `PwaInstallButton`; при добавлении native-функций переиспользовать её.
- **`src/lib/navigationHistory.ts`:** `NavigationState`, `INITIAL_NAVIGATION_STATE`, `navigateTo(state, section)`, `goBack(state) → { state, handled }`. Чистые функции без React; можно расширять для вложенной навигации (например, закрытие экрана урока по «Назад»).
- **`src/native/nativeBridge.ts`:** `registerNativeBackButton(onBack: () => boolean): () => void` — в native регистрирует `@capacitor/app` `backButton`, при `onBack() === false` вызывает `App.exitApp()`, возвращает cleanup; ошибки плагина подавляются. **`src/native/useNativeBackButton.ts`:** хук `useNativeBackButton(onBack)`; `App.tsx` передаёт обработчик на основе `goBack`.
- **`src/App.tsx`:** состояние навигации теперь `NavigationState` (`activeSection` + `history`), `navigationRef` синхронизируется только в `commitNavigation` (вызывается из `navigate` и обработчика «Назад»). `AppShell` получает `onNavigate={navigate}`; переходы из круга/ладов также используют `navigate`.
- **`e2e/pwa.spec.ts`:** новый тест `skips the service worker and install button in the Capacitor native runtime` использует `page.addInitScript` с `window.androidBridge = {}`; при добавлении новых native-веток стоит расширять этот сценарий. В тесте manifest дополнительно проверяется `viewport-fit=cover`.

### Android-сборка и ограничения

- **Повторная сборка APK:** `npm run build` → `npx cap sync android` → `cd android; .\gradlew.bat assembleDebug`. Нужны `JAVA_HOME` (JDK 21) и `android/local.properties` с `sdk.dir` (не коммитится) либо `ANDROID_HOME`/`ANDROID_SDK_ROOT`; SDK должен содержать `platforms/android-37.0` и `build-tools/37.0.0`. SHA-256 debug APK меняется при пересборке (меняются web-ассеты, timestamps, debug-подпись) — в отчёте этапа 7 нужно заново зафиксировать актуальные путь/размер/SHA-256.
- **APK не коммитится:** `android/app/build/**` и `assets/public/**` игнорируются `android/.gitignore`; `android/local.properties`, `*.keystore`, `*.jks`, `keystore.properties` — корневым `.gitignore`. Не добавлять их в git.
- **Разрешения:** в APK только `INTERNET` (обосновано в разделе 6) и `ru.guitarcircle.app.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` (AndroidX, сигнатурное). При добавлении плагинов проверять merged manifest на новые разрешения.
- **Покрытие:** `src/lib/platform.ts` — 85,71% statements / 75% branches (не покрыта SSR-ветка `typeof window === 'undefined'`, недостижимая в jsdom, как существующая ветка `storage.ts:79`); `nativeBridge.ts` — 87,5% functions (не покрыта защитная ветка `exitApp().catch` при отклонённом промисе). Это выше порога 80% для затронутого кода; при желании можно добавить тесты на эти защитные ветки.
- **Риск непроверенного рантайма:** без smoke-теста на Android остаётся риск, что конкретная версия System WebView на устройстве поведёт себя иначе (локальный `https://localhost`, safe-area, звук Web Audio, splash). На этапе 7 стоит выполнить smoke-тест на устройстве/эмуляторе, если он появится в окружении.
- **Dev-цепочка `npm audit`:** 9 advisories (4 moderate + 5 high) в `vite-plugin-pwa`/`@capacitor/cli` транзитивных dev-пакетах; не рантайм APK/PWA. На этапе 7 проверить аккуратное обновление или зафиксировать принятие риска.

## 9. Доработка по замечаниям (заполняется при возврате этапа)

- **Дата:** —
- **Замечания оркестратора:** —
- **Что исправлено:** —
- **Проверки после доработки:** —
