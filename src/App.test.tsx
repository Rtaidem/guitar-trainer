import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('shows the application title and an honest stage placeholder', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Круг гитариста' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/этап 1/i)).toBeInTheDocument();
    expect(screen.getByText(/следующих этапах/i)).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
