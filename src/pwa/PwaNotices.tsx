import { Button } from '../components/ui/Button';

export interface PwaNoticesProps {
  readonly needRefresh: boolean;
  readonly offlineReady: boolean;
  readonly onUpdate: () => void;
  readonly onDismissRefresh: () => void;
  readonly onDismissOffline: () => void;
}

export function PwaNotices({
  needRefresh,
  offlineReady,
  onUpdate,
  onDismissRefresh,
  onDismissOffline,
}: PwaNoticesProps) {
  if (!needRefresh && !offlineReady) {
    return null;
  }

  return (
    <div className="pwa-notices">
      {needRefresh ? (
        <section
          className="pwa-notice"
          role="status"
          aria-label="Обновление приложения"
        >
          <p className="pwa-notice__text">
            Доступна новая версия приложения. Обновите, когда будет удобно:
            текущая сессия не закроется сама.
          </p>
          <div className="pwa-notice__actions">
            <Button variant="primary" onClick={onUpdate}>
              Обновить сейчас
            </Button>
            <Button variant="secondary" onClick={onDismissRefresh}>
              Позже
            </Button>
          </div>
        </section>
      ) : null}
      {offlineReady ? (
        <section
          className="pwa-notice"
          role="status"
          aria-label="Офлайн-режим"
        >
          <p className="pwa-notice__text">
            Приложение готово к работе офлайн.
          </p>
          <div className="pwa-notice__actions">
            <Button variant="secondary" onClick={onDismissOffline}>
              Понятно
            </Button>
          </div>
        </section>
      ) : null}
    </div>
  );
}
