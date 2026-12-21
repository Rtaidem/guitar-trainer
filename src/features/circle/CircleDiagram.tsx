import { useRef, type KeyboardEvent } from 'react';
import type { CircleEntry } from '../../domain/music';

const SIZE = 400;
const CENTER = SIZE / 2;
const OUTER_RADIUS = 194;
const OUTER_INNER_RADIUS = 132;
const INNER_OUTER_RADIUS = 124;
const INNER_RADIUS = 70;
const SECTOR_SPAN = 30;
const GAP = 1.6;

export interface CircleDiagramProps {
  readonly entries: readonly CircleEntry[];
  readonly selectedIndex: number;
  readonly selectedMajor: string;
  readonly selectedMinor: string;
  readonly onSelect: (index: number) => void;
}

function polar(radius: number, angleDegrees: number): [number, number] {
  const radians = ((angleDegrees - 90) * Math.PI) / 180;
  return [
    CENTER + radius * Math.cos(radians),
    CENTER + radius * Math.sin(radians),
  ];
}

function ringSectorPath(
  innerRadius: number,
  outerRadius: number,
  startAngle: number,
  endAngle: number,
): string {
  const [outerStartX, outerStartY] = polar(outerRadius, startAngle);
  const [outerEndX, outerEndY] = polar(outerRadius, endAngle);
  const [innerEndX, innerEndY] = polar(innerRadius, endAngle);
  const [innerStartX, innerStartY] = polar(innerRadius, startAngle);

  return [
    `M ${outerStartX.toFixed(2)} ${outerStartY.toFixed(2)}`,
    `A ${outerRadius} ${outerRadius} 0 0 1 ${outerEndX.toFixed(2)} ${outerEndY.toFixed(2)}`,
    `L ${innerEndX.toFixed(2)} ${innerEndY.toFixed(2)}`,
    `A ${innerRadius} ${innerRadius} 0 0 0 ${innerStartX.toFixed(2)} ${innerStartY.toFixed(2)}`,
    'Z',
  ].join(' ');
}

export function CircleDiagram({
  entries,
  selectedIndex,
  selectedMajor,
  selectedMinor,
  onSelect,
}: CircleDiagramProps) {
  const sectorRefs = useRef<Array<SVGGElement | null>>([]);

  const handleKeyDown = (
    index: number,
    event: KeyboardEvent<SVGGElement>,
  ): void => {
    let nextIndex: number | null = null;

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % entries.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + entries.length) % entries.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = entries.length - 1;
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(index);
      return;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      onSelect(nextIndex);
      sectorRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <svg
      className="circle-diagram"
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      role="group"
      aria-label="Квинтовый круг"
    >
      {entries.map((entry, index) => {
        const centerAngle = index * SECTOR_SPAN;
        const startAngle = centerAngle - SECTOR_SPAN / 2 + GAP;
        const endAngle = centerAngle + SECTOR_SPAN / 2 - GAP;
        const selected = index === selectedIndex;
        const [outerLabelX, outerLabelY] = polar(OUTER_INNER_RADIUS + 30, centerAngle);
        const [innerLabelX, innerLabelY] = polar(
          (INNER_OUTER_RADIUS + INNER_RADIUS) / 2,
          centerAngle,
        );

        return (
          <g
            key={entry.index}
            ref={(element) => {
              sectorRefs.current[index] = element;
            }}
            className={
              selected
                ? 'circle-sector circle-sector--selected'
                : 'circle-sector'
            }
            role="button"
            tabIndex={selected ? 0 : -1}
            aria-pressed={selected}
            aria-label={`${entry.majorName} мажор, относительный минор ${entry.relativeMinorName}`}
            onClick={() => onSelect(index)}
            onKeyDown={(event) => handleKeyDown(index, event)}
          >
            <path
              className="circle-slice circle-slice--outer"
              d={ringSectorPath(
                OUTER_INNER_RADIUS,
                OUTER_RADIUS,
                startAngle,
                endAngle,
              )}
            />
            <path
              className="circle-slice circle-slice--inner"
              d={ringSectorPath(
                INNER_RADIUS,
                INNER_OUTER_RADIUS,
                startAngle,
                endAngle,
              )}
            />
            <text
              className="circle-label circle-label--major"
              x={outerLabelX}
              y={outerLabelY}
              textAnchor="middle"
              dominantBaseline="central"
            >
              {entry.majorName}
            </text>
            <text
              className="circle-label circle-label--minor"
              x={innerLabelX}
              y={innerLabelY}
              textAnchor="middle"
              dominantBaseline="central"
            >
              {entry.relativeMinorName}
            </text>
          </g>
        );
      })}
      <g className="circle-center" aria-hidden="true">
        <circle cx={CENTER} cy={CENTER} r={56} />
        <text
          className="circle-center__major"
          x={CENTER}
          y={CENTER - 8}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {selectedMajor}
        </text>
        <text
          className="circle-center__minor"
          x={CENTER}
          y={CENTER + 16}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {selectedMinor}
        </text>
      </g>
    </svg>
  );
}
