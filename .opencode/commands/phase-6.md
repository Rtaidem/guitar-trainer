---
description: "Этап 6 — Android-приложение и APK (Capacitor)"
---

Ты — агент реализации проекта «Круг гитариста» (C:\Users\Admin\guitar-circle).
Прочитай `AGENTS.md`, `docs/SPEC.md`, `docs/PLAN.md` (этап 6), `docs/PROGRESS.md`, `docs/reports/TEMPLATE.md` и отчёты этапов 1–5.
Загрузи и соблюдай навыки `tdd-workflow` и `verification-loop`.

Выполни только этап 6 «Android-приложение и APK» по `docs/PLAN.md`: подключи Capacitor (`appId: ru.guitarcircle.app`, `appName: «Круг гитариста»`, `webDir: dist`), добавь Android-платформу, настрой иконку/splash и поведение native-режима (без PWA-установки и регистрации service worker), проверь разрешения, собери debug APK через Gradle и запиши путь, размер и SHA-256. Android SDK лежит в `C:\Users\Admin\AppData\Local\Android\Sdk` (переменные `ANDROID_HOME`/`ANDROID_SDK_ROOT` не заданы — используй `android/local.properties`, файл не коммить). Если доступен эмулятор или устройство — выполни smoke-тест; если нет — честно укажи это. Публикация в Google Play и release-подпись без ключей не входят в этап. Не начинай следующие этапы. Не редактируй `docs/SPEC.md`, `docs/PLAN.md` и `docs/PROGRESS.md`.

Проведи проверки из ворот этапа, создай отчёт `docs/reports/phase-6-android-apk.md` по шаблону и сделай локальный коммит этапа (без push).

В финальном ответе: что сделано, команды и результаты проверок, путь к APK и SHA-256, что не проверено и почему, хеш коммита.
