import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DmGrid } from "./DmGrid";

type SalesRow = {
  id: number;
  region: string;
  revenue: number;
};

describe("DmGrid", () => {
  it("renders headers and row values", () => {
    const rows: SalesRow[] = [{ id: 1, region: "Seoul", revenue: 1200 }];

    render(
      <DmGrid
        columns={[
          { field: "region", headerName: "Region" },
          { field: "revenue", headerName: "Revenue" },
        ]}
        rows={rows}
        getRowId={(row) => row.id}
      />,
    );

    expect(screen.getByRole("columnheader", { name: "Region" })).toBeInTheDocument();
    expect(screen.getByText("Seoul")).toBeInTheDocument();
    expect(screen.getByText("1200")).toBeInTheDocument();
  });

  it("renders an empty message when no rows exist", () => {
    render(<DmGrid columns={[{ field: "region", headerName: "Region" }]} rows={[]} />);

    expect(screen.getByText("No rows")).toBeInTheDocument();
  });

  it("sorts rows by a sortable column when the header is clicked", () => {
    render(
      <DmGrid
        columns={[
          { field: "region", headerName: "Region", sortable: true },
          { field: "revenue", headerName: "Revenue" },
        ]}
        rows={[
          { id: 1, region: "Busan", revenue: 860 },
          { id: 2, region: "Seoul", revenue: 1200 },
        ]}
        getRowId={(row) => row.id}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Sort Region" }));

    const rows = screen.getAllByRole("row");
    expect(rows[1]).toHaveTextContent("Seoul");
    expect(rows[2]).toHaveTextContent("Busan");
  });

  it("shows an arrow for the active sort direction", () => {
    render(
      <DmGrid
        columns={[
          { field: "region", headerName: "Region", sortable: true },
          { field: "revenue", headerName: "Revenue", sortable: true },
        ]}
        rows={[
          { id: 1, region: "Seoul", revenue: 1200 },
          { id: 2, region: "Busan", revenue: 860 },
        ]}
        getRowId={(row) => row.id}
      />,
    );

    const regionHeader = screen.getByRole("columnheader", { name: "Region" });
    const sortButton = screen.getByRole("button", { name: "Sort Region" });

    expect(regionHeader).not.toHaveAttribute("aria-sort");
    expect(screen.queryByLabelText("Sorted ascending")).not.toBeInTheDocument();

    fireEvent.click(sortButton);

    expect(regionHeader).toHaveAttribute("aria-sort", "descending");
    expect(screen.getByLabelText("Sorted descending")).toHaveTextContent("↓");

    fireEvent.click(sortButton);

    expect(regionHeader).toHaveAttribute("aria-sort", "ascending");
    expect(screen.getByLabelText("Sorted ascending")).toHaveTextContent("↑");
  });

  it("clears sorting on the third click and restores the original row order", () => {
    render(
      <DmGrid
        columns={[
          { field: "region", headerName: "Region", sortable: true },
          { field: "revenue", headerName: "Revenue" },
        ]}
        rows={[
          { id: 1, region: "Seoul", revenue: 1200 },
          { id: 2, region: "Busan", revenue: 860 },
          { id: 3, region: "Incheon", revenue: 640 },
        ]}
        getRowId={(row) => row.id}
      />,
    );

    const regionHeader = screen.getByRole("columnheader", { name: "Region" });
    const sortButton = screen.getByRole("button", { name: "Sort Region" });

    fireEvent.click(sortButton);
    fireEvent.click(sortButton);
    fireEvent.click(sortButton);

    const rows = screen.getAllByRole("row");
    expect(regionHeader).not.toHaveAttribute("aria-sort");
    expect(screen.queryByLabelText("Sorted ascending")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Sorted descending")).not.toBeInTheDocument();
    expect(rows[1]).toHaveTextContent("Seoul");
    expect(rows[2]).toHaveTextContent("Busan");
    expect(rows[3]).toHaveTextContent("Incheon");
  });

  it("filters rows with a text query", () => {
    render(
      <DmGrid
        columns={[
          { field: "region", headerName: "Region" },
          { field: "revenue", headerName: "Revenue" },
        ]}
        rows={[
          { id: 1, region: "Seoul", revenue: 1200 },
          { id: 2, region: "Busan", revenue: 860 },
        ]}
        filterText="seo"
        getRowId={(row) => row.id}
      />,
    );

    expect(screen.getByText("Seoul")).toBeInTheDocument();
    expect(screen.queryByText("Busan")).not.toBeInTheDocument();
  });

  it("filters rows with an excel-style searchable column value menu", () => {
    render(
      <DmGrid
        columns={[
          { field: "region", headerName: "Region" },
          { field: "product", headerName: "Product", filterable: true },
          { field: "revenue", headerName: "Revenue" },
        ]}
        rows={[
          { id: 1, region: "Seoul", product: "Grid", revenue: 1200 },
          { id: 2, region: "Busan", product: "Chart", revenue: 860 },
          { id: 3, region: "Incheon", product: "Grid", revenue: 640 },
        ]}
        getRowId={(row) => row.id}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Filter Product" }));
    fireEvent.change(screen.getByLabelText("Search Product values"), {
      target: { value: "cha" },
    });

    expect(screen.getByLabelText("Chart")).toBeInTheDocument();
    expect(screen.queryByLabelText("Grid")).not.toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("Chart"));

    expect(screen.getByText("Seoul")).toBeInTheDocument();
    expect(screen.queryByText("Busan")).not.toBeInTheDocument();
    expect(screen.getByText("Incheon")).toBeInTheDocument();
  });

  it("filters rows by text from a filterable column menu", () => {
    render(
      <DmGrid
        columns={[
          { field: "region", headerName: "Region" },
          { field: "product", headerName: "Product", filterable: true },
          { field: "revenue", headerName: "Revenue" },
        ]}
        rows={[
          { id: 1, region: "Seoul", product: "Grid", revenue: 1200 },
          { id: 2, region: "Busan", product: "Chart", revenue: 860 },
          { id: 3, region: "Incheon", product: "Grid", revenue: 640 },
        ]}
        getRowId={(row) => row.id}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Filter Product" }));
    fireEvent.change(screen.getByLabelText("Filter Product text"), {
      target: { value: "cha" },
    });

    expect(screen.queryByText("Seoul")).not.toBeInTheDocument();
    expect(screen.getByText("Busan")).toBeInTheDocument();
    expect(screen.queryByText("Incheon")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Filter Product text"), {
      target: { value: "" },
    });

    expect(screen.getByText("Seoul")).toBeInTheDocument();
    expect(screen.getByText("Busan")).toBeInTheDocument();
    expect(screen.getByText("Incheon")).toBeInTheDocument();
  });

  it("uses one select all checkbox to select and clear all column filter values", () => {
    render(
      <DmGrid
        columns={[
          { field: "region", headerName: "Region" },
          { field: "product", headerName: "Product", filterable: true },
          { field: "revenue", headerName: "Revenue" },
        ]}
        rows={[
          { id: 1, region: "Seoul", product: "Grid", revenue: 1200 },
          { id: 2, region: "Busan", product: "Chart", revenue: 860 },
        ]}
        emptyMessage="No matching rows"
        getRowId={(row) => row.id}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Filter Product" }));

    expect(screen.queryByRole("button", { name: "Select all" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Clear" })).not.toBeInTheDocument();

    const selectAllCheckbox = screen.getByLabelText("Select all Product values");
    expect(selectAllCheckbox).toBeChecked();

    fireEvent.click(selectAllCheckbox);

    expect(selectAllCheckbox).not.toBeChecked();
    expect(screen.getByText("No matching rows")).toBeInTheDocument();

    fireEvent.click(selectAllCheckbox);

    expect(selectAllCheckbox).toBeChecked();
    expect(screen.getByText("Seoul")).toBeInTheDocument();
    expect(screen.getByText("Busan")).toBeInTheDocument();
  });

  it("keeps the virtualized grid height when column filters remove all rows", () => {
    render(
      <DmGrid
        columns={[
          { field: "region", headerName: "Region" },
          { field: "product", headerName: "Product", filterable: true },
        ]}
        rows={[
          { id: 1, region: "Seoul", product: "Grid" },
          { id: 2, region: "Busan", product: "Chart" },
        ]}
        getRowId={(row) => row.id}
        virtualized
        height={180}
        rowHeight={40}
      />,
    );

    const grid = screen.getByRole("region", { name: "Data grid" });
    fireEvent.click(screen.getByRole("button", { name: "Filter Product" }));
    fireEvent.click(screen.getByLabelText("Select all Product values"));

    expect(screen.getByText("No rows")).toBeInTheDocument();
    expect(grid).toHaveStyle({ height: "180px" });
  });

  it("opens the first column filter menu from the left edge to avoid clipping", () => {
    render(
      <DmGrid
        columns={[
          { field: "region", headerName: "Region", filterable: true },
          { field: "product", headerName: "Product", filterable: true },
        ]}
        rows={[{ id: 1, region: "Seoul", product: "Grid" }]}
        getRowId={(row) => row.id}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Filter Region" }));

    expect(screen.getByRole("dialog", { name: "Region filter" })).toHaveClass(
      "dm-grid__filter-menu--align-start",
    );
  });

  it("calls selection change when a row is clicked", () => {
    const selectionChanges: Array<string | number> = [];

    render(
      <DmGrid
        columns={[
          { field: "region", headerName: "Region" },
          { field: "revenue", headerName: "Revenue" },
        ]}
        rows={[
          { id: 1, region: "Seoul", revenue: 1200 },
          { id: 2, region: "Busan", revenue: 860 },
        ]}
        getRowId={(row) => row.id}
        selectedRowId={2}
        onSelectedRowIdChange={(rowId) => selectionChanges.push(rowId)}
      />,
    );

    const busanRow = screen.getByRole("row", { name: "Busan 860" });
    expect(busanRow).toHaveAttribute("aria-selected", "true");

    fireEvent.click(screen.getByRole("row", { name: "Seoul 1200" }));

    expect(selectionChanges).toEqual([1]);
  });

  it("renders only visible rows when virtualization is enabled", () => {
    const rows = Array.from({ length: 100 }, (_, index) => ({
      id: index,
      region: `Region ${index}`,
      revenue: index * 10,
    }));

    render(
      <DmGrid
        columns={[
          { field: "region", headerName: "Region" },
          { field: "revenue", headerName: "Revenue" },
        ]}
        rows={rows}
        getRowId={(row) => row.id}
        virtualized
        height={90}
        rowHeight={30}
        overscan={1}
      />,
    );

    expect(screen.getByText("Region 0")).toBeInTheDocument();
    expect(screen.queryByText("Region 99")).not.toBeInTheDocument();
  });

  it("paginates rows and moves between pages", () => {
    render(
      <DmGrid
        columns={[
          { field: "region", headerName: "Region" },
          { field: "revenue", headerName: "Revenue" },
        ]}
        rows={[
          { id: 1, region: "Seoul", revenue: 1200 },
          { id: 2, region: "Busan", revenue: 860 },
          { id: 3, region: "Incheon", revenue: 640 },
        ]}
        getRowId={(row) => row.id}
        pagination
        pageSize={2}
      />,
    );

    expect(screen.getByText("Seoul")).toBeInTheDocument();
    expect(screen.getByText("Busan")).toBeInTheDocument();
    expect(screen.queryByText("Incheon")).not.toBeInTheDocument();
    expect(screen.getByText("1-2 of 3 rows")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next page" }));

    expect(screen.queryByText("Seoul")).not.toBeInTheDocument();
    expect(screen.queryByText("Busan")).not.toBeInTheDocument();
    expect(screen.getByText("Incheon")).toBeInTheDocument();
    expect(screen.getByText("3-3 of 3 rows")).toBeInTheDocument();
  });

  it("changes the page size from pagination controls", () => {
    render(
      <DmGrid
        columns={[
          { field: "region", headerName: "Region" },
          { field: "revenue", headerName: "Revenue" },
        ]}
        rows={[
          { id: 1, region: "Seoul", revenue: 1200 },
          { id: 2, region: "Busan", revenue: 860 },
          { id: 3, region: "Incheon", revenue: 640 },
        ]}
        getRowId={(row) => row.id}
        pagination
        pageSize={1}
        pageSizeOptions={[1, 2]}
      />,
    );

    expect(screen.getByText("Seoul")).toBeInTheDocument();
    expect(screen.queryByText("Busan")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Rows per page"), {
      target: { value: "2" },
    });

    expect(screen.getByText("Seoul")).toBeInTheDocument();
    expect(screen.getByText("Busan")).toBeInTheDocument();
    expect(screen.queryByText("Incheon")).not.toBeInTheDocument();
    expect(screen.getByText("1-2 of 3 rows")).toBeInTheDocument();
  });

  it("marks the header as sticky so columns stay visible while scrolling", () => {
    render(
      <DmGrid
        columns={[
          { field: "region", headerName: "Region" },
          { field: "revenue", headerName: "Revenue" },
        ]}
        rows={Array.from({ length: 20 }, (_, index) => ({
          id: index,
          region: `Region ${index}`,
          revenue: index * 10,
        }))}
        getRowId={(row) => row.id}
        virtualized
        height={120}
        rowHeight={30}
      />,
    );

    const regionHeader = screen.getByRole("columnheader", { name: "Region" });

    expect(regionHeader.closest("thead")).toHaveClass("dm-grid__header");
  });

  it("reorders columns by dragging a header onto another header", () => {
    render(
      <DmGrid
        columns={[
          { field: "region", headerName: "Region" },
          { field: "product", headerName: "Product" },
          { field: "revenue", headerName: "Revenue" },
        ]}
        rows={[{ id: 1, region: "Seoul", product: "Grid", revenue: 1200 }]}
        getRowId={(row) => row.id}
        columnReorderable
      />,
    );

    const regionHeader = screen.getByRole("columnheader", { name: "Region" });
    const revenueHeader = screen.getByRole("columnheader", { name: "Revenue" });

    fireEvent.dragStart(revenueHeader);
    fireEvent.dragOver(regionHeader);
    fireEvent.drop(regionHeader);

    const rows = screen.getAllByRole("row");
    expect(rows[0]).toHaveTextContent("RevenueRegionProduct");
    expect(rows[1]).toHaveTextContent("1200SeoulGrid");
  });

  it("selects the next and previous rows with arrow keys", () => {
    const selectionChanges: Array<string | number> = [];

    render(
      <DmGrid
        columns={[
          { field: "region", headerName: "Region" },
          { field: "revenue", headerName: "Revenue" },
        ]}
        rows={[
          { id: 1, region: "Seoul", revenue: 1200 },
          { id: 2, region: "Busan", revenue: 860 },
          { id: 3, region: "Incheon", revenue: 640 },
        ]}
        getRowId={(row) => row.id}
        selectedRowId={2}
        onSelectedRowIdChange={(rowId) => selectionChanges.push(rowId)}
      />,
    );

    const selectedRow = screen.getByRole("row", { name: "Busan 860" });
    expect(selectedRow).toHaveAttribute("tabindex", "0");

    fireEvent.keyDown(selectedRow, { key: "ArrowDown" });
    fireEvent.keyDown(selectedRow, { key: "ArrowUp" });

    expect(selectionChanges).toEqual([3, 1]);
  });

  it("resizes a resizable column by dragging its handle", () => {
    render(
      <DmGrid
        columns={[
          { field: "region", headerName: "Region", width: 160, resizable: true },
          { field: "revenue", headerName: "Revenue", width: 120 },
        ]}
        rows={[{ id: 1, region: "Seoul", revenue: 1200 }]}
        getRowId={(row) => row.id}
      />,
    );

    const regionHeader = screen.getByRole("columnheader", { name: "Region" });
    const resizeHandle = screen.getByRole("separator", { name: "Resize Region" });

    fireEvent.mouseDown(resizeHandle, { clientX: 100 });
    fireEvent.mouseMove(document, { clientX: 140 });
    fireEvent.mouseUp(document);

    expect(regionHeader).toHaveStyle({ width: "200px" });
  });
});
