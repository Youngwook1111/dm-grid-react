import { useState } from "react";

import { createChartThemeStyle } from "./theme";
import type { DmLineChartProps } from "./types";

const VIEWBOX_WIDTH = 640;
const PADDING = 32;

type TooltipState = {
  label: string;
  value: number;
  x: number;
  y: number;
};

export function DmLineChart({
  data,
  height = 260,
  ariaLabel = "Line chart",
  showTooltip = true,
  showLegend = true,
  legendLabel,
  theme,
}: DmLineChartProps) {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const maxValue = Math.max(...data.map((datum) => datum.value), 0);
  const drawableWidth = VIEWBOX_WIDTH - PADDING * 2;
  const drawableHeight = height - PADDING * 2;
  const pointGap = data.length > 1 ? drawableWidth / (data.length - 1) : 0;
  const points = data.map((datum, index) => {
    const x = data.length > 1 ? PADDING + index * pointGap : VIEWBOX_WIDTH / 2;
    const y =
      maxValue > 0
        ? height - PADDING - (datum.value / maxValue) * drawableHeight
        : height - PADDING;

    return { ...datum, x, y };
  });
  const pathData = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");

  return (
    <svg
      className="dm-chart"
      role="img"
      aria-label={ariaLabel}
      style={createChartThemeStyle(theme)}
      viewBox={`0 0 ${VIEWBOX_WIDTH} ${height}`}
    >
      <line
        className="dm-chart__axis"
        x1={PADDING}
        y1={height - PADDING}
        x2={VIEWBOX_WIDTH - PADDING}
        y2={height - PADDING}
      />
      {pathData ? <path className="dm-chart__line" d={pathData} /> : null}
      {points.map((point) => (
        <g key={point.label}>
          <circle
            className="dm-chart__point"
            aria-label={`${point.label}: ${point.value}`}
            tabIndex={0}
            cx={point.x}
            cy={point.y}
            r={4}
            onMouseEnter={() =>
              setTooltip({
                label: point.label,
                value: point.value,
                x: point.x,
                y: Math.max(point.y - 28, 24),
              })
            }
            onMouseLeave={() => setTooltip(null)}
            onFocus={() =>
              setTooltip({
                label: point.label,
                value: point.value,
                x: point.x,
                y: Math.max(point.y - 28, 24),
              })
            }
            onBlur={() => setTooltip(null)}
          />
          <text className="dm-chart__label" x={point.x} y={height - 10}>
            {point.label}
          </text>
          <text className="dm-chart__value" x={point.x} y={Math.max(point.y - 10, 14)}>
            {point.value}
          </text>
        </g>
      ))}
      {showTooltip && tooltip ? (
        <g className="dm-chart__tooltip" role="tooltip">
          <rect x={tooltip.x - 48} y={tooltip.y - 18} width={96} height={24} rx={4} />
          <text x={tooltip.x} y={tooltip.y - 2}>
            {tooltip.label}: {tooltip.value}
          </text>
        </g>
      ) : null}
      {showLegend && legendLabel ? (
        <g
          className="dm-chart__legend"
          role="list"
          aria-label="Chart legend"
          transform={`translate(${PADDING}, 18)`}
        >
          <g role="listitem" aria-label={legendLabel}>
            <line x1={0} y1={6} x2={14} y2={6} />
            <circle cx={7} cy={6} r={3} />
            <text x={22} y={10}>
              {legendLabel}
            </text>
          </g>
        </g>
      ) : null}
    </svg>
  );
}
