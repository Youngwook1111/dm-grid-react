import type { DmColumnDef } from "../grid/types";

import type { DmBarChartDatum, DmChartDataOptions, DmChartRecommendation } from "./types";

export function createDmChartData<TRow extends Record<string, unknown>>(
  rows: TRow[],
  options: DmChartDataOptions<TRow>,
): DmBarChartDatum[] {
  const selectedIds = new Set(options.selectedRowIds);
  const sourceRows =
    selectedIds.size === 0
      ? rows
      : rows.filter((row, index) =>
          selectedIds.has(options.getRowId?.(row, index) ?? index),
        );

  return sourceRows.map((row) => ({
    label: String(row[options.labelField] ?? ""),
    value: Number(row[options.valueField] ?? 0),
  }));
}

function hasValueType<TRow extends Record<string, unknown>>(
  rows: TRow[],
  field: keyof TRow,
  type: "number" | "string",
) {
  return rows.some((row) => typeof row[field] === type);
}

export function recommendDmChart<TRow extends Record<string, unknown>>(
  rows: TRow[],
  columns: Array<DmColumnDef<TRow>>,
): DmChartRecommendation<TRow> | null {
  const labelColumn = columns.find((column) =>
    hasValueType(rows, column.field, "string"),
  );
  const valueColumn = columns.find((column) =>
    hasValueType(rows, column.field, "number"),
  );

  if (!labelColumn || !valueColumn) {
    return null;
  }

  return {
    type: rows.length > 12 ? "line" : "bar",
    labelField: labelColumn.field,
    valueField: valueColumn.field,
  };
}
