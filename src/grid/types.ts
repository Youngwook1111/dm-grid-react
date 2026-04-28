import type { ReactNode } from "react";

export type DmColumnDef<TRow extends Record<string, unknown>> = {
  field: keyof TRow;
  headerName?: string;
  width?: number;
  minWidth?: number;
  sortable?: boolean;
  filterable?: boolean;
  resizable?: boolean;
  renderCell?: (value: TRow[keyof TRow], row: TRow) => ReactNode;
};

export type DmGridProps<TRow extends Record<string, unknown>> = {
  columns: Array<DmColumnDef<TRow>>;
  rows: TRow[];
  getRowId?: (row: TRow, index: number) => string | number;
  emptyMessage?: string;
  filterText?: string;
  selectedRowId?: string | number;
  onSelectedRowIdChange?: (rowId: string | number, row: TRow) => void;
  columnReorderable?: boolean;
  pagination?: boolean;
  pageSize?: number;
  pageSizeOptions?: number[];
  virtualized?: boolean;
  height?: number;
  rowHeight?: number;
  overscan?: number;
};
