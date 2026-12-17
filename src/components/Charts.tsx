import React, { useState } from 'react';
import { formatCurrency } from '../utils/tradingEngine';

export interface ChartPoint {
  label: string;
  value: number;
  secondary?: number;
}

interface AreaChartProps {
  data: ChartPoint[];
  height?: number;
  accentColor?: string;
  valuePrefix?: string;
  tightBounds?: boolean;
  ariaLabel: string;
}

function formatAxisValue(val: number, tightBounds: boolean, prefix: string): string {
  if (tightBounds) {
    if (Math.abs(val) < 10) return `${prefix}${val.toFixed(4)}`;
    if (Math.abs(val) < 1000) return `${prefix}${val.toFixed(2)}`;
    if (Math.abs(val) >= 10000) return `${prefix}${(val / 1000).toFixed(1)}k`;
    return `${prefix}${val.toFixed(0)}`;
  }
  if (val >= 1000) return `${prefix}${(val / 1000).toFixed(1)}k`;
  return `${prefix}${val.toFixed(0)}`;
}

function formatTooltipValue(val: number, tightBounds: boolean, prefix: string): string {
  if (!tightBounds) return formatCurrency(val);
  if (Math.abs(val) < 10) return `${prefix}${val.toFixed(4)}`;
  return `${prefix}${val.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export const AreaSparkChart: React.FC<AreaChartProps> = ({
  data,
  height = 220,
  accentColor = '#3B82F6',
  valuePrefix = '$',
  tightBounds = false,
  ariaLabel,
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-slate-500">
        No chart data available yet.
      </div>
    );
  }

  const width = 640;
  const padLeft = tightBounds ? 62 : 52;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 30;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const values = data.map((d) => d.value);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const rawSpan = rawMax - rawMin;

  const minVal = tightBounds
    ? rawMin - Math.max(rawSpan * 0.25, rawMin * 0.001 || 0.001)
    : Math.min(0, rawMin);
  const maxVal = tightBounds
    ? rawMax + Math.max(rawSpan * 0.25, rawMax * 0.001 || 0.001)
    : Math.max(10, rawMax) * 1.12;
  const range = Math.max(0.0001, maxVal - minVal);

  const points = data.map((d, idx) => {
    const x =
      data.length === 1
        ? padLeft + innerW / 2
        : padLeft + (idx / (data.length - 1)) * innerW;
    const y = padTop + innerH - ((d.value - minVal) / range) * innerH;
    return { x, y, ...d };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(
    padTop + innerH
  ).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} Z`;

  const gridTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
    const val = minVal + range * ratio;
    const y = padTop + innerH - ratio * innerH;
    return { val, y };
  });

  const activePoint = hoverIdx !== null ? points[hoverIdx] : null;
  const gradId = `areaGrad-${ariaLabel.replace(/[^a-zA-Z0-9]/g, '')}`;

  return (
    <div className="relative w-full select-none">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full overflow-visible"
        role="img"
        aria-label={ariaLabel}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.28" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {gridTicks.map((tick, idx) => (
          <g key={idx}>
            <line
              x1={padLeft}
              y1={tick.y}
              x2={width - padRight}
              y2={tick.y}
              stroke="rgba(148, 163, 184, 0.12)"
              strokeDasharray="3 3"
            />
            <text
              x={padLeft - 8}
              y={tick.y + 4}
              textAnchor="end"
              className="fill-slate-500 text-[10px] font-mono tabular-nums"
            >
              {formatAxisValue(tick.val, tightBounds, valuePrefix)}
            </text>
          </g>
        ))}

        <path d={areaPath} fill={`url(#${gradId})`} />
        <path
          d={linePath}
          fill="none"
          stroke={accentColor}
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((pt, idx) => (
          <g key={pt.label + idx}>
            <text
              x={pt.x}
              y={height - 8}
              textAnchor="middle"
              className="fill-slate-500 text-[10px]"
            >
              {pt.label}
            </text>
            <circle
              cx={pt.x}
              cy={pt.y}
              r={hoverIdx === idx ? 5 : 3}
              fill={hoverIdx === idx ? '#F8FAFC' : accentColor}
              stroke={accentColor}
              strokeWidth="2"
            />
            <rect
              x={pt.x - innerW / Math.max(2, data.length * 2)}
              y={padTop}
              width={innerW / Math.max(1, data.length)}
              height={innerH}
              fill="transparent"
              className="cursor-crosshair"
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
            />
          </g>
        ))}

        {activePoint && (
          <g>
            <line
              x1={activePoint.x}
              y1={padTop}
              x2={activePoint.x}
              y2={padTop + innerH}
              stroke="rgba(148, 163, 184, 0.35)"
              strokeDasharray="2 2"
            />
          </g>
        )}
      </svg>

      {activePoint && (
        <div
          className="pointer-events-none absolute top-2 right-3 rounded-md border border-slate-700 bg-slate-900/95 px-3 py-1.5 text-xs shadow-lg"
        >
          <span className="text-slate-400">{activePoint.label}: </span>
          <span className="font-mono font-semibold text-slate-100 tabular-nums">
            {formatTooltipValue(activePoint.value, tightBounds, valuePrefix)}
          </span>
        </div>
      )}
    </div>
  );
};

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

interface AllocationDonutProps {
  slices: DonutSlice[];
  centerLabel: string;
  centerValue: string;
}

export const AllocationDonut: React.FC<AllocationDonutProps> = ({
  slices,
  centerLabel,
  centerValue,
}) => {
  const nonZero = slices.filter((s) => s.value > 0);
  const total = nonZero.reduce((sum, s) => sum + s.value, 0);

  const radius = 56;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative h-36 w-36 shrink-0">
        <svg viewBox="0 0 144 144" className="h-full w-full -rotate-90">
          <circle
            cx="72"
            cy="72"
            r={radius}
            fill="none"
            stroke="rgba(148, 163, 184, 0.14)"
            strokeWidth={strokeWidth}
          />
          {total > 0 &&
            nonZero.map((slice) => {
              const fraction = slice.value / total;
              const dashLength = fraction * circumference;
              const dashOffset = -cumulativeOffset;
              cumulativeOffset += dashLength;
              return (
                <circle
                  key={slice.label}
                  cx="72"
                  cy="72"
                  r={radius}
                  fill="none"
                  stroke={slice.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${dashLength} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="butt"
                />
              );
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] text-slate-400">{centerLabel}</span>
          <span className="font-mono text-base font-semibold text-slate-100 tabular-nums">
            {centerValue}
          </span>
        </div>
      </div>

      <div className="flex w-full flex-col gap-2.5">
        {slices.map((slice) => {
          const pct = total > 0 ? ((slice.value / total) * 100).toFixed(1) : '0.0';
          return (
            <div key={slice.label} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <span
                  className="h-2.5 w-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: slice.color }}
                />
                <span>{slice.label}</span>
              </div>
              <div className="font-mono text-slate-200 tabular-nums">
                {formatCurrency(slice.value)}{' '}
                <span className="text-slate-500">({pct}%)</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
