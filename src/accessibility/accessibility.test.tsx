import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DmBarChart } from "../chart/DmBarChart";
import { DmLineChart } from "../chart/DmLineChart";
import { DmGrid } from "../grid/DmGrid";

describe("accessibility", () => {
  it("exposes grid headers, selectable rows, and keyboard row navigation", () => {
    const selectionChanges: Array<string | number> = [];

    render(
      <DmGrid
        columns={[
          { field: "region", headerName: "Region", sortable: true, resizable: true },
          { field: "revenue", headerName: "Revenue" },
        ]}
        rows={[
          { id: 1, region: "Seoul", revenue: 1200 },
          { id: 2, region: "Busan", revenue: 860 },
        ]}
        getRowId={(row) => row.id}
        selectedRowId={1}
        onSelectedRowIdChange={(rowId) => selectionChanges.push(rowId)}
      />,
    );

    expect(screen.getByRole("region", { name: "Data grid" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Region" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sort Region" })).toBeInTheDocument();
    expect(screen.getByRole("separator", { name: "Resize Region" })).toHaveAttribute(
      "aria-orientation",
      "vertical",
    );

    const selectedRow = screen.getByRole("row", { name: "Seoul 1200" });
    expect(selectedRow).toHaveAttribute("aria-selected", "true");
    expect(selectedRow).toHaveAttribute("tabindex", "0");

    fireEvent.keyDown(selectedRow, { key: "ArrowDown" });

    expect(selectionChanges).toEqual([2]);
  });

  it("exposes chart images, focusable data marks, tooltips, and legends", () => {
    render(
      <>
        <DmBarChart
          ariaLabel="Revenue bars"
          legendLabel="Revenue"
          data={[{ label: "Q1", value: 120 }]}
        />
        <DmLineChart
          ariaLabel="Revenue line"
          legendLabel="Revenue"
          data={[{ label: "Q1", value: 120 }]}
        />
      </>,
    );

    expect(screen.getByRole("img", { name: "Revenue bars" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Revenue line" })).toBeInTheDocument();
    expect(screen.getAllByRole("list", { name: "Chart legend" })).toHaveLength(2);

    const dataMarks = screen.getAllByLabelText("Q1: 120");
    dataMarks.forEach((dataMark) => {
      expect(dataMark).toHaveAttribute("tabindex", "0");
    });

    fireEvent.focus(dataMarks[0]);

    expect(screen.getByRole("tooltip")).toHaveTextContent("Q1: 120");
  });
});
