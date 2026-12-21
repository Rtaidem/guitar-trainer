import { useState } from 'react';
import { LESSONS, type Lesson, type LessonId } from '../../content';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

export interface LessonsScreenProps {
  readonly completedLessonIds: readonly LessonId[];
  readonly onToggleLessonCompleted: (
    lessonId: LessonId,
    completed: boolean,
  ) => void;
}

const ORDERED_LESSONS = [...LESSONS].sort((a, b) => a.order - b.order);

export function LessonsScreen({
  completedLessonIds,
  onToggleLessonCompleted,
}: LessonsScreenProps) {
  const [activeLessonId, setActiveLessonId] = useState<LessonId | null>(null);
  const [revealedAnswers, setRevealedAnswers] = useState<ReadonlySet<string>>(
    () => new Set(),
  );

  const completedSet = new Set(completedLessonIds);
  const completedCount = ORDERED_LESSONS.filter((lesson) =>
    completedSet.has(lesson.id),
  ).length;
  const activeLesson = activeLessonId
    ? ORDERED_LESSONS.find((lesson) => lesson.id === activeLessonId)
    : undefined;

  const openLesson = (lessonId: LessonId): void => {
    setActiveLessonId(lessonId);
    setRevealedAnswers(new Set());
  };

  const closeLesson = (): void => {
    setActiveLessonId(null);
    setRevealedAnswers(new Set());
  };

  const toggleAnswer = (exerciseId: string): void => {
    setRevealedAnswers((current) => {
      const next = new Set(current);
      if (next.has(exerciseId)) {
        next.delete(exerciseId);
      } else {
        next.add(exerciseId);
      }
      return next;
    });
  };

  if (activeLesson) {
    const isCompleted = completedSet.has(activeLesson.id);
    return (
      <div className="screen lessons-screen">
        <div className="screen-header">
          <Button variant="ghost" onClick={closeLesson}>
            К списку уроков
          </Button>
          <p className="eyebrow">
            Урок {activeLesson.order} из {ORDERED_LESSONS.length}
          </p>
          <h1>Как играть</h1>
          <h2 className="lesson-title">{activeLesson.title}</h2>
        </div>

        <div className="lesson-blocks">
          <LessonBlock title="Зачем это нужно" text={activeLesson.goal} />
          <LessonBlock title="Объяснение" text={activeLesson.explanation} />
          <LessonBlock title="Правило" text={activeLesson.rule} highlight />
          <LessonBlock title="Пример на круге" text={activeLesson.circleExample} />
        </div>

        <section className="exercises" aria-label="Задания">
          <h3>Практика</h3>
          <ul className="exercise-list">
            {activeLesson.exercises.map((exercise, index) => {
              const revealed = revealedAnswers.has(exercise.id);
              const headingId = `exercise-${activeLesson.id}-${exercise.id}-heading`;
              const answerId = `answer-${activeLesson.id}-${exercise.id}`;
              return (
                <li key={exercise.id}>
                  <article
                    className="card exercise-card"
                    aria-labelledby={headingId}
                  >
                    <h4 id={headingId}>Задание {index + 1}</h4>
                    <p>{exercise.prompt}</p>
                    <Button
                      variant="secondary"
                      aria-expanded={revealed}
                      aria-controls={answerId}
                      onClick={() => toggleAnswer(exercise.id)}
                    >
                      {revealed ? 'Скрыть ответ' : 'Показать ответ'}
                    </Button>
                    {revealed ? (
                      <div className="exercise-answer" id={answerId}>
                        <p>
                          <strong>Ответ:</strong> {exercise.answer}
                        </p>
                        <p>
                          <strong>Пояснение:</strong> {exercise.explanation}
                        </p>
                      </div>
                    ) : null}
                  </article>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="lesson-footer">
          <Button
            variant={isCompleted ? 'secondary' : 'primary'}
            aria-pressed={isCompleted}
            onClick={() =>
              onToggleLessonCompleted(activeLesson.id, !isCompleted)
            }
          >
            {isCompleted ? 'Урок пройден' : 'Отметить урок пройденным'}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="screen lessons-screen">
      <div className="screen-header">
        <p className="eyebrow">Уроки по кругу</p>
        <h1>Как играть</h1>
        <p className="lead">
          Короткие уроки о том, как пользоваться кругом для поиска аккордов,
          построения прогрессий и перехода к ладам.
        </p>
      </div>

      <Card className="progress-card">
        <div className="progress-card__header">
          <h2>Ваш прогресс</h2>
          <p>Пройдено {completedCount} из {ORDERED_LESSONS.length}</p>
        </div>
        <progress
          max={ORDERED_LESSONS.length}
          value={completedCount}
          aria-label="Пройдено уроков"
        />
      </Card>

      <ul className="lesson-list" aria-label="Уроки">
        {ORDERED_LESSONS.map((lesson) => (
          <LessonListItem
            key={lesson.id}
            lesson={lesson}
            completed={completedSet.has(lesson.id)}
            onOpen={() => openLesson(lesson.id)}
          />
        ))}
      </ul>
    </div>
  );
}

interface LessonBlockProps {
  readonly title: string;
  readonly text: string;
  readonly highlight?: boolean;
}

function LessonBlock({ title, text, highlight = false }: LessonBlockProps) {
  return (
    <Card className={highlight ? 'lesson-block lesson-block--highlight' : 'lesson-block'}>
      <h3>{title}</h3>
      <p>{text}</p>
    </Card>
  );
}

interface LessonListItemProps {
  readonly lesson: Lesson;
  readonly completed: boolean;
  readonly onOpen: () => void;
}

function LessonListItem({ lesson, completed, onOpen }: LessonListItemProps) {
  return (
    <li>
      <button type="button" className="lesson-card" onClick={onOpen}>
        <span className="lesson-card__order">Урок {lesson.order}</span>
        <span className="lesson-card__title">{lesson.title}</span>
        <span
          className={
            completed
              ? 'lesson-card__status lesson-card__status--done'
              : 'lesson-card__status'
          }
        >
          {completed ? 'Пройдено' : 'Не пройден'}
        </span>
      </button>
    </li>
  );
}
