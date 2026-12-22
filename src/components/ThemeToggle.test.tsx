import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ThemeToggle } from './ThemeToggle';

describe('ThemeToggle', () => {
  it('offers to switch to the light theme while dark is active', () => {
    const onToggle = vi.fn();
    render(<ThemeToggle theme="dark" onToggle={onToggle} />);

    const button = screen.getByRole('button', {
      name: 'Включить светлую тему',
    });
    expect(button).toHaveTextContent('Светлая');
    expect(button).toHaveAttribute('title', 'Включить светлую тему');
    expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');

    fireEvent.click(button);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('offers to switch to the dark theme while light is active', () => {
    const onToggle = vi.fn();
    render(<ThemeToggle theme="light" onToggle={onToggle} />);

    const button = screen.getByRole('button', {
      name: 'Включить тёмную тему',
    });
    expect(button).toHaveTextContent('Тёмная');
    expect(button).toHaveAttribute('title', 'Включить тёмную тему');

    fireEvent.click(button);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });
});
