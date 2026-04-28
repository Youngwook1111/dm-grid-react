import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createDmChartData } from "../chart/data";
import { DmGrid } from "../grid/DmGrid";

type PerfRow = {
  id: number;
  region: string;
  product: string;
  revenue: number;
};

function createRows(count: number): PerfRow[] {
  return Array.from({ length: count }, (_, index) => ({
    id: index,
    region: `Region ${index}`,
    product: index % 2 === 0 ? "Grid" : "Chart",
    revenue: index,
  }));
}

describe("performance regression checks", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) =>
      window.setTimeout(() => callback(performance.now()), 16),
    );
    vi.stubGlobal("cancelAnimationFrame", (handle: number) =>
      window.clearTimeout(handle),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("keeps large virtualized grid DOM bounded", () => {
    render(
      <DmGrid
        columns={[
          { field: "region", headerName: "Region" },
          { field: "revenue", headerName: "Revenue" },
        ]}
        rows={createRows(10_000)}
        getRowId={(row) => row.id}
        virtualized
        height={120}
        rowHeight={30}
        overscan={2}
      />,
    );

    const renderedRows = screen.getAllByRole("row");

    expect(screen.getByText("Region 0")).toBeInTheDocument();
    expect(screen.queryByText("Region 9999")).not.toBeInTheDocument();
    expect(renderedRows.length).toBeLessThanOrEqual(10);
  });

  it("updates the virtualized row window on scroll", () => {
    render(
      <DmGrid
        columns={[
          { field: "region", headerName: "Region" },
          { field: "revenue", headerName: "Revenue" },
        ]}
        rows={createRows(10_000)}
        getRowId={(row) => row.id}
        virtualized
        height={120}
        rowHeight={30}
        overscan={1}
      />,
    );

    const grid = screen.getByRole("region", { name: "Data grid" });

    fireEvent.scroll(grid, { target: { scrollTop: 3_000 } });

    expect(screen.getByText("Region 99")).toBeInTheDocument();
    expect(screen.queryByText("Region 0")).not.toBeInTheDocument();
  });

  it("limits rendered cells when renderCell is expensive", () => {
    let renderCellCount = 0;

    render(
      <DmGrid
        columns={[
          {
            field: "region",
            headerName: "Region",
            renderCell: (value) => {
              renderCellCount += 1;
              return String(value);
            },
          },
          {
            field: "revenue",
            headerName: "Revenue",
            renderCell: (value) => {
              renderCellCount += 1;
              return String(value);
            },
          },
        ]}
        rows={createRows(10_000)}
        getRowId={(row) => row.id}
        virtualized
        height={120}
        rowHeight={30}
        overscan={1}
      />,
    );

    expect(renderCellCount).toBeLessThanOrEqual(14);
  });

  it("sorts and filters a large row set without rendering the full set", () => {
    render(
      <DmGrid
        columns={[
          { field: "region", headerName: "Region" },
          { field: "revenue", headerName: "Revenue", sortable: true },
        ]}
        rows={createRows(5_000)}
        filterText="Region 499"
        getRowId={(row) => row.id}
        virtualized
        height={120}
        rowHeight={30}
        overscan={1}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Sort Revenue" }));

    const renderedRows = screen.getAllByRole("row");
    const firstDataRow = renderedRows[1];

    expect(within(firstDataRow).getByText("Region 4999")).toBeInTheDocument();
    expect(renderedRows.length).toBeLessThanOrEqual(10);
  });

  it("creates chart data from a selected large-row subset", () => {
    const chartData = createDmChartData(createRows(10_000), {
      labelField: "region",
      valueField: "revenue",
      selectedRowIds: [9_999],
      getRowId: (row) => row.id,
    });

    expect(chartData).toEqual([{ label: "Region 9999", value: 9999 }]);
  });

  it("batches repeated column resize updates to one render frame", () => {
    let renderCellCount = 0;

    render(
      <DmGrid
        columns={[
          {
            field: "region",
            headerName: "Region",
            width: 160,
            resizable: true,
            renderCell: (value) => {
              renderCellCount += 1;
              return String(value);
            },
          },
          {
            field: "revenue",
            headerName: "Revenue",
            width: 120,
            renderCell: (value) => {
              renderCellCount += 1;
              return String(value);
            },
          },
        ]}
        rows={createRows(10_000)}
        getRowId={(row) => row.id}
        virtualized
        height={120}
        rowHeight={30}
        overscan={1}
      />,
    );

    renderCellCount = 0;

    fireEvent.mouseDown(screen.getByRole("separator", { name: "Resize Region" }), {
      clientX: 100,
    });

    for (let index = 0; index < 20; index += 1) {
      fireEvent.mouseMove(document, { clientX: 101 + index });
    }

    expect(renderCellCount).toBe(0);

    vi.runOnlyPendingTimers();

    expect(renderCellCount).toBeLessThanOrEqual(14);
  });
});
