export type DmBarChartDatum = {
  label: string;
  value: number;
};

export type DmChartTheme = {
  primaryColor?: string;
  axisColor?: string;
  textColor?: string;
  tooltipBackgroundColor?: string;
  tooltipTextColor?: string;
};

export type DmBarChartProps = {
  data: DmBarChartDatum[];
  height?: number;
  ariaLabel?: string;
  showTooltip?: boolean;
  showLegend?: boolean;
  legendLabel?: string;
  theme?: DmChartTheme;
};

export type DmLineChartDatum = DmBarChartDatum;

export type DmLineChartProps = {
  data: DmLineChartDatum[];
  height?: number;
  ariaLabel?: string;
  showTooltip?: boolean;
  showLegend?: boolean;
  legendLabel?: string;
  theme?: DmChartTheme;
};

export type DmChartDataOptions<TRow extends Record<string, unknown>> = {
  labelField: keyof TRow;
  valueField: keyof TRow;
  selectedRowIds?: Array<string | number>;
  getRowId?: (row: TRow, index: number) => string | number;
};

export type DmChartRecommendation<TRow extends Record<string, unknown>> = {
  type: "bar" | "line";
  labelField: keyof TRow;
  valueField: keyof TRow;
};
