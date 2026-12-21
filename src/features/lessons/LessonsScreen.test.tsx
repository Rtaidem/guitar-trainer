import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { LESSONS, type LessonId } from '../../content';
import { LessonsScreen } from './LessonsScreen';

function renderLessons(initialCompleted: readonly LessonId[] = []) {
  const onToggleLessonCompleted = vi.fn();

  function Harness() {
    const [completed, setCompleted] = useState<readonly LessonId[]>(
      initialCompleted,
    );
    return (
      <LessonsScreen
        completedLessonIds={completed}
        onToggleLessonCompleted={(lessonId, isCompleted) => {
          onToggleLessonCompleted(lessonId, isCompleted);
          setCompleted((current) =>
            isCompleted
              ? [...current, lessonId]
              : current.filter((id) => id !== lessonId),
          );
        }}
      />
    );
  }

  render(<Harness />);
  return { onToggleLessonCompleted };
}

describe('LessonsScreen', () => {
  it('lists all eight lessons in order with progress summary', () => {
    renderLessons();

    expect(
      screen.getByRole('heading', { level: 1, name: 'Как играть' }),
    ).toBeInTheDocument();

    const list = screen.getByRole('list', { name: 'Уроки' });
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(8);

    const sorted = [...LESSONS].sort((a, b) => a.order - b.order);
    items.forEach((item, index) => {
      expect(item).toHaveTextContent(`Урок ${sorted[index].order}`);
      expect(item).toHaveTextContent(sorted[index].title);
    });

    const progress = screen.getByRole('progressbar', {
      name: 'Пройдено уроков',
    });
    expect(progress).toHaveAttribute('max', '8');
    expect(progress).toHaveAttribute('value', '0');
    expect(screen.getByText('Пройдено 0 из 8')).toBeInTheDocument();
  });

  it('opens a lesson and shows its full structure', () => {
    renderLessons();

    fireEvent.click(
      screen.getByRole('button', {
        name: /Зачем нужен кварто-квинтовый круг/,
      }),
    );

    const lesson = LESSONS.find((item) => item.id === 'why-circle');
    expect(lesson).toBeDefined();
    if (!lesson) {
      return;
    }

    expect(
      screen.getByRole('heading', { level: 2, name: lesson.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(lesson.goal)).toBeInTheDocument();
    expect(screen.getByText(lesson.explanation)).toBeInTheDocument();
    expect(screen.getByText(lesson.rule)).toBeInTheDocument();
    expect(screen.getByText(lesson.circleExample)).toBeInTheDocument();

    const exercises = screen.getByRole('region', { name: 'Задания' });
    expect(within(exercises).getAllByRole('article')).toHaveLength(2);
    expect(within(exercises).getByText(lesson.exercises[0].prompt)).toBeInTheDocument();
    expect(within(exercises).getByText(lesson.exercises[1].prompt)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'К списку уроков' }),
    );
    expect(
      screen.getByRole('heading', { level: 1, name: 'Как играть' }),
    ).toBeInTheDocument();
  });

  it('shows and hides each exercise answer independently', () => {
    renderLessons();

    fireEvent.click(
      screen.getByRole('button', {
        name: /Зачем нужен кварто-квинтовый круг/,
      }),
    );

    const lesson = LESSONS.find((item) => item.id === 'why-circle');
    if (!lesson) {
      throw new Error('Lesson why-circle is missing');
    }
    const [first, second] = lesson.exercises;

    const firstCard = screen.getByRole('article', { name: 'Задание 1' });
    const secondCard = screen.getByRole('article', { name: 'Задание 2' });

    expect(within(firstCard).queryByText(first.answer)).not.toBeInTheDocument();
    expect(
      within(firstCard).queryByText(first.explanation),
    ).not.toBeInTheDocument();
    expect(within(secondCard).queryByText(second.answer)).not.toBeInTheDocument();

    fireEvent.click(
      within(firstCard).getByRole('button', { name: 'Показать ответ' }),
    );

    expect(within(firstCard).getByText(first.answer)).toBeInTheDocument();
    expect(within(firstCard).getByText(first.explanation)).toBeInTheDocument();
    expect(within(firstCard).getByRole('button', { name: 'Скрыть ответ' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(within(secondCard).queryByText(second.answer)).not.toBeInTheDocument();
    expect(
      within(secondCard).getByRole('button', { name: 'Показать ответ' }),
    ).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(within(firstCard).getByRole('button', { name: 'Скрыть ответ' }));
    expect(within(firstCard).queryByText(first.answer)).not.toBeInTheDocument();
  });

  it('marks a lesson completed and can undo the mark', () => {
    const { onToggleLessonCompleted } = renderLessons();

    fireEvent.click(
      screen.getByRole('button', {
        name: /Зачем нужен кварто-квинтовый круг/,
      }),
    );

    const toggle = screen.getByRole('button', {
      name: 'Отметить урок пройденным',
    });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(toggle);
    expect(onToggleLessonCompleted).toHaveBeenLastCalledWith('why-circle', true);

    const completedToggle = screen.getByRole('button', { name: 'Урок пройден' });
    expect(completedToggle).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(completedToggle);
    expect(onToggleLessonCompleted).toHaveBeenLastCalledWith('why-circle', false);

    fireEvent.click(
      screen.getByRole('button', { name: 'Отметить урок пройденным' }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'К списку уроков' }),
    );

    expect(screen.getByText('Пройдено 1 из 8')).toBeInTheDocument();
    expect(
      screen.getByRole('progressbar', { name: 'Пройдено уроков' }),
    ).toHaveAttribute('value', '1');
    const firstLessonCard = screen.getByRole('button', {
      name: /Зачем нужен кварто-квинтовый круг/,
    });
    expect(firstLessonCard).toHaveTextContent('Пройдено');
  });

  it('restores previously saved progress from props', () => {
    renderLessons(['why-circle', 'ii-v-i']);

    expect(screen.getByText('Пройдено 2 из 8')).toBeInTheDocument();
    expect(
      screen.getByRole('progressbar', { name: 'Пройдено уроков' }),
    ).toHaveAttribute('value', '2');

    const firstLessonCard = screen.getByRole('button', {
      name: /Зачем нужен кварто-квинтовый круг/,
    });
    expect(firstLessonCard).toHaveTextContent('Пройдено');
    const secondLessonCard = screen.getByRole('button', {
      name: /Почему порядок именно такой/,
    });
    expect(secondLessonCard).toHaveTextContent('Не пройден');
    const fifthLessonCard = screen.getByRole('button', {
      name: /Оборот ii–V–I/,
    });
    expect(fifthLessonCard).toHaveTextContent('Пройдено');
  });
});
