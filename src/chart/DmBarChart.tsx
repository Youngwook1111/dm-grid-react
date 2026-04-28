import { useState } from "react";

import { createChartThemeStyle } from "./theme";
import type { DmBarChartProps } from "./types";

const VIEWBOX_WIDTH = 640;
const BAR_GAP = 12;
const PADDING = 32;

type TooltipState = {
  label: string;
  value: number;
  x: number;
  y: number;
};

export function DmBarChart({
  data,
  height = 260,
  ariaLabel = "Bar chart",
  showTooltip = true,
  showLegend = true,
  legendLabel,
  theme,
}: DmBarChartProps) {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const maxValue = Math.max(...data.map((datum) => datum.value), 0);
  const drawableWidth = VIEWBOX_WIDTH - PADDING * 2;
  const drawableHeight = height - PADDING * 2;
  const barWidth =
    data.length > 0
      ? (drawableWidth - BAR_GAP * Math.max(data.length - 1, 0)) / data.length
      : 0;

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
      {data.map((datum, index) => {
        const barHeight = maxValue > 0 ? (datum.value / maxValue) * drawableHeight : 0;
        const x = PADDING + index * (barWidth + BAR_GAP);
        const y = height - PADDING - barHeight;

        return (
          <g key={datum.label}>
            <rect
              className="dm-chart__bar"
              aria-label={`${datum.label}: ${datum.value}`}
              tabIndex={0}
              x={x}
              y={y}
              width={barWidth}
              height={barHeight}
              onMouseEnter={() =>
                setTooltip({
                  label: datum.label,
                  value: datum.value,
                  x: x + barWidth / 2,
                  y: Math.max(y - 28, 24),
                })
              }
              onMouseLeave={() => setTooltip(null)}
              onFocus={() =>
                setTooltip({
                  label: datum.label,
                  value: datum.value,
                  x: x + barWidth / 2,
                  y: Math.max(y - 28, 24),
                })
              }
              onBlur={() => setTooltip(null)}
            />
            <text className="dm-chart__label" x={x + barWidth / 2} y={height - 10}>
              {datum.label}
            </text>
            <text
              className="dm-chart__value"
              x={x + barWidth / 2}
              y={Math.max(y - 8, 14)}
            >
              {datum.value}
            </text>
          </g>
        );
      })}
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
            <rect width={12} height={12} rx={2} />
            <text x={20} y={10}>
              {legendLabel}
            </text>
          </g>
        </g>
      ) : null}
    </svg>
  );
}
