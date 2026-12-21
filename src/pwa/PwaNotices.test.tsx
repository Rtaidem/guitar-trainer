import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PwaNotices } from './PwaNotices';

describe('PwaNotices', () => {
  it('renders nothing when there are no notices', () => {
    const { container } = render(
      <PwaNotices
        needRefresh={false}
        offlineReady={false}
        onUpdate={vi.fn()}
        onDismissRefresh={vi.fn()}
        onDismissOffline={vi.fn()}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('shows the update banner without forcing a reload', () => {
    const onUpdate = vi.fn();
    const onDismissRefresh = vi.fn();
    render(
      <PwaNotices
        needRefresh
        offlineReady={false}
        onUpdate={onUpdate}
        onDismissRefresh={onDismissRefresh}
        onDismissOffline={vi.fn()}
      />,
    );

    const notice = screen.getByRole('status', { name: 'Обновление приложения' });
    expect(notice).toHaveTextContent(/Доступна новая версия приложения/);
    expect(notice).toHaveTextContent(/текущая сессия не закроется сама/);

    fireEvent.click(screen.getByRole('button', { name: 'Обновить сейчас' }));
    expect(onUpdate).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Позже' }));
    expect(onDismissRefresh).toHaveBeenCalledTimes(1);
  });

  it('shows the offline-ready banner and dismissal', () => {
    const onDismissOffline = vi.fn();
    render(
      <PwaNotices
        needRefresh={false}
        offlineReady
        onUpdate={vi.fn()}
        onDismissRefresh={vi.fn()}
        onDismissOffline={onDismissOffline}
      />,
    );

    const notice = screen.getByRole('status', { name: 'Офлайн-режим' });
    expect(notice).toHaveTextContent('Приложение готово к работе офлайн.');
    fireEvent.click(screen.getByRole('button', { name: 'Понятно' }));
    expect(onDismissOffline).toHaveBeenCalledTimes(1);
  });

  it('shows both banners together', () => {
    render(
      <PwaNotices
        needRefresh
        offlineReady
        onUpdate={vi.fn()}
        onDismissRefresh={vi.fn()}
        onDismissOffline={vi.fn()}
      />,
    );
    expect(screen.getAllByRole('status')).toHaveLength(2);
  });
});
