import { useLayoutEffect, useState } from 'react';
import {
  GUIDE_CHAPTERS,
  type GuideBlock,
  type GuideChapterId,
} from '../../content';
import { Button } from '../../components/ui/Button';
import { scrollToTop } from '../../lib/scrollToTop';

const ORDERED_CHAPTERS = [...GUIDE_CHAPTERS].sort(
  (left, right) => left.order - right.order,
);

export function GuideScreen({
  hideHeading = false,
}: {
  readonly hideHeading?: boolean;
} = {}) {
  const [activeChapterId, setActiveChapterId] =
    useState<GuideChapterId | null>(null);

  useLayoutEffect(() => {
    scrollToTop();
  }, [activeChapterId]);

  const activeIndex = activeChapterId
    ? ORDERED_CHAPTERS.findIndex((chapter) => chapter.id === activeChapterId)
    : -1;
  const activeChapter =
    activeIndex >= 0 ? ORDERED_CHAPTERS[activeIndex] : undefined;

  if (activeChapter) {
    const previousChapter =
      activeIndex > 0 ? ORDERED_CHAPTERS[activeIndex - 1] : undefined;
    const nextChapter =
      activeIndex < ORDERED_CHAPTERS.length - 1
        ? ORDERED_CHAPTERS[activeIndex + 1]
        : undefined;

    return (
      <div className="screen guide-screen">
        <div className="screen-header guide-article-header">
          <Button variant="ghost" onClick={() => setActiveChapterId(null)}>
            К списку глав
          </Button>
          <p className="eyebrow">
            Глава {activeChapter.order} из {ORDERED_CHAPTERS.length}
          </p>
          {hideHeading ? null : <h1>Как играть</h1>}
          <h2 className="guide-title" id="guide-chapter-title">
            {activeChapter.title}
          </h2>
          <p className="lead guide-summary">{activeChapter.summary}</p>
        </div>

        <article
          className="guide-article"
          aria-labelledby="guide-chapter-title"
        >
          {activeChapter.blocks.map((block, index) => (
            <GuideBlockView key={index} block={block} />
          ))}
        </article>

        <nav className="guide-pager" aria-label="Навигация по главам">
          {previousChapter ? (
            <Button
              onClick={() => setActiveChapterId(previousChapter.id)}
              aria-label={`Предыдущая глава: ${previousChapter.title}`}
            >
              ← {previousChapter.title}
            </Button>
          ) : (
            <span aria-hidden="true" />
          )}
          {nextChapter ? (
            <Button
              variant="primary"
              onClick={() => setActiveChapterId(nextChapter.id)}
              aria-label={`Следующая глава: ${nextChapter.title}`}
            >
              {nextChapter.title} →
            </Button>
          ) : (
            <span aria-hidden="true" />
          )}
        </nav>
      </div>
    );
  }

  return (
    <div className="screen guide-screen">
      <div className="screen-header">
        <p className="eyebrow">Теория и применение</p>
        {hideHeading ? null : <h1>Как играть</h1>}
        <p className="lead">
          Восемь глав о кварто-квинтовом круге, ладах и их применении на
          гитаре — простыми словами, с примерами и таблицами. Читайте подряд
          или открывайте нужную тему.
        </p>
      </div>

      <ol className="guide-card-list" aria-label="Главы">
        {ORDERED_CHAPTERS.map((chapter) => (
          <li key={chapter.id}>
            <button
              type="button"
              className="guide-card"
              onClick={() => setActiveChapterId(chapter.id)}
            >
              <span className="guide-card__order">
                Глава {chapter.order}
              </span>
              <span className="guide-card__title">{chapter.title}</span>
              <span className="guide-card__summary">{chapter.summary}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

interface GuideBlockViewProps {
  readonly block: GuideBlock;
}

function GuideBlockView({ block }: GuideBlockViewProps) {
  if (block.type === 'paragraph') {
    return <p className="guide-paragraph">{block.text}</p>;
  }

  if (block.type === 'list') {
    const items = block.items.map((item, index) => (
      <li key={index}>{item}</li>
    ));
    return block.ordered ? (
      <ol className="guide-list-block">{items}</ol>
    ) : (
      <ul className="guide-list-block">{items}</ul>
    );
  }

  if (block.type === 'callout') {
    return (
      <aside className="guide-callout" aria-label={block.title}>
        <h3>{block.title}</h3>
        <p>{block.text}</p>
      </aside>
    );
  }

  if (block.type === 'example') {
    return (
      <div className="guide-example">
        <h3>{block.title}</h3>
        <p>{block.text}</p>
      </div>
    );
  }

  return (
    <div className="guide-table-block">
      <p className="guide-table-hint" aria-hidden="true">
        Таблицу можно прокрутить по горизонтали.
      </p>
      <div
        className="guide-table-wrap"
        role="region"
        aria-label={block.caption}
        tabIndex={0}
      >
        <table className="guide-table">
          <caption>{block.caption}</caption>
          <thead>
            <tr>
              {block.columns.map((column) => (
                <th key={column} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, cellIndex) =>
                  cellIndex === 0 ? (
                    <th key={cellIndex} scope="row">
                      {cell}
                    </th>
                  ) : (
                    <td key={cellIndex}>{cell}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
