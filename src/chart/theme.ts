import type { CSSProperties } from "react";

import type { DmChartTheme } from "./types";

type ChartThemeStyle = CSSProperties & {
  "--dm-chart-primary-color"?: string;
  "--dm-chart-axis-color"?: string;
  "--dm-chart-text-color"?: string;
  "--dm-chart-tooltip-bg"?: string;
  "--dm-chart-tooltip-text"?: string;
};

export function createChartThemeStyle(theme?: DmChartTheme): ChartThemeStyle | undefined {
  if (!theme) {
    return undefined;
  }

  return {
    "--dm-chart-primary-color": theme.primaryColor,
    "--dm-chart-axis-color": theme.axisColor,
    "--dm-chart-text-color": theme.textColor,
    "--dm-chart-tooltip-bg": theme.tooltipBackgroundColor,
    "--dm-chart-tooltip-text": theme.tooltipTextColor,
  };
}
