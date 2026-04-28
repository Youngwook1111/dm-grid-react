import {
  useRef,
  useMemo,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";

import type { DmGridProps } from "./types";

type SortState<TRow extends Record<string, unknown>> = {
  field: keyof TRow;
  direction: "asc" | "desc";
};

const DEFAULT_MIN_COLUMN_WIDTH = 72;
const DEFAULT_PAGE_SIZE = 25;
const DEFAULT_PAGE_SIZE_OPTIONS = [10, 25, 50, 100];
const EMPTY_FILTER_VALUE = "(Blanks)";

function compareGridValues(left: unknown, right: unknown) {
  if (typeof left === "number" && typeof right === "number") {
    return left - right;
  }

  return String(left ?? "").localeCompare(String(right ?? ""));
}

function getFilterValue(value: unknown) {
  return String(value ?? "");
}

function getFilterLabel(value: string) {
  return value.length > 0 ? value : EMPTY_FILTER_VALUE;
}

function removeRecordKey<TValue>(record: Record<string, TValue>, key: string) {
  const nextRecord = { ...record };
  delete nextRecord[key];
  return nextRecord;
}

function getFilterMenuAlignment(columnIndex: number) {
  return columnIndex === 0 ? "start" : "end";
}

function getAriaSortDirection(direction: "asc" | "desc") {
  return direction === "asc" ? "ascending" : "descending";
}

function getNextSortState<TRow extends Record<string, unknown>>(
  current: SortState<TRow> | null,
  field: keyof TRow,
): SortState<TRow> | null {
  if (current?.field !== field) {
    return { field, direction: "desc" };
  }

  if (current.direction === "desc") {
    return { field, direction: "asc" };
  }

  return null;
}

export function DmGrid<TRow extends Record<string, unknown>>({
  columns,
  rows,
  getRowId,
  emptyMessage = "No rows",
  filterText = "",
  selectedRowId,
  onSelectedRowIdChange,
  columnReorderable = false,
  pagination = false,
  pageSize = DEFAULT_PAGE_SIZE,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  virtualized = false,
  height = 320,
  rowHeight = 36,
  overscan = 4,
}: DmGridProps<TRow>) {
  const [sortState, setSortState] = useState<SortState<TRow> | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>({});
  const [columnOrder, setColumnOrder] = useState<string[]>([]);
  const [draggedColumnKey, setDraggedColumnKey] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [currentPageSize, setCurrentPageSize] = useState(() => pageSize);
  const [openFilterColumnKey, setOpenFilterColumnKey] = useState<string | null>(null);
  const [columnTextFilters, setColumnTextFilters] = useState<Record<string, string>>({});
  const [columnFilterSearchText, setColumnFilterSearchText] = useState<
    Record<string, string>
  >({});
  const [columnFilterValues, setColumnFilterValues] = useState<Record<string, string[]>>(
    {},
  );
  const resizeFrameRef = useRef<number | null>(null);
  const pendingResizeRef = useRef<{ columnKey: string; width: number } | null>(null);
  const normalizedFilterText = filterText.trim().toLocaleLowerCase();
  const columnFilterOptions = useMemo(() => {
    return columns.reduce<Record<string, string[]>>((options, column) => {
      if (!column.filterable) {
        return options;
      }

      const columnKey = String(column.field);
      options[columnKey] = Array.from(
        new Set(rows.map((row) => getFilterValue(row[column.field]))),
      ).sort((left, right) => getFilterLabel(left).localeCompare(getFilterLabel(right)));

      return options;
    }, {});
  }, [columns, rows]);
  const orderedColumns = useMemo(() => {
    if (columnOrder.length === 0) {
      return columns;
    }

    const columnByKey = new Map(
      columns.map((column) => [String(column.field), column] as const),
    );
    const orderedColumnKeys = [
      ...columnOrder.filter((columnKey) => columnByKey.has(columnKey)),
      ...columns
        .map((column) => String(column.field))
        .filter((columnKey) => !columnOrder.includes(columnKey)),
    ];

    return orderedColumnKeys
      .map((columnKey) => columnByKey.get(columnKey))
      .filter((column): column is (typeof columns)[number] => Boolean(column));
  }, [columnOrder, columns]);
  const visibleRows = useMemo(() => {
    const filteredRows =
      normalizedFilterText.length === 0
        ? rows
        : rows.filter((row) =>
            columns.some((column) =>
              String(row[column.field] ?? "")
                .toLocaleLowerCase()
                .includes(normalizedFilterText),
            ),
          );
    const textFilteredRows = filteredRows.filter((row) =>
      Object.entries(columnTextFilters).every(([columnKey, textFilter]) => {
        const normalizedTextFilter = textFilter.trim().toLocaleLowerCase();

        if (normalizedTextFilter.length === 0) {
          return true;
        }

        return getFilterValue(row[columnKey as keyof TRow])
          .toLocaleLowerCase()
          .includes(normalizedTextFilter);
      }),
    );
    const columnFilteredRows = textFilteredRows.filter((row) =>
      Object.entries(columnFilterValues).every(([columnKey, selectedValues]) =>
        selectedValues.includes(getFilterValue(row[columnKey as keyof TRow])),
      ),
    );

    if (!sortState) {
      return columnFilteredRows;
    }

    return [...columnFilteredRows].sort((left, right) => {
      const result = compareGridValues(left[sortState.field], right[sortState.field]);
      return sortState.direction === "asc" ? result : -result;
    });
  }, [
    columnFilterValues,
    columnTextFilters,
    columns,
    normalizedFilterText,
    rows,
    sortState,
  ]);
  const safePageSize = Math.max(1, currentPageSize);
  const pageSizeSelectOptions = pageSizeOptions.includes(safePageSize)
    ? pageSizeOptions
    : [safePageSize, ...pageSizeOptions];
  const pageCount = pagination
    ? Math.max(1, Math.ceil(visibleRows.length / safePageSize))
    : 1;
  const resolvedCurrentPage = Math.min(currentPage, pageCount - 1);
  const pageStartIndex = pagination ? resolvedCurrentPage * safePageSize : 0;
  const paginatedRows = pagination
    ? visibleRows.slice(pageStartIndex, pageStartIndex + safePageSize)
    : visibleRows;
  const firstVisiblePageRow = visibleRows.length === 0 ? 0 : pageStartIndex + 1;
  const lastVisiblePageRow = Math.min(visibleRows.length, pageStartIndex + safePageSize);

  const rowWindow = useMemo(() => {
    if (!virtualized) {
      return {
        rows: paginatedRows,
        startIndex: 0,
        topPadding: 0,
        bottomPadding: 0,
      };
    }

    const visibleCount = Math.ceil(height / rowHeight);
    const startIndex = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
    const endIndex = Math.min(
      paginatedRows.length,
      startIndex + visibleCount + overscan * 2,
    );

    return {
      rows: paginatedRows.slice(startIndex, endIndex),
      startIndex,
      topPadding: startIndex * rowHeight,
      bottomPadding: Math.max(0, (paginatedRows.length - endIndex) * rowHeight),
    };
  }, [height, overscan, paginatedRows, rowHeight, scrollTop, virtualized]);
  const containerStyle: CSSProperties | undefined = virtualized
    ? { height, overflow: "auto" }
    : undefined;
  const getResolvedRowId = (row: TRow, rowIndex: number) =>
    getRowId?.(row, rowIndex) ?? rowIndex;
  const selectRowAtIndex = (rowIndex: number) => {
    const row = paginatedRows[rowIndex];

    if (!row) {
      return;
    }

    onSelectedRowIdChange?.(getResolvedRowId(row, pageStartIndex + rowIndex), row);
  };
  const handleRowKeyDown = (
    event: KeyboardEvent<HTMLTableRowElement>,
    rowIndex: number,
  ) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      selectRowAtIndex(Math.min(paginatedRows.length - 1, rowIndex + 1));
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      selectRowAtIndex(Math.max(0, rowIndex - 1));
    }
  };
  const getColumnWidth = (column: (typeof columns)[number]) =>
    columnWidths[String(column.field)] ?? column.width;
  const getColumnLabel = (column: (typeof columns)[number]) =>
    column.headerName ?? String(column.field);
  const getColumnSortDirection = (column: (typeof columns)[number]) =>
    sortState?.field === column.field ? sortState.direction : null;
  const getSelectedFilterValues = (columnKey: string) =>
    columnFilterValues[columnKey] ?? columnFilterOptions[columnKey] ?? [];
  const areAllColumnFilterValuesSelected = (columnKey: string) => {
    const allValues = columnFilterOptions[columnKey] ?? [];
    const selectedValues = getSelectedFilterValues(columnKey);
    return allValues.length > 0 && selectedValues.length === allValues.length;
  };
  const toggleColumnFilterValue = (columnKey: string, value: string) => {
    const allValues = columnFilterOptions[columnKey] ?? [];

    setCurrentPage(0);
    setColumnFilterValues((current) => {
      const selectedValues = current[columnKey] ?? allValues;
      const nextValues = selectedValues.includes(value)
        ? selectedValues.filter((selectedValue) => selectedValue !== value)
        : [...selectedValues, value];

      if (nextValues.length === allValues.length) {
        return removeRecordKey(current, columnKey);
      }

      return {
        ...current,
        [columnKey]: nextValues,
      };
    });
  };
  const toggleAllColumnFilterValues = (columnKey: string, checked: boolean) => {
    setCurrentPage(0);
    setColumnFilterValues((current) => {
      if (checked) {
        return removeRecordKey(current, columnKey);
      }

      return {
        ...current,
        [columnKey]: [],
      };
    });
  };
  const moveColumn = (sourceColumnKey: string, targetColumnKey: string) => {
    if (sourceColumnKey === targetColumnKey) {
      return;
    }

    setColumnOrder((current) => {
      const baseOrder =
        current.length > 0 ? current : columns.map((column) => String(column.field));
      const nextOrder = baseOrder.filter((columnKey) => columnKey !== sourceColumnKey);
      const targetIndex = nextOrder.indexOf(targetColumnKey);

      if (targetIndex === -1) {
        return baseOrder;
      }

      nextOrder.splice(targetIndex, 0, sourceColumnKey);
      return nextOrder;
    });
  };
  const handleResizeStart = (
    event: ReactMouseEvent<HTMLDivElement>,
    column: (typeof columns)[number],
  ) => {
    event.preventDefault();
    event.stopPropagation();

    const columnKey = String(column.field);
    const startX = event.clientX;
    const startWidth = getColumnWidth(column) ?? DEFAULT_MIN_COLUMN_WIDTH;
    const minWidth = column.minWidth ?? DEFAULT_MIN_COLUMN_WIDTH;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const nextWidth = Math.max(minWidth, startWidth + moveEvent.clientX - startX);
      pendingResizeRef.current = { columnKey, width: nextWidth };

      if (resizeFrameRef.current !== null) {
        return;
      }

      resizeFrameRef.current = requestAnimationFrame(() => {
        const pendingResize = pendingResizeRef.current;
        resizeFrameRef.current = null;

        if (!pendingResize) {
          return;
        }

        setColumnWidths((current) => ({
          ...current,
          [pendingResize.columnKey]: pendingResize.width,
        }));
      });
    };
    const handleMouseUp = () => {
      if (resizeFrameRef.current !== null && pendingResizeRef.current) {
        cancelAnimationFrame(resizeFrameRef.current);
        resizeFrameRef.current = null;
        setColumnWidths((current) => ({
          ...current,
          [pendingResizeRef.current!.columnKey]: pendingResizeRef.current!.width,
        }));
      }

      pendingResizeRef.current = null;
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  return (
    <div className="dm-grid">
      <div
        className="dm-grid__viewport"
        role="region"
        aria-label="Data grid"
        style={containerStyle}
        onScroll={(event) => {
          if (virtualized) {
            setScrollTop(event.currentTarget.scrollTop);
          }
        }}
      >
        <table className="dm-grid__table">
          <thead className="dm-grid__header">
            <tr>
              {orderedColumns.map((column, columnIndex) => {
                const columnLabel = getColumnLabel(column);
                const columnKey = String(column.field);
                const columnSortDirection = getColumnSortDirection(column);
                const ariaSortDirection = columnSortDirection
                  ? getAriaSortDirection(columnSortDirection)
                  : undefined;

                return (
                  <th
                    key={columnKey}
                    scope="col"
                    aria-label={columnLabel}
                    aria-sort={ariaSortDirection}
                    className={
                      columnReorderable ? "dm-grid__column--reorderable" : undefined
                    }
                    draggable={columnReorderable}
                    onDragStart={() => {
                      if (columnReorderable) {
                        setDraggedColumnKey(columnKey);
                      }
                    }}
                    onDragOver={(event) => {
                      if (columnReorderable) {
                        event.preventDefault();
                      }
                    }}
                    onDrop={() => {
                      if (columnReorderable && draggedColumnKey) {
                        moveColumn(draggedColumnKey, columnKey);
                        setDraggedColumnKey(null);
                      }
                    }}
                    onDragEnd={() => setDraggedColumnKey(null)}
                    style={
                      getColumnWidth(column)
                        ? { width: getColumnWidth(column) }
                        : undefined
                    }
                  >
                    <div className="dm-grid__header-cell">
                      {column.sortable ? (
                        <button
                          className="dm-grid__sort-button"
                          type="button"
                          aria-label={`Sort ${columnLabel}`}
                          onClick={() =>
                            setSortState((current) =>
                              getNextSortState(current, column.field),
                            )
                          }
                        >
                          <span className="dm-grid__sort-label">{columnLabel}</span>
                          <span
                            className="dm-grid__sort-icon"
                            aria-label={
                              ariaSortDirection
                                ? `Sorted ${ariaSortDirection}`
                                : undefined
                            }
                          >
                            {columnSortDirection === "asc" ? "↑" : null}
                            {columnSortDirection === "desc" ? "↓" : null}
                          </span>
                        </button>
                      ) : (
                        <span className="dm-grid__header-label">{columnLabel}</span>
                      )}
                      {column.filterable ? (
                        <div className="dm-grid__filter">
                          <button
                            className="dm-grid__filter-button"
                            type="button"
                            aria-label={`Filter ${columnLabel}`}
                            aria-expanded={openFilterColumnKey === columnKey}
                            onClick={() =>
                              setOpenFilterColumnKey((current) =>
                                current === columnKey ? null : columnKey,
                              )
                            }
                          >
                            Filter
                          </button>
                          {openFilterColumnKey === columnKey ? (
                            <div
                              className={`dm-grid__filter-menu dm-grid__filter-menu--align-${getFilterMenuAlignment(
                                columnIndex,
                              )}`}
                              role="dialog"
                              aria-label={`${columnLabel} filter`}
                            >
                              <label className="dm-grid__filter-search">
                                <span>Filter {columnLabel} text</span>
                                <input
                                  type="search"
                                  value={columnTextFilters[columnKey] ?? ""}
                                  onChange={(event) => {
                                    setCurrentPage(0);
                                    setColumnTextFilters((current) => ({
                                      ...current,
                                      [columnKey]: event.target.value,
                                    }));
                                  }}
                                />
                              </label>
                              <label className="dm-grid__filter-search">
                                <span>Search {columnLabel} values</span>
                                <input
                                  type="search"
                                  value={columnFilterSearchText[columnKey] ?? ""}
                                  onChange={(event) =>
                                    setColumnFilterSearchText((current) => ({
                                      ...current,
                                      [columnKey]: event.target.value,
                                    }))
                                  }
                                />
                              </label>
                              <label className="dm-grid__filter-select-all">
                                <input
                                  type="checkbox"
                                  aria-label={`Select all ${columnLabel} values`}
                                  checked={areAllColumnFilterValuesSelected(columnKey)}
                                  onChange={(event) =>
                                    toggleAllColumnFilterValues(
                                      columnKey,
                                      event.currentTarget.checked,
                                    )
                                  }
                                />
                                <span>Select all</span>
                              </label>
                              <div className="dm-grid__filter-values">
                                {(columnFilterOptions[columnKey] ?? [])
                                  .filter((value) =>
                                    getFilterLabel(value)
                                      .toLocaleLowerCase()
                                      .includes(
                                        (
                                          columnFilterSearchText[columnKey] ?? ""
                                        ).toLocaleLowerCase(),
                                      ),
                                  )
                                  .map((value) => (
                                    <label
                                      className="dm-grid__filter-value"
                                      key={`${columnKey}-${value}`}
                                    >
                                      <input
                                        type="checkbox"
                                        checked={getSelectedFilterValues(
                                          columnKey,
                                        ).includes(value)}
                                        onChange={() =>
                                          toggleColumnFilterValue(columnKey, value)
                                        }
                                      />
                                      <span>{getFilterLabel(value)}</span>
                                    </label>
                                  ))}
                              </div>
                            </div>
                          ) : null}
                        </div>
                      ) : null}
                      {column.resizable ? (
                        <div
                          className="dm-grid__resize-handle"
                          role="separator"
                          aria-label={`Resize ${columnLabel}`}
                          aria-orientation="vertical"
                          onMouseDown={(event) => handleResizeStart(event, column)}
                        />
                      ) : null}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {paginatedRows.length === 0 ? (
              <tr>
                <td className="dm-grid__empty" colSpan={columns.length}>
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              <>
                {rowWindow.topPadding > 0 ? (
                  <tr aria-hidden="true">
                    <td
                      className="dm-grid__virtual-spacer"
                      colSpan={columns.length}
                      style={{ height: rowWindow.topPadding }}
                    />
                  </tr>
                ) : null}

                {rowWindow.rows.map((row, rowIndex) => {
                  const absoluteRowIndex = rowWindow.startIndex + rowIndex;
                  const visibleRowIndex = pageStartIndex + absoluteRowIndex;
                  const rowId = getResolvedRowId(row, visibleRowIndex);
                  const isSelected = selectedRowId === rowId;
                  const isFocusable =
                    selectedRowId === undefined ? absoluteRowIndex === 0 : isSelected;

                  return (
                    <tr
                      key={rowId}
                      aria-selected={isSelected}
                      className={isSelected ? "dm-grid__row--selected" : undefined}
                      onClick={() => onSelectedRowIdChange?.(rowId, row)}
                      onKeyDown={(event) => handleRowKeyDown(event, absoluteRowIndex)}
                      tabIndex={isFocusable ? 0 : -1}
                      style={virtualized ? { height: rowHeight } : undefined}
                    >
                      {orderedColumns.map((column) => {
                        const value = row[column.field];

                        return (
                          <td key={String(column.field)}>
                            {column.renderCell
                              ? column.renderCell(value, row)
                              : String(value ?? "")}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}

                {rowWindow.bottomPadding > 0 ? (
                  <tr aria-hidden="true">
                    <td
                      className="dm-grid__virtual-spacer"
                      colSpan={columns.length}
                      style={{ height: rowWindow.bottomPadding }}
                    />
                  </tr>
                ) : null}
              </>
            )}
          </tbody>
        </table>
      </div>
      {pagination ? (
        <div className="dm-grid__pagination" role="navigation" aria-label="Pagination">
          <span className="dm-grid__pagination-summary">
            {firstVisiblePageRow}-{lastVisiblePageRow} of {visibleRows.length} rows
          </span>
          <label className="dm-grid__page-size">
            <span>Rows per page</span>
            <select
              aria-label="Rows per page"
              value={safePageSize}
              onChange={(event) => {
                setCurrentPageSize(Number(event.target.value));
                setCurrentPage(0);
              }}
            >
              {pageSizeSelectOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <span className="dm-grid__page-status">
            Page {resolvedCurrentPage + 1} of {pageCount}
          </span>
          <div className="dm-grid__page-actions">
            <button
              type="button"
              aria-label="Previous page"
              disabled={resolvedCurrentPage === 0}
              onClick={() => setCurrentPage(Math.max(0, resolvedCurrentPage - 1))}
            >
              Prev
            </button>
            <button
              type="button"
              aria-label="Next page"
              disabled={resolvedCurrentPage >= pageCount - 1}
              onClick={() =>
                setCurrentPage(Math.min(pageCount - 1, resolvedCurrentPage + 1))
              }
            >
              Next
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
