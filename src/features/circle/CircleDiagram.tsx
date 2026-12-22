import { useRef, type KeyboardEvent, type ReactElement } from 'react';
import {
  formatNote,
  type CircleChordBadge,
  type CircleEntry,
  type KeyQuality,
} from '../../domain/music';

const SIZE = 400;
const CENTER = SIZE / 2;
const OUTER_RADIUS = 196;
const OUTER_INNER_RADIUS = 136;
const INNER_OUTER_RADIUS = 128;
const INNER_RADIUS = 66;
const SECTOR_SPAN = 30;
const GAP = 0.9;
const OUTER_BADGE_RADIUS = 181;
const OUTER_LABEL_RADIUS = 158;
const INNER_BADGE_RADIUS = 114;
const INNER_LABEL_RADIUS = 91;
const CENTER_RADIUS = 58;

export interface CircleDiagramProps {
  readonly entries: readonly CircleEntry[];
  readonly selectedIndex: number;
  readonly selectedQuality: KeyQuality;
  readonly badges: readonly CircleChordBadge[];
  readonly onSelect: (index: number, quality: KeyQuality) => void;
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

function sliceKey(index: number, quality: KeyQuality): string {
  return `${index}:${quality}`;
}

function badgeMapKey(index: number, quality: KeyQuality): string {
  return `${index}:${quality}`;
}

function sliceAriaLabel(
  entry: CircleEntry,
  quality: KeyQuality,
  badge: CircleChordBadge | undefined,
): string {
  const degree = badge ? `, ступень ${badge.degree} (${badge.chordName})` : '';
  if (quality === 'major') {
    return `${entry.majorName} мажор, параллельный минор ${entry.relativeMinorName}${degree}`;
  }
  return `${formatNote(entry.relativeMinor)} минор (${entry.relativeMinorName}), параллельный мажор ${entry.majorName}${degree}`;
}

function badgeWidth(label: string): number {
  return Math.max(24, label.length * 7.4 + 12);
}

function renderBadge(
  badge: CircleChordBadge,
  radius: number,
  centerAngle: number,
  ring: KeyQuality,
): ReactElement {
  const [x, y] = polar(radius, centerAngle);
  const width = badgeWidth(badge.degree);
  const height = 17;

  return (
    <g
      className={`circle-badge circle-badge--${ring}`}
      data-degree={badge.degree}
      aria-hidden="true"
    >
      <rect
        x={x - width / 2}
        y={y - height / 2}
        width={width}
        height={height}
        rx={height / 2}
      />
      <text
        x={x}
        y={y}
        textAnchor="middle"
        dominantBaseline="central"
      >
        {badge.degree}
      </text>
    </g>
  );
}

export function CircleDiagram({
  entries,
  selectedIndex,
  selectedQuality,
  badges,
  onSelect,
}: CircleDiagramProps) {
  const sliceRefs = useRef(new Map<string, SVGGElement>());
  const badgesBySlice = new Map(
    badges.map((badge) => [
      badgeMapKey(badge.slotIndex, badge.quality),
      badge,
    ]),
  );
  const selectedEntry = entries[selectedIndex];
  const selectedKeyName =
    selectedQuality === 'major'
      ? selectedEntry.majorName
      : selectedEntry.relativeMinorName;
  const selectedQualityLabel =
    selectedQuality === 'major' ? 'мажор' : 'минор';

  const handleKeyDown = (
    index: number,
    quality: KeyQuality,
    event: KeyboardEvent<SVGGElement>,
  ): void => {
    let nextIndex = index;
    let nextQuality = quality;

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      if (event.key === 'ArrowDown') {
        if (quality === 'minor') {
          return;
        }
        nextQuality = 'minor';
      } else {
        nextIndex = (index + 1) % entries.length;
      }
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      if (event.key === 'ArrowUp') {
        if (quality === 'major') {
          return;
        }
        nextQuality = 'major';
      } else {
        nextIndex = (index - 1 + entries.length) % entries.length;
      }
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = entries.length - 1;
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(index, quality);
      return;
    } else {
      return;
    }

    event.preventDefault();
    onSelect(nextIndex, nextQuality);
    sliceRefs.current
      .get(sliceKey(nextIndex, nextQuality))
      ?.focus();
  };

  const renderSlice = (
    entry: CircleEntry,
    index: number,
    quality: KeyQuality,
    centerAngle: number,
    startAngle: number,
    endAngle: number,
  ): React.JSX.Element => {
    const selected = index === selectedIndex && quality === selectedQuality;
    const badge = badgesBySlice.get(badgeMapKey(index, quality));
    const isMajor = quality === 'major';
    const sliceClass = [
      'circle-key',
      `circle-key--${quality}`,
      selected ? 'circle-key--selected' : '',
      badge ? 'circle-key--diatonic' : 'circle-key--outside',
    ]
      .filter(Boolean)
      .join(' ');
    const [labelX, labelY] = polar(
      isMajor ? OUTER_LABEL_RADIUS : INNER_LABEL_RADIUS,
      centerAngle,
    );

    return (
      <g
        key={sliceKey(index, quality)}
        ref={(element) => {
          if (element) {
            sliceRefs.current.set(sliceKey(index, quality), element);
          } else {
            sliceRefs.current.delete(sliceKey(index, quality));
          }
        }}
        className={sliceClass}
        role="button"
        tabIndex={selected ? 0 : -1}
        aria-pressed={selected}
        aria-label={sliceAriaLabel(entry, quality, badge)}
        data-key={sliceKey(index, quality)}
        onClick={() => onSelect(index, quality)}
        onKeyDown={(event) => handleKeyDown(index, quality, event)}
      >
        <path
          className={`circle-slice circle-slice--${quality}`}
          d={ringSectorPath(
            isMajor ? OUTER_INNER_RADIUS : INNER_RADIUS,
            isMajor ? OUTER_RADIUS : INNER_OUTER_RADIUS,
            startAngle,
            endAngle,
          )}
        />
        {badge
          ? renderBadge(
              badge,
              isMajor ? OUTER_BADGE_RADIUS : INNER_BADGE_RADIUS,
              centerAngle,
              quality,
            )
          : null}
        <text
          className={`circle-label circle-label--${quality}`}
          x={labelX}
          y={labelY}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {isMajor ? entry.majorName : entry.relativeMinorName}
        </text>
      </g>
    );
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

        return (
          <g key={entry.index} className="circle-sector">
            {renderSlice(
              entry,
              index,
              'major',
              centerAngle,
              startAngle,
              endAngle,
            )}
            {renderSlice(
              entry,
              index,
              'minor',
              centerAngle,
              startAngle,
              endAngle,
            )}
          </g>
        );
      })}
      <g className="circle-center" aria-hidden="true">
        <circle cx={CENTER} cy={CENTER} r={CENTER_RADIUS} />
        <text
          className="circle-center__key"
          x={CENTER}
          y={CENTER - 7}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {selectedKeyName}
        </text>
        <text
          className="circle-center__quality"
          x={CENTER}
          y={CENTER + 17}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {selectedQualityLabel}
        </text>
      </g>
    </svg>
  );
}
